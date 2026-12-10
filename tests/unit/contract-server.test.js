import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  APP_NAME, APP_SECRET, SCRATCH_DIR, environmentText, newerSource, removeEnvFile, serverDir, startAuthStandIn, startCommand,
  startStack, stopCommand, writeEnvFile,
} from '../contract/server.js';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const inside = (parent, child) => !relative(resolve(parent), resolve(child)).startsWith('..');

const OPTIONS = { dir: '/work/todos', port: 18080, envFile: '/tmp/contract.env' };
const slashes = (value) => value.replaceAll('\\', '/');

describe('the contract test server helper', () => {
  it('skips without TODOS_SERVER_DIR, and resolves the directory when it is set', () => {
    expect(serverDir({})).toBeNull();
    expect(serverDir({ TODOS_SERVER_DIR: '  ' })).toBeNull();
    expect(serverDir({ TODOS_SERVER_DIR: '/work/todos' })).toMatch(/todos$/);
  });

  it('starts the built server jar on an in-memory database, with the environment file and port', () => {
    const { command, args, cwd } = startCommand(OPTIONS);
    expect(command).toBe('java');
    expect(args.map(slashes)).toEqual([
      '-Denvironment-properties-file=/tmp/contract.env',
      '-DPORT=18080',
      '-DBASE_URL=http://localhost:18080',
      '-jar', '/work/todos/output/server/install/todos/todos-server.jar',
      '--config-file=/work/todos/server/src/main/resources/todos.config',
      '--mail.back-end-type=com.pellicciotta.support.mail.DummyBackEnd',
      '--db.jdbc-url=memory',
      'start',
    ]);
    expect(cwd).toBe('/work/todos');
  });

  it('stops the server process through processes kill', () => {
    expect(stopCommand(4321)).toEqual({ command: 'processes', args: ['kill', '4321', '--force', '--yes'] });
  });

  it('points the server at the Auth stand-in and sets a minimum client version', () => {
    const text = environmentText({ port: 18080, authUrl: 'http://127.0.0.1:9999' });
    expect(text).toContain('PORT=18080');
    expect(text).toContain('TODOS_AUTH_BASE_URL=http://127.0.0.1:9999');
    expect(text).toContain('TODOS_SYNC_MIN_CLIENT_VERSIONS=todos.webapp=0.1.0');
    expect(text).toContain('TODOS_THROTTLE_REQUESTS_PER_SECOND=100000');
    expect(text).not.toMatch(/PASSWORD/);
    expect(text).toMatch(/TODOS_PUSH_VAPID_PUBLIC_KEY=[\w-]{87}\n/);
    expect(text).toMatch(/TODOS_PUSH_VAPID_PRIVATE_KEY=[\w-]{43}\n/);
  });

  it('grants only the codes of known accounts to a server that knows the app secret', async () => {
    const auth = await startAuthStandIn([{ code: 'good', id: 7, name: 'Tess', email: 'tess@example.com', admin: true }]);
    const validate = (code, secret) => fetch(`${auth.url}/api/auth-token/validate?app-name=${APP_NAME}`, {
      headers: { Authorization: `Bearer ${code}`, 'X-App-Secret': secret },
    });
    try {
      expect((await validate('good', APP_SECRET)).status).toBe(200);
      expect((await validate('unknown', APP_SECRET)).status).toBe(401);
      expect((await validate('good', 'wrong')).status).toBe(401);
      const me = await fetch(`${auth.url}/api/users/me`, { headers: { Authorization: 'Bearer good' } });
      expect((await me.json()).realms).toEqual(['admin']);
    }
    finally {
      await auth.close();
    }
  });

  it('keeps its scratch files in the git-ignored .tmp folder of the checkout, not the system temp directory', () => {
    expect(inside(REPO, SCRATCH_DIR)).toBe(true);
    expect(inside(tmpdir(), SCRATCH_DIR)).toBe(false);
    expect(readFileSync(resolve(REPO, '.gitignore'), 'utf8')).toMatch(/^\/\.tmp\/$/m);
  });

  /**
   * Lay out a checkout with one server source and the installed jar, each last changed at a given second.
   * @param {{source: number, jar?: number}} changedAt the change times; no `jar` leaves the server unbuilt
   * @returns {string} the checkout, inside the scratch folder
   */
  function checkout({ source, jar }) {
    mkdirSync(SCRATCH_DIR, { recursive: true });
    const dir = mkdtempSync(join(SCRATCH_DIR, 'checkout-'));
    const write = (path, seconds) => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), '');
      utimesSync(join(dir, path), seconds, seconds);
    };
    write('server/src/main/java/app/Routes.java', source);
    if (jar !== undefined) {
      write('output/server/install/todos/todos-server.jar', jar);
    }
    return dir;
  }

  it('names a server source that changed after the jar was built, and nothing for a current or missing jar', () => {
    const dirs = [checkout({ source: 2000, jar: 1000 }), checkout({ source: 1000, jar: 2000 }), checkout({ source: 1000 })];
    try {
      expect(slashes(String(newerSource(dirs[0])))).toBe('server/src/main/java/app/Routes.java');
      expect(newerSource(dirs[1])).toBeNull();
      expect(newerSource(dirs[2])).toBeNull();
    }
    finally {
      dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
    }
  });

  it('refuses to start a jar that is older than the server sources, and names the rebuild command', async () => {
    const dir = checkout({ source: 2000, jar: 1000 });
    try {
      await expect(startStack({ dir, accounts: [] })).rejects.toThrow(
        /older than server.+Routes\.java.+\.\/gradlew :server:installDist --rerun/,
      );
    }
    finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('writes a fresh environment file per run, and removes only that file', () => {
    const first = writeEnvFile('PORT=1\n');
    const second = writeEnvFile('PORT=2\n');
    try {
      expect(first).not.toBe(second);
      expect(inside(SCRATCH_DIR, first)).toBe(true);
      expect(readFileSync(first, 'utf8')).toBe('PORT=1\n');
      removeEnvFile(first);
      expect(existsSync(first)).toBe(false);
      expect(existsSync(second)).toBe(true);
      expect(existsSync(SCRATCH_DIR)).toBe(true);
    }
    finally {
      removeEnvFile(first);
      removeEnvFile(second);
    }
  });
});
