"""Tests for scripts/devops.py, which runs the checks and cuts the releases of this project."""

import argparse
import importlib.util
import json
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.request
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = ROOT / "scripts"
NODE = shutil.which("node")
needs_node = pytest.mark.skipif(NODE is None, reason="Node.js is needed for the service worker manifest")

CHANGELOG = """# Changelog
All notable changes to this project are documented here.

## v0.1.3-pre
- FrontEnd: Added a thing.

## v0.1.0 [released: 2026-11-05]
- FrontEnd: Added the first version.
"""

LOCK = """{
  "name": "todos-webapp",
  "version": "0.1.3-pre",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "todos-webapp",
      "version": "0.1.3-pre",
      "license": "MIT"
    },
    "node_modules/other": {
      "version": "1.2.3"
    }
  }
}
"""

PACKAGE = '{\n  "name": "todos-webapp",\n  "version": "0.1.3-pre",\n  "private": true\n}\n'

VERSION_JS = """export const VERSION = '0.1.3-pre';

/** The day the release was built, as an ISO date. */
export const BUILD_DATE = '2026-11-06';
"""

GITIGNORE = "__pycache__/" + chr(10)

GRADLE = "org.gradle.jvmargs=-Xmx2g\ntodosWebappVersion=0.1.0\nother=1\n"


def load_script():
    """Import scripts/devops.py as a module."""
    spec = importlib.util.spec_from_file_location("devops", SCRIPTS / "devops.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


devops = load_script()


def git(cwd, *args):
    """Run git in a folder and return its output."""
    result = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, check=True)
    return result.stdout.strip()


def git_bytes(cwd, *args):
    """Run git in a folder and return its raw output."""
    return subprocess.run(["git", *args], cwd=cwd, capture_output=True, check=True).stdout


def make_repo(path, files):
    """Create a git repository with a first commit holding the given files."""
    path.mkdir(parents=True, exist_ok=True)
    git(path, "init", "-q", "-b", "main")
    git(path, "config", "core.autocrlf", "false")
    for name, content in files.items():
        target = path / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8", newline="\n")
    git(path, "add", "-A")
    git(path, "commit", "-q", "-m", "Created the repository.")
    return path


def options(**overrides):
    """Build the parsed release options with safe defaults for tests."""
    values = {
        "release_version": None,
        "dry_run": False,
        "skip_checks": True,
        "yes": True,
        "skip_github_release": True,
        "backend_dir": None,
    }
    values.update(overrides)
    return argparse.Namespace(**values)


@pytest.fixture(autouse=True)
def git_identity(monkeypatch):
    """Give every scratch commit an author, and fix the release date."""
    for key, value in {"NAME": "Test User", "EMAIL": "test@example.com"}.items():
        monkeypatch.setenv(f"GIT_AUTHOR_{key}", value)
        monkeypatch.setenv(f"GIT_COMMITTER_{key}", value)
    monkeypatch.setattr(devops, "today_iso", lambda: "2026-11-20")


@pytest.fixture
def project(tmp_path):
    """A scratch copy of the project with a bare local origin and a plan branch."""
    files = {
        ".gitignore": GITIGNORE,
        "CHANGELOG.md": CHANGELOG,
        "package.json": PACKAGE,
        "package-lock.json": LOCK,
        "src/js/version.js": VERSION_JS,
    }
    root = make_repo(tmp_path / "work", files)
    shutil.copytree(ROOT / "src", root / "src", dirs_exist_ok=True)
    (root / "src/js/version.js").write_text(VERSION_JS, encoding="utf-8", newline="\n")
    worker = root / "src/service-worker.js"
    worker.write_text(
        re.sub(r"const VERSION = '[^']+';", "const VERSION = '2026-01-01.1';", worker.read_text(encoding="utf-8")),
        encoding="utf-8",
        newline="\n",
    )
    (root / "scripts").mkdir(exist_ok=True)
    for name in ("check-sw-version.mjs", "sw-precache-hashes.json", "devops.py"):
        shutil.copy(SCRIPTS / name, root / "scripts" / name)
    git(root, "add", "-A")
    git(root, "commit", "-q", "-m", "Copied the sources.")
    origin = tmp_path / "origin.git"
    git(tmp_path, "init", "-q", "--bare", "-b", "main", str(origin))
    git(root, "remote", "add", "origin", str(origin))
    git(root, "branch", "plan")
    git(root, "push", "-q", "origin", "main", "plan")
    return root


@pytest.fixture
def backend(tmp_path):
    """A scratch todos server repository with a bare remote that must stay empty."""
    repo = make_repo(tmp_path / "todos", {"gradle.properties": GRADLE})
    remote = tmp_path / "todos-remote.git"
    git(tmp_path, "init", "-q", "--bare", "-b", "main", str(remote))
    git(repo, "remote", "add", "origin", str(remote))
    return repo


# --- Changelog ---------------------------------------------------------------------------------


def test_finalize_changelog_renames_the_pre_heading_in_place():
    result = devops.finalize_changelog(CHANGELOG, "0.2.0", "2026-11-20")
    assert "## v0.2.0 [released: 2026-11-20]\n- FrontEnd: Added a thing." in result
    assert "-pre" not in result
    assert "## v0.1.0 [released: 2026-11-05]\n- FrontEnd: Added the first version." in result


def test_open_next_heading_puts_a_pre_heading_on_top():
    released = devops.finalize_changelog(CHANGELOG, "0.2.0", "2026-11-20")
    result = devops.open_next_heading(released, "0.2.1")
    assert "## v0.2.1-pre\n\n## v0.2.0 [released: 2026-11-20]" in result
    assert result.count("-pre") == 1


@pytest.mark.parametrize("version", ["0.1.0", "0.0.9"])
def test_finalize_changelog_rejects_a_version_that_is_not_above_the_last_release(version):
    with pytest.raises(devops.ReleaseError):
        devops.finalize_changelog(CHANGELOG, version, "2026-11-20")


def test_finalize_changelog_rejects_a_missing_pre_heading():
    released = CHANGELOG.replace("## v0.1.3-pre", "## v0.1.3 [released: 2026-11-06]")
    with pytest.raises(devops.ReleaseError, match="-pre"):
        devops.finalize_changelog(released, "0.2.0", "2026-11-20")


def test_release_notes_hold_only_the_bullets_of_that_version():
    released = devops.finalize_changelog(CHANGELOG, "0.2.0", "2026-11-20")
    assert devops.extract_release_notes(released, "0.2.0") == "- FrontEnd: Added a thing."


def test_next_patch_raises_the_last_number():
    assert devops.next_patch("0.2.0") == "0.2.1"
    assert devops.next_patch("1.9.9") == "1.9.10"


# --- Version files -----------------------------------------------------------------------------


def test_set_package_versions_rewrite_both_files_and_nothing_else(tmp_path):
    (tmp_path / "package.json").write_text(PACKAGE, encoding="utf-8", newline="\n")
    (tmp_path / "package-lock.json").write_text(LOCK, encoding="utf-8", newline="\n")
    devops.set_package_versions(tmp_path, "0.2.0")
    assert json.loads((tmp_path / "package.json").read_text(encoding="utf-8"))["version"] == "0.2.0"
    lock = json.loads((tmp_path / "package-lock.json").read_text(encoding="utf-8"))
    assert lock["version"] == "0.2.0"
    assert lock["packages"][""]["version"] == "0.2.0"
    assert lock["packages"]["node_modules/other"]["version"] == "1.2.3"
    assert (tmp_path / "package-lock.json").read_text(encoding="utf-8") == LOCK.replace("0.1.3-pre", "0.2.0")


def test_set_version_js_sets_the_version_and_the_build_date(tmp_path):
    (tmp_path / "src/js").mkdir(parents=True)
    (tmp_path / "src/js/version.js").write_text(VERSION_JS, encoding="utf-8", newline="\n")
    devops.set_version_js(tmp_path, "0.2.0", "2026-11-20")
    text = (tmp_path / "src/js/version.js").read_text(encoding="utf-8")
    assert "export const VERSION = '0.2.0';" in text
    assert "export const BUILD_DATE = '2026-11-20';" in text


def test_next_sw_version_counts_up_within_a_day_and_restarts_on_a_new_day():
    assert devops.next_sw_version("2026-11-20.3", "2026-11-20") == "2026-11-20.4"
    assert devops.next_sw_version("2026-11-06.15", "2026-11-20") == "2026-11-20.1"


# --- Preflight ---------------------------------------------------------------------------------


def test_preflight_passes_on_a_clean_main_in_sync_with_origin(project):
    devops.preflight(project, "0.2.0")


def test_preflight_refuses_a_dirty_tree(project):
    (project / "stray.txt").write_text("x", encoding="utf-8")
    with pytest.raises(devops.ReleaseError, match="uncommitted"):
        devops.preflight(project, "0.2.0")


def test_preflight_refuses_a_branch_other_than_main(project):
    git(project, "checkout", "-q", "-b", "feature")
    with pytest.raises(devops.ReleaseError, match="main"):
        devops.preflight(project, "0.2.0")


def test_preflight_refuses_a_main_behind_origin(project, tmp_path):
    other = tmp_path / "other"
    git(tmp_path, "clone", "-q", str(tmp_path / "origin.git"), str(other))
    (other / "new.txt").write_text("x", encoding="utf-8")
    git(other, "add", "-A")
    git(other, "commit", "-q", "-m", "Added a file.")
    git(other, "push", "-q", "origin", "main")
    with pytest.raises(devops.ReleaseError, match="behind"):
        devops.preflight(project, "0.2.0")


def test_preflight_refuses_an_existing_local_tag(project):
    git(project, "tag", "v0.2.0")
    with pytest.raises(devops.ReleaseError, match="v0.2.0"):
        devops.preflight(project, "0.2.0")


def test_preflight_refuses_an_existing_remote_tag(project, tmp_path):
    other = tmp_path / "other"
    git(tmp_path, "clone", "-q", str(tmp_path / "origin.git"), str(other))
    git(other, "tag", "v0.2.0")
    git(other, "push", "-q", "origin", "v0.2.0")
    with pytest.raises(devops.ReleaseError, match="v0.2.0"):
        devops.preflight(project, "0.2.0")


# --- Backend pin -------------------------------------------------------------------------------


def test_update_backend_pin_changes_only_the_pin_and_never_pushes(backend, tmp_path):
    devops.update_backend_pin(backend, "0.2.0")
    text = (backend / "gradle.properties").read_text(encoding="utf-8")
    assert text == GRADLE.replace("todosWebappVersion=0.1.0", "todosWebappVersion=0.2.0")
    assert git(backend, "log", "-1", "--format=%s") == "Pinned todos.webapp v0.2.0."
    assert git(backend, "status", "--porcelain") == ""
    assert git(tmp_path, "ls-remote", str(tmp_path / "todos-remote.git")) == ""


def test_update_backend_pin_refuses_a_dirty_backend(backend):
    (backend / "stray.txt").write_text("x", encoding="utf-8")
    before = git(backend, "rev-parse", "HEAD")
    with pytest.raises(devops.ReleaseError, match="uncommitted"):
        devops.update_backend_pin(backend, "0.2.0")
    assert git(backend, "rev-parse", "HEAD") == before


def test_update_backend_pin_refuses_a_missing_pin_line(backend):
    (backend / "gradle.properties").write_text("other=1\n", encoding="utf-8")
    git(backend, "commit", "-q", "-am", "Removed the pin.")
    with pytest.raises(devops.ReleaseError, match="todosWebappVersion"):
        devops.update_backend_pin(backend, "0.2.0")


# --- Release -----------------------------------------------------------------------------------


def snapshot(root):
    """Return the head commit, the tags, and the porcelain status of a repository."""
    return git(root, "rev-parse", "HEAD"), git(root, "tag"), git(root, "status", "--porcelain")


def test_release_without_confirmation_changes_and_pushes_nothing(project, monkeypatch, capsys):
    monkeypatch.setattr("builtins.input", lambda _prompt: "n")
    before = snapshot(project)
    origin_before = git(project, "ls-remote", "origin")
    code = devops.cut_release(project, options(release_version="0.2.0", yes=False))
    assert code == 1
    assert snapshot(project) == before
    assert git(project, "ls-remote", "origin") == origin_before
    assert "git push --atomic origin main v0.2.0" in capsys.readouterr().out


@needs_node
def test_release_dry_run_changes_nothing_and_asks_nothing(project, monkeypatch, capsys):
    monkeypatch.setattr("builtins.input", lambda _prompt: pytest.fail("a dry run must not ask"))
    before = snapshot(project)
    code = devops.cut_release(project, options(release_version="0.2.0", dry_run=True, yes=False))
    assert code == 0
    assert snapshot(project) == before
    assert "dry run" in capsys.readouterr().out.lower()


def test_release_rejects_a_version_not_above_the_last_release(project):
    with pytest.raises(devops.ReleaseError, match="not above"):
        devops.cut_release(project, options(release_version="0.1.0"))


@needs_node
def test_release_cuts_the_release_end_to_end(project, backend, tmp_path):
    git(project, "checkout", "-q", "plan")
    (project / "plan-note.txt").write_text("x", encoding="utf-8")
    git(project, "add", "-A")
    git(project, "commit", "-q", "-m", "Added a plan note.")
    git(project, "checkout", "-q", "main")
    code = devops.cut_release(project, options(release_version="0.2.0", backend_dir=backend))
    assert code == 0

    # Two commits on top of the copied sources: the release, then the next development version.
    subjects = git(project, "log", "-2", "--format=%s").splitlines()
    assert subjects == ["Opened v0.2.1-pre development after releasing v0.2.0.", "Released v0.2.0."]
    release_commit = git(project, "rev-parse", "HEAD~1")
    assert git(project, "rev-parse", "v0.2.0^{commit}") == release_commit
    assert git(project, "cat-file", "-t", "v0.2.0") == "tag"

    # The release commit holds the released versions; the head holds the next -pre versions.
    released_version_js = git(project, "show", f"{release_commit}:src/js/version.js")
    assert "VERSION = '0.2.0'" in released_version_js and "BUILD_DATE = '2026-11-20'" in released_version_js
    released_changelog = git(project, "show", f"{release_commit}:CHANGELOG.md")
    assert released_changelog.splitlines()[3] == "## v0.2.0 [released: 2026-11-20]"
    assert json.loads(git(project, "show", f"{release_commit}:package.json"))["version"] == "0.2.0"
    head_changelog = (project / "CHANGELOG.md").read_text(encoding="utf-8")
    assert head_changelog.startswith(
        "# Changelog\nAll notable changes to this project are documented here.\n\n## v0.2.1-pre\n"
    )
    assert json.loads((project / "package.json").read_text(encoding="utf-8"))["version"] == "0.2.1-pre"
    assert "VERSION = '0.2.1-pre'" in (project / "src/js/version.js").read_text(encoding="utf-8")

    # The service worker version moved on both commits, and the manifest matches the files.
    sw = (project / "src/service-worker.js").read_text(encoding="utf-8")
    assert "const VERSION = '2026-11-20.2';" in sw
    check = subprocess.run(
        [NODE, "scripts/check-sw-version.mjs"], cwd=project, capture_output=True, text=True, check=False
    )
    assert check.returncode == 0, check.stdout + check.stderr

    # main, plan, and the tag reached origin.
    remote = git(project, "ls-remote", "origin")
    assert f"{git(project, 'rev-parse', 'HEAD')}\trefs/heads/main" in remote
    assert "refs/tags/v0.2.0" in remote
    assert git(project, "rev-parse", "plan") in remote

    # The pin is committed in the backend without a push.
    assert "todosWebappVersion=0.2.0" in (backend / "gradle.properties").read_text(encoding="utf-8")
    assert git(backend, "log", "-1", "--format=%s") == "Pinned todos.webapp v0.2.0."
    assert git(tmp_path, "ls-remote", str(tmp_path / "todos-remote.git")) == ""


@needs_node
def test_release_failing_verification_restores_the_files(project, monkeypatch):
    monkeypatch.setattr(devops, "verify_release_files", lambda root, skip_checks: False)
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="verification"):
        devops.cut_release(project, options(release_version="0.2.0"))
    assert snapshot(project) == before


# --- Command line ------------------------------------------------------------------------------


def run_cli(*args, cwd=ROOT, script=SCRIPTS / "devops.py"):
    """Run the real entry point, or the one of a scratch copy."""
    return subprocess.run([sys.executable, str(script), *args], cwd=cwd, capture_output=True, text=True, check=False)


def test_cli_version_prints_one_line_in_the_standard_format():
    result = run_cli("version")
    assert result.returncode == 0
    assert re.fullmatch(r"devops v\S+ - Copyright \(c\) .+", result.stdout.strip())
    assert run_cli("--version").stdout == result.stdout


def test_cli_help_lists_every_action_and_the_exit_codes():
    for flag in ("help", "--help", "-h"):
        result = run_cli(flag)
        assert result.returncode == 0
        for action in ("lint", "format", "test", "e2e", "check", "versions", "release", "server", "version", "help"):
            assert action in result.stdout
        assert "Exit codes:" in result.stdout


def test_cli_rejects_an_unknown_action_with_exit_code_2():
    result = run_cli("deploy")
    assert result.returncode == 2


@needs_node
def test_cli_release_dry_run_in_a_scratch_project_changes_nothing(project):
    before = snapshot(project)
    result = subprocess.run(
        [
            sys.executable,
            str(project / "scripts/devops.py"),
            "release",
            "0.2.0",
            "--dry-run",
            "--skip-checks",
            "--skip-github-release",
        ],
        cwd=project,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
    assert "git push --atomic origin main v0.2.0" in result.stdout
    assert "(no GitHub release)" in result.stdout
    assert snapshot(project) == before


# --- Actions on DevopsCli ----------------------------------------------------------------------


def recorder():
    """Return a step runner that records each command and succeeds, and the list it records into."""
    calls = []

    def runner(argv, cwd, logger):
        calls.append(list(argv))
        return 0

    return runner, calls


def short(calls):
    """Name each command by its program stem, so npm.cmd and the venv Python compare equal everywhere."""
    names = []
    for argv in calls:
        program = "python" if argv[0] == sys.executable else Path(argv[0]).stem.lower()
        names.append([program, *argv[1:]])
    return names


def todos_project(root=ROOT):
    """Return the project of the devops script with a recording runner."""
    runner, calls = recorder()
    return devops.TodosProject(root, runner=runner), calls


RUFF_CHECK = ["python", "-m", "ruff", "check", "scripts", "tests"]
RUFF_FORMAT_CHECK = ["python", "-m", "ruff", "format", "--check", "scripts", "tests"]
PYTEST = ["python", "-m", "pytest", "-q", "tests"]


def test_lint_runs_eslint_then_the_ruff_checks():
    project, calls = todos_project()
    assert project.lint()
    assert short(calls) == [["npm", "run", "lint"], RUFF_CHECK, RUFF_FORMAT_CHECK]


def test_format_fixes_ruff_findings_formats_and_runs_eslint_fix():
    project, calls = todos_project()
    assert project.format()
    assert short(calls) == [
        ["python", "-m", "ruff", "check", "--fix", "scripts", "tests"],
        ["python", "-m", "ruff", "format", "scripts", "tests"],
        ["npm", "run", "lint", "--", "--fix"],
    ]


def test_test_runs_vitest_then_pytest():
    project, calls = todos_project()
    assert project.test()
    assert short(calls) == [["npm", "test"], PYTEST]


def test_test_sends_a_python_selection_to_pytest_and_any_other_to_vitest():
    project, calls = todos_project()
    assert project.test(["tests/test_devops.py", "-k", "lint"])
    assert project.test(["tests/unit/precache.test.js"])
    assert short(calls) == [
        ["python", "-m", "pytest", "-q", "tests/test_devops.py", "-k", "lint"],
        ["npm", "test", "--", "tests/unit/precache.test.js"],
    ]


def test_test_slow_and_e2e_run_the_playwright_tests():
    project, calls = todos_project()
    assert project.test_slow()
    assert project.test_slow(["tests/e2e/pwa.spec.js"])
    assert short(calls) == [["npm", "run", "test:e2e"], ["npm", "run", "test:e2e", "--", "tests/e2e/pwa.spec.js"]]


def test_check_runs_the_pages_test_job_then_the_python_checks_in_order():
    project, calls = todos_project()
    assert project.check()
    assert short(calls) == [
        ["node", devops.SW_CHECK],
        ["node", devops.DESIGN_CHECK],
        ["npm", "test"],
        ["npm", "run", "lint"],
        ["npm", "run", "test:e2e"],
        RUFF_CHECK,
        RUFF_FORMAT_CHECK,
        PYTEST,
    ]


def test_check_stops_at_the_first_failure():
    calls = []

    def runner(argv, cwd, logger):
        calls.append(argv)
        return 1

    assert not devops.TodosProject(ROOT, runner=runner).check()
    assert len(calls) == 1


def test_build_runs_nothing_and_succeeds_since_the_app_has_no_build_step():
    project, calls = todos_project()
    assert project.build()
    assert project.release_assets() == []
    assert calls == []


def test_the_cli_is_a_devops_cli_with_the_todos_actions():
    cli = devops.build_cli()
    assert isinstance(cli, devops.DevopsCli)
    assert isinstance(cli.project, devops.NodeProject)
    for action in ("lint", "format", "test", "e2e", "build", "check", "clean", "versions", "release", "server"):
        assert action in cli.harness._actions


def test_the_e2e_and_test_slow_actions_reach_test_slow(monkeypatch):
    calls = []
    monkeypatch.setattr(
        devops.TodosProject, "test_slow", lambda self, selection=(): calls.append(list(selection)) or True
    )
    assert devops.main(["e2e"]) == 0
    assert devops.main(["test", "--slow", "tests/e2e/pwa.spec.js"]) == 0
    assert calls == [[], ["tests/e2e/pwa.spec.js"]]


def capture_release(monkeypatch, result=0):
    """Replace cut_release with a recorder of its root and options."""
    calls = []
    monkeypatch.setattr(devops, "cut_release", lambda root, opts: calls.append((root, opts)) or result)
    return calls


def test_the_release_action_runs_the_project_release_override_with_every_option(monkeypatch, tmp_path):
    calls = capture_release(monkeypatch)
    argv = ["release", "0.2.0", "--dry-run", "--skip-checks", "--skip-github-release", "--yes"]
    assert devops.main([*argv, "--backend-dir", str(tmp_path)]) == 0
    [(root, opts)] = calls
    assert root == ROOT
    assert (opts.release_version, opts.dry_run, opts.skip_checks, opts.yes) == ("0.2.0", True, True, True)
    assert opts.skip_github_release is True
    assert opts.backend_dir == str(tmp_path)


def test_the_release_action_defaults_leave_every_option_off(monkeypatch):
    calls = capture_release(monkeypatch)
    assert devops.main(["release"]) == 0
    [(_, opts)] = calls
    assert opts.release_version is None and opts.backend_dir is None
    assert not (opts.dry_run or opts.skip_checks or opts.yes or opts.skip_github_release)


def test_the_release_action_keeps_no_github_release_as_an_alias(monkeypatch):
    calls = capture_release(monkeypatch)
    assert devops.main(["release", "--no-github-release"]) == 0
    assert calls[0][1].skip_github_release is True


def test_the_release_action_keeps_every_option_when_devops_cli_forwards_only_some(monkeypatch, tmp_path):
    def forward_dry_run_and_yes(self, args, logger):
        """Forward only dry_run and yes, as support-python 3.1.0 does."""
        self.project.logger = logger
        return 0 if self.project.release(dry_run=args.dry_run, assume_yes=args.yes) else 1

    monkeypatch.setattr(devops.DevopsCli, "_release", forward_dry_run_and_yes)
    calls = capture_release(monkeypatch)
    argv = ["release", "0.2.0", "--dry-run", "--skip-checks", "--skip-github-release", "--yes"]
    assert devops.main([*argv, "--backend-dir", str(tmp_path)]) == 0
    [(_, opts)] = calls
    assert (opts.skip_checks, opts.skip_github_release) == (True, True)
    assert (opts.release_version, opts.backend_dir) == ("0.2.0", str(tmp_path))


def test_the_release_override_reports_a_failed_step_and_exits_1(monkeypatch, capsys):
    def fail(root, opts):
        raise devops.ReleaseError("main is 2 commit(s) behind origin/main; pull first.")

    monkeypatch.setattr(devops, "cut_release", fail)
    assert devops.main(["release", "--dry-run"]) == 1
    assert "behind origin/main" in capsys.readouterr().err


def test_the_release_override_returns_false_for_a_declined_release(monkeypatch):
    capture_release(monkeypatch, result=1)
    assert devops.main(["release"]) == 1


@needs_node
def test_cli_server_start_and_stop_run_through_devops_cli(tmp_path):
    # A scratch copy keeps the server state in its own work/ folder, never in the repository's.
    (tmp_path / "scripts").mkdir()
    for name in ("devops.py", "serve.mjs", "site-files.mjs"):
        shutil.copy(SCRIPTS / name, tmp_path / "scripts" / name)
    shutil.copy(ROOT / "package.json", tmp_path / "package.json")
    (tmp_path / "src").mkdir()
    (tmp_path / "src/index.html").write_text("<!doctype html><title>Scratch</title>\n", encoding="utf-8")
    port = free_port()

    def cli(*args):
        return run_cli(*args, cwd=tmp_path, script=tmp_path / "scripts/devops.py")

    started = cli("server", "start", "--background", "--port", str(port))
    try:
        assert started.returncode == 0, started.stdout + started.stderr
        assert fetch_status(port) == 200
        assert (tmp_path / "work/server.pid").exists()
    finally:
        stopped = cli("server", "stop", "--port", str(port))
    assert stopped.returncode == 0, stopped.stdout + stopped.stderr
    assert "Server stopped" in stopped.stdout
    assert not devops.server_listening(port)
    assert not (tmp_path / "work/server.pid").exists()


# --- Failure paths -----------------------------------------------------------------------------


@pytest.mark.parametrize("version", ["1.0", "v0.2.0", "0.2.0-pre", "abc"])
def test_finalize_changelog_rejects_a_malformed_version(version):
    with pytest.raises(devops.ReleaseError, match="not a version"):
        devops.finalize_changelog(CHANGELOG, version, "2026-11-20")


def test_release_refuses_a_rewrite_that_cannot_match_before_changing_anything(project):
    package = project / "package.json"
    package.write_text(
        '{\n    "name": "todos-webapp",\n    "version": "0.1.3-pre"\n}\n', encoding="utf-8", newline="\n"
    )
    git(project, "commit", "-q", "-am", "Indented package.json by four spaces.")
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="package.json"):
        devops.cut_release(project, options(release_version="0.2.0"))
    assert snapshot(project) == before


def test_release_restores_the_files_when_a_rewrite_fails_midway(project, monkeypatch):
    def fail(root, today):
        raise devops.ReleaseError("the manifest could not be written")

    monkeypatch.setattr(devops, "bump_service_worker", fail)
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="restored"):
        devops.cut_release(project, options(release_version="0.2.0"))
    assert snapshot(project) == before


@needs_node
def test_second_phase_failure_names_the_local_commits_and_pushes_nothing(project, monkeypatch):
    real = devops.verify_service_worker
    calls = []

    def flaky(root):
        calls.append(root)
        return real(root) if len(calls) == 1 else False

    monkeypatch.setattr(devops, "verify_service_worker", flaky)
    origin_before = git(project, "ls-remote", "origin")
    start = git(project, "rev-parse", "HEAD")
    with pytest.raises(devops.ReleaseError) as caught:
        devops.cut_release(project, options(release_version="0.2.0"))
    assert "git tag -d v0.2.0" in str(caught.value)
    assert f"git reset --hard {start}" in str(caught.value)
    assert git(project, "status", "--porcelain") == ""
    assert git(project, "tag") == "v0.2.0"
    assert git(project, "ls-remote", "origin") == origin_before


@needs_node
def test_a_rejected_push_is_atomic_and_leaves_the_tag_off_origin(project, tmp_path):
    hook = tmp_path / "origin.git" / "hooks" / "update"
    hook.write_text('#!/bin/sh\n[ "$1" = "refs/heads/main" ] && exit 1\nexit 0\n', encoding="utf-8", newline="\n")
    hook.chmod(0o755)
    origin_before = git(project, "ls-remote", "origin")
    with pytest.raises(devops.ReleaseError, match="nothing reached origin") as caught:
        devops.cut_release(project, options(release_version="0.2.0"))
    assert "git tag -d v0.2.0" in str(caught.value)
    assert git(project, "ls-remote", "origin") == origin_before


def test_preflight_refuses_a_plan_branch_behind_origin(project, tmp_path):
    other = tmp_path / "other"
    git(tmp_path, "clone", "-q", str(tmp_path / "origin.git"), str(other))
    git(other, "checkout", "-q", "plan")
    (other / "note.txt").write_text("x", encoding="utf-8")
    git(other, "add", "-A")
    git(other, "commit", "-q", "-m", "Added a note.")
    git(other, "push", "-q", "origin", "plan")
    with pytest.raises(devops.ReleaseError, match="plan"):
        devops.preflight(project, "0.2.0")


def test_release_refuses_a_missing_gh_before_changing_anything(project, monkeypatch):
    real_which = shutil.which
    monkeypatch.setattr(devops.shutil, "which", lambda name: None if name == "gh" else real_which(name))
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="skip-github-release"):
        devops.cut_release(project, options(release_version="0.2.0", skip_github_release=False))
    assert snapshot(project) == before


def fake_gh(monkeypatch, succeeds):
    """Pretend gh exists and make its commands succeed or fail."""
    real_which = shutil.which
    real_run = devops.run
    monkeypatch.setattr(devops.shutil, "which", lambda name: "gh" if name == "gh" else real_which(name))
    monkeypatch.setattr(
        devops, "run", lambda command, root: succeeds if command[0] == "gh" else real_run(command, root)
    )


@needs_node
def test_a_failed_github_release_is_listed_after_the_push(project, monkeypatch, capsys):
    fake_gh(monkeypatch, succeeds=False)
    code = devops.cut_release(project, options(release_version="0.2.0", skip_github_release=False))
    assert code == 1
    assert "gh release create v0.2.0" in capsys.readouterr().err
    assert "refs/tags/v0.2.0" in git(project, "ls-remote", "origin")


@needs_node
def test_a_rejected_plan_push_is_listed_and_the_other_steps_still_run(project, backend, tmp_path, capsys):
    hook = tmp_path / "origin.git" / "hooks" / "update"
    hook.write_text('#!/bin/sh\n[ "$1" = "refs/heads/plan" ] && exit 1\nexit 0\n', encoding="utf-8", newline="\n")
    hook.chmod(0o755)
    git(project, "checkout", "-q", "plan")
    (project / "plan-note.txt").write_text("x", encoding="utf-8")
    git(project, "add", "-A")
    git(project, "commit", "-q", "-m", "Added a plan note.")
    git(project, "checkout", "-q", "main")
    code = devops.cut_release(project, options(release_version="0.2.0", backend_dir=backend))
    assert code == 1
    assert "git push origin plan" in capsys.readouterr().err
    assert "refs/tags/v0.2.0" in git(project, "ls-remote", "origin")
    assert git(backend, "log", "-1", "--format=%s") == "Pinned todos.webapp v0.2.0."


@needs_node
def test_a_failed_pin_is_listed_after_the_push(project, backend, capsys):
    hook = backend / ".git" / "hooks" / "pre-commit"
    hook.write_text("#!/bin/sh\nexit 1\n", encoding="utf-8", newline="\n")
    hook.chmod(0o755)
    code = devops.cut_release(project, options(release_version="0.2.0", backend_dir=backend))
    assert code == 1
    assert "todosWebappVersion=0.2.0" in capsys.readouterr().err
    assert "refs/tags/v0.2.0" in git(project, "ls-remote", "origin")
    assert git(backend, "status", "--porcelain") == ""


def test_a_dirty_backend_is_refused_before_any_local_change(project, backend):
    (backend / "stray.txt").write_text("x", encoding="utf-8")
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="uncommitted"):
        devops.cut_release(project, options(release_version="0.2.0", backend_dir=backend))
    assert snapshot(project) == before


def test_a_backend_without_a_branch_is_refused(backend):
    git(backend, "checkout", "-q", "--detach")
    with pytest.raises(devops.ReleaseError, match="detached"):
        devops.check_backend(backend)


@needs_node
def test_the_plan_lists_commits_that_the_push_publishes_too(project, capsys):
    (project / "extra.txt").write_text("x", encoding="utf-8")
    git(project, "add", "-A")
    git(project, "commit", "-q", "-m", "Added an unpublished file.")
    devops.cut_release(project, options(release_version="0.2.0", dry_run=True))
    out = capsys.readouterr().out
    assert "1 commit(s) not yet on origin/main" in out
    assert "Added an unpublished file." in out


def test_the_changelog_must_hold_bullets_and_a_strict_pre_suffix():
    empty = CHANGELOG.replace("- FrontEnd: Added a thing.\n", "")
    with pytest.raises(devops.ReleaseError, match="no bullets"):
        devops.finalize_changelog(empty, "0.2.0", "2026-11-20")
    loose = CHANGELOG.replace("## v0.1.3-pre", "## v0.1.3-prerelease")
    with pytest.raises(devops.ReleaseError, match="-pre"):
        devops.finalize_changelog(loose, "0.2.0", "2026-11-20")


def test_a_failing_check_run_changes_nothing(project, monkeypatch):
    monkeypatch.setattr(devops, "check_commands", lambda: [[sys.executable, "-c", "raise SystemExit(1)"]])
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="checks failed"):
        devops.cut_release(project, options(release_version="0.2.0", skip_checks=False))
    assert snapshot(project) == before


@needs_node
def test_a_dry_run_runs_the_checks_unless_they_are_skipped(project, monkeypatch):
    ran = []
    monkeypatch.setattr(devops, "run_all", lambda commands, root: ran.append(commands) or True)
    devops.cut_release(project, options(release_version="0.2.0", dry_run=True, skip_checks=False))
    assert len(ran) == 1
    devops.cut_release(project, options(release_version="0.2.0", dry_run=True, skip_checks=True))
    assert len(ran) == 1


def test_release_refuses_when_the_tree_changes_during_the_checks(project, monkeypatch):
    def dirty(commands, root):
        (root / "stray.txt").write_text("x", encoding="utf-8")
        return True

    monkeypatch.setattr(devops, "run_all", dirty)
    head = git(project, "rev-parse", "HEAD")
    with pytest.raises(devops.ReleaseError, match="changed while"):
        devops.cut_release(project, options(release_version="0.2.0", skip_checks=False))
    assert git(project, "tag") == ""
    assert git(project, "rev-parse", "HEAD") == head
    assert git(project, "status", "--porcelain") == "?? stray.txt"


def test_release_treats_a_closed_input_as_not_confirmed(project, monkeypatch):
    def closed(_prompt):
        raise EOFError

    monkeypatch.setattr("builtins.input", closed)
    before = snapshot(project)
    assert devops.cut_release(project, options(release_version="0.2.0", yes=False)) == 1
    assert snapshot(project) == before


@needs_node
def test_release_keeps_crlf_line_endings(project):
    names = ["CHANGELOG.md", "package.json", "package-lock.json", "src/js/version.js", "src/service-worker.js"]
    for name in names:
        path = project / name
        path.write_bytes(path.read_bytes().replace(b"\n", b"\r\n"))
    git(project, "commit", "-q", "-am", "Switched to CRLF line endings.")
    assert devops.cut_release(project, options(release_version="0.2.0")) == 0
    for name in names:
        data = (project / name).read_bytes()
        assert data.count(b"\n") == data.count(b"\r\n"), name


def test_update_backend_pin_restores_the_file_when_the_commit_fails(backend):
    hook = backend / ".git" / "hooks" / "pre-commit"
    hook.write_text("#!/bin/sh\nexit 1\n", encoding="utf-8", newline="\n")
    hook.chmod(0o755)
    with pytest.raises(devops.ReleaseError):
        devops.update_backend_pin(backend, "0.2.0")
    assert git(backend, "status", "--porcelain") == ""
    assert "todosWebappVersion=0.1.0" in (backend / "gradle.properties").read_text(encoding="utf-8")


def test_update_backend_pin_skips_a_pin_that_is_already_current(backend):
    before = git(backend, "rev-parse", "HEAD")
    assert devops.update_backend_pin(backend, "0.1.0") is False
    assert git(backend, "rev-parse", "HEAD") == before


@pytest.mark.parametrize(
    "args",
    [["release", "v0.2.0"], ["release", "1.0"], ["lint", "0.2.0"], ["test", "--yes"], ["check", "--dry-run"]],
)
def test_cli_rejects_bad_arguments_with_exit_code_2(args):
    assert run_cli(*args).returncode == 2


@needs_node
def test_release_keeps_a_crlf_working_tree_with_lf_in_the_repository(project):
    names = ["CHANGELOG.md", "package.json", "package-lock.json", "src/js/version.js", "src/service-worker.js"]
    git(project, "config", "core.autocrlf", "true")
    for name in names:
        (project / name).unlink()
    git(project, "checkout", "--", *names)
    assert b"\r\n" in (project / "CHANGELOG.md").read_bytes()
    assert git(project, "status", "--porcelain") == ""
    assert devops.cut_release(project, options(release_version="0.2.0")) == 0
    for name in names:
        data = (project / name).read_bytes()
        assert data.count(b"\n") == data.count(b"\r\n"), name
    assert b"\r" not in git_bytes(project, "show", "HEAD~1:CHANGELOG.md")
    assert git(project, "status", "--porcelain") == ""


def test_an_interrupt_while_editing_restores_the_files_and_names_the_state(project, monkeypatch):
    def interrupt(root, today):
        raise KeyboardInterrupt

    monkeypatch.setattr(devops, "bump_service_worker", interrupt)
    before = snapshot(project)
    with pytest.raises(devops.ReleaseError, match="KeyboardInterrupt") as caught:
        devops.cut_release(project, options(release_version="0.2.0"))
    assert "restored" in str(caught.value)
    assert snapshot(project) == before


# --- server start and server stop --------------------------------------------------------------


def free_port():
    """Return a TCP port that is free right now."""
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


@pytest.fixture
def server_state(tmp_path):
    """Return a state folder and a free port for the dev server, and stop the server afterwards."""
    state = tmp_path / "server-state"
    port = free_port()
    yield state, port
    devops.server_stop(ROOT, port=port, state_dir=state)


def fetch_status(port):
    """Return the HTTP status of the start page of the dev server."""
    with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=5) as response:
        return response.status


@needs_node
def test_server_start_in_the_background_serves_and_stop_ends_it(server_state):
    state, port = server_state
    assert devops.server_start(ROOT, background=True, port=port, state_dir=state) == 0
    assert fetch_status(port) == 200
    pid = int((state / "server.pid").read_text(encoding="utf-8"))
    assert pid > 0
    assert devops.server_stop(ROOT, port=port, state_dir=state) == 0
    assert not devops.server_listening(port)
    assert not (state / "server.pid").exists()
    assert not (state / "server.stop").exists()


@needs_node
def test_server_start_refuses_a_second_server_on_the_same_port(server_state, capsys):
    state, port = server_state
    assert devops.server_start(ROOT, background=True, port=port, state_dir=state) == 0
    capsys.readouterr()
    assert devops.server_start(ROOT, background=True, port=port, state_dir=state) == 1
    assert "already running" in capsys.readouterr().out


@needs_node
def test_server_start_in_the_foreground_runs_until_stop(server_state):
    state, port = server_state
    result = []
    worker = threading.Thread(
        target=lambda: result.append(devops.server_start(ROOT, background=False, port=port, state_dir=state))
    )
    worker.start()
    for _ in range(100):
        if devops.server_listening(port):
            break
        time.sleep(0.1)
    assert fetch_status(port) == 200
    assert devops.server_stop(ROOT, port=port, state_dir=state) == 0
    worker.join(timeout=10)
    assert result == [0]


def test_server_stop_when_nothing_runs_succeeds_and_clears_a_stale_pid_file(server_state, capsys):
    state, port = server_state
    state.mkdir(parents=True)
    (state / "server.pid").write_text("999999", encoding="utf-8")
    assert devops.server_stop(ROOT, port=port, state_dir=state) == 0
    assert "not running" in capsys.readouterr().out
    assert not (state / "server.pid").exists()


def test_cli_server_needs_start_or_stop():
    assert run_cli("server").returncode == 2
    assert run_cli("server", "restart").returncode == 2


def test_cli_background_belongs_to_server_start():
    assert run_cli("lint", "--background").returncode == 2
    assert run_cli("server", "stop", "--background").returncode == 2


def test_cli_help_lists_the_server_action():
    result = run_cli("help", "--verbose")
    assert "server" in result.stdout
    assert "--background" in result.stdout


def test_cli_port_reaches_server_start_and_server_stop(monkeypatch):
    calls = []
    monkeypatch.setattr(
        devops, "server_start", lambda root, background, port: calls.append(("start", background, port)) or 0
    )
    monkeypatch.setattr(devops, "server_stop", lambda root, port: calls.append(("stop", port)) or 0)
    assert devops.main(["server", "start", "--background", "--port", "9123"]) == 0
    assert devops.main(["server", "stop", "--port", "9123"]) == 0
    assert devops.main(["server", "start"]) == 0
    assert calls == [("start", True, 9123), ("stop", 9123), ("start", False, devops.SERVER_PORT)]


@pytest.mark.parametrize("port", ["0", "65536", "abc", "-1"])
def test_cli_rejects_an_invalid_port(port):
    assert run_cli("server", "start", "--port", port).returncode == 2


def test_cli_port_belongs_to_the_server_action():
    assert run_cli("lint", "--port", "9123").returncode == 2


# --- Review server -----------------------------------------------------------------------------


REVIEW_DATASET = ROOT / "tests/fixtures/review-dataset.json"


@pytest.fixture
def review_state(tmp_path):
    """Return a state folder and a free port for the review server, and stop the server afterwards."""
    state = tmp_path / "review-state"
    port = free_port()
    yield state, port
    devops.review_stop(ROOT, port=port, state_dir=state)


def fetch_text(port, path):
    """Return the status and body of a path on a local server."""
    with urllib.request.urlopen(f"http://127.0.0.1:{port}{path}", timeout=5) as response:
        return response.status, response.read().decode("utf-8")


def test_review_start_builds_the_serve_command_line_with_the_review_data(monkeypatch, tmp_path):
    calls = []
    monkeypatch.setattr(devops, "server_listening", lambda port=0: False)
    monkeypatch.setattr(
        devops.subprocess,
        "run",
        lambda command, **kwargs: calls.append(command) or subprocess.CompletedProcess(command, 0),
    )
    dataset = tmp_path / "data.json"
    dataset.write_text("{}", encoding="utf-8")
    state = tmp_path / "state"
    assert devops.review_start(ROOT, background=False, port=9191, dataset=dataset, state_dir=state) == 0
    assert calls == [
        [
            devops.tool("node"),
            str(ROOT / "scripts/serve.mjs"),
            "--port",
            "9191",
            "--host",
            "127.0.0.1",
            "--pid-file",
            str(state / "review.pid"),
            "--stop-file",
            str(state / "review.stop"),
            "--review-data",
            str(dataset),
        ]
    ]


def test_review_start_defaults_to_the_review_dataset_and_its_own_port(monkeypatch, tmp_path):
    calls = []
    monkeypatch.setattr(devops, "server_listening", lambda port=0: False)
    monkeypatch.setattr(
        devops.subprocess,
        "run",
        lambda command, **kwargs: calls.append(command) or subprocess.CompletedProcess(command, 0),
    )
    assert devops.REVIEW_PORT == 8090 != devops.SERVER_PORT
    assert devops.review_start(ROOT, background=False, state_dir=tmp_path) == 0
    assert calls[0][calls[0].index("--port") + 1] == "8090"
    assert calls[0][calls[0].index("--review-data") + 1] == str(REVIEW_DATASET)


def test_review_start_refuses_a_missing_dataset(tmp_path, capsys):
    with pytest.raises(devops.ReleaseError, match="dataset"):
        devops.review_start(ROOT, background=True, port=free_port(), dataset=tmp_path / "none.json", state_dir=tmp_path)
    assert not (tmp_path / "review.pid").exists()


@needs_node
def test_review_start_in_the_background_serves_the_dataset_and_stop_ends_it(review_state, capsys):
    state, port = review_state
    assert devops.review_start(ROOT, background=True, port=port, state_dir=state) == 0
    out = capsys.readouterr().out
    pid = (state / "review.pid").read_text(encoding="utf-8").strip()
    assert f"http://127.0.0.1:{port}/" in out
    assert f"PID {pid}" in out
    assert "--review-data" in out
    assert not (state / "server.pid").exists()
    status, body = fetch_text(port, "/__review/dataset.json")
    assert status == 200
    assert json.loads(body) == json.loads(REVIEW_DATASET.read_text(encoding="utf-8"))
    assert '<meta name="todos-review"' in fetch_text(port, "/")[1]
    assert devops.review_stop(ROOT, port=port, state_dir=state) == 0
    assert "Review server stopped" in capsys.readouterr().out
    assert not devops.server_listening(port)
    assert not (state / "review.pid").exists()
    assert not (state / "review.stop").exists()


def test_review_stop_when_nothing_runs_succeeds_and_clears_a_stale_pid_file(review_state, capsys):
    state, port = review_state
    state.mkdir(parents=True)
    (state / "review.pid").write_text("999999", encoding="utf-8")
    assert devops.review_stop(ROOT, port=port, state_dir=state) == 0
    assert "not running" in capsys.readouterr().out
    assert not (state / "review.pid").exists()


def test_cli_review_options_reach_review_start_and_review_stop(monkeypatch, tmp_path):
    calls = []
    monkeypatch.setattr(
        devops,
        "review_start",
        lambda root, background, port, dataset: calls.append(("start", background, port, dataset)) or 0,
    )
    monkeypatch.setattr(devops, "review_stop", lambda root, port: calls.append(("stop", port)) or 0)
    dataset = tmp_path / "data.json"
    assert devops.main(["review", "start", "--background", "--port", "9124", "--dataset", str(dataset)]) == 0
    assert devops.main(["review", "stop", "--port", "9124"]) == 0
    assert devops.main(["review", "start"]) == 0
    assert calls == [
        ("start", True, 9124, dataset.resolve()),
        ("stop", 9124),
        ("start", False, devops.REVIEW_PORT, devops.REVIEW_DATASET),
    ]


def test_cli_review_needs_start_or_stop_and_background_belongs_to_start():
    assert run_cli("review").returncode == 2
    assert run_cli("review", "restart").returncode == 2
    assert run_cli("review", "stop", "--background").returncode == 2
    assert run_cli("review", "stop", "--dataset", "x.json").returncode == 2


def test_cli_help_lists_the_review_action():
    result = run_cli("help", "--verbose")
    assert "review" in result.stdout
    assert "--dataset" in result.stdout


# --- Versions VERSION --------------------------------------------------------------------------


def files_of(root):
    """Return the text of every version file of a scratch project, by name."""
    return {name: (root / name).read_text(encoding="utf-8") for name in devops.VERSION_FILES}


def worker_version(root):
    """Return the VERSION of the service worker of a scratch project."""
    return re.search(r"const VERSION = '([^']+)';", (root / devops.SERVICE_WORKER).read_text(encoding="utf-8"))[1]


def run_scratch_cli(root, *args):
    """Run the devops script of a scratch project in that project."""
    return run_cli(*args, cwd=root, script=root / "scripts/devops.py")


@needs_node
@pytest.mark.parametrize("version", ["0.2.0", "0.2.0-pre"])
def test_cli_versions_sets_every_version_file_and_bumps_the_worker(project, version):
    result = run_scratch_cli(project, "versions", version)
    assert result.returncode == 0, result.stdout + result.stderr
    assert json.loads((project / "package.json").read_text(encoding="utf-8"))["version"] == "0.2.0-pre"
    lock = json.loads((project / "package-lock.json").read_text(encoding="utf-8"))
    assert (lock["version"], lock["packages"][""]["version"]) == ("0.2.0-pre", "0.2.0-pre")
    assert lock["packages"]["node_modules/other"]["version"] == "1.2.3"
    version_js = (project / devops.VERSION_JS).read_text(encoding="utf-8")
    assert "export const VERSION = '0.2.0-pre';" in version_js
    assert "export const BUILD_DATE = '2026-11-06';" in version_js
    changelog = (project / "CHANGELOG.md").read_text(encoding="utf-8")
    assert "## v0.2.0-pre\n- FrontEnd: Added a thing." in changelog
    assert "0.1.3" not in changelog
    assert worker_version(project) != "2026-01-01.1"
    assert subprocess.run([NODE, devops.SW_CHECK], cwd=project, check=False).returncode == 0
    assert run_scratch_cli(project, "versions").returncode == 0
    assert git(project, "rev-parse", "HEAD") == git(project, "rev-parse", "origin/main")


@needs_node
def test_cli_versions_dry_run_names_the_changes_and_writes_nothing(project):
    before = snapshot(project)
    result = run_scratch_cli(project, "versions", "0.2.0", "--dry-run")
    assert result.returncode == 0, result.stdout + result.stderr
    output = result.stdout + result.stderr
    for name in ("package-lock.json", devops.VERSION_JS, devops.SERVICE_WORKER):
        assert name in output
    assert "0.2.0-pre" in output
    assert snapshot(project) == before


@needs_node
@pytest.mark.parametrize("version", ["0.1.0", "0.0.9"])
def test_cli_versions_refuses_a_version_not_above_the_last_release(project, version):
    before = snapshot(project)
    result = run_scratch_cli(project, "versions", version)
    assert result.returncode == 1
    assert "0.1.0" in result.stdout + result.stderr
    assert snapshot(project) == before


@needs_node
def test_cli_versions_refuses_a_changelog_without_a_top_pre_heading(project):
    (project / "CHANGELOG.md").write_text(CHANGELOG.replace("## v0.1.3-pre\n", "## v0.1.3\n"), encoding="utf-8")
    git(project, "commit", "-q", "-am", "Released the heading.")
    before = snapshot(project)
    assert run_scratch_cli(project, "versions", "0.2.0").returncode == 1
    assert snapshot(project) == before


@needs_node
def test_versions_keeps_the_worker_when_version_js_already_holds_the_version(project):
    (project / "CHANGELOG.md").write_text(CHANGELOG.replace("v0.1.3-pre", "v0.1.4-pre"), encoding="utf-8")
    (project / devops.VERSION_JS).write_text(VERSION_JS.replace("0.1.3-pre", "0.1.4-pre"), encoding="utf-8")
    result = run_scratch_cli(project, "versions", "0.1.4")
    assert result.returncode == 0, result.stdout + result.stderr
    assert worker_version(project) == "2026-01-01.1"
    assert json.loads((project / "package.json").read_text(encoding="utf-8"))["version"] == "0.1.4-pre"


def test_versions_restores_every_file_when_the_worker_bump_fails(project, monkeypatch):
    before = files_of(project)
    monkeypatch.setattr(devops, "run", lambda command, root: False)
    assert devops.TodosProject(project).set_version("0.2.0") is False
    assert files_of(project) == before


def test_cli_versions_dry_run_needs_a_version_and_help_names_every_file():
    assert run_cli("versions", "--dry-run").returncode == 2
    result = run_cli("help", "--verbose")
    assert "[VERSION] [--dry-run]" in result.stdout
    for name in ("package-lock.json", "src/js/version.js", "service worker"):
        assert name in result.stdout
