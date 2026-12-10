#!/usr/bin/env node
/**
 * Stage the GitHub Pages artifact: `src/` plus the help files at their served paths.
 *
 * It uses Node.js built-ins only, so it runs right after cloning without `npm install`.
 *
 * Usage: node scripts/stage-site.mjs <out-dir>
 */

import { copyFile, cp, lstat, mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { HELP_FILES } from './site-files.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));

const USAGE = `Usage: node scripts/stage-site.mjs <out-dir>

Copy src/ into <out-dir>, then each help file to its served path (help/*.md).
The output folder must not exist, or must be empty.

Options:
  -h, --help  show this help message and exit

Exit codes: 0 success, 1 failure (missing source, non-empty folder), 2 usage error`;

/**
 * Tell whether a path is an existing file.
 * @param {string} path the path
 * @returns {Promise<boolean>} true for a regular file
 */
async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  }
  catch {
    return false;
  }
}

/**
 * Copy a folder tree with all its file system calls running together.
 * Node's own recursive copy walks the tree one call at a time, which takes minutes on a loaded machine.
 * @param {string} from the source folder
 * @param {string} to the target folder, which must exist
 * @returns {Promise<void>} resolves once the tree is copied
 */
async function copyTree(from, to) {
  const names = await readdir(from, { recursive: true });
  const stats = await Promise.all(names.map((name) => lstat(join(from, name))));
  const folders = names.filter((name, index) => stats[index].isDirectory());
  await Promise.all(folders.map((name) => mkdir(join(to, name), { recursive: true })));
  await Promise.all(names.map((name, index) => {
    if (stats[index].isDirectory()) {
      return undefined;
    }
    return stats[index].isFile() ? copyFile(join(from, name), join(to, name)) : cp(join(from, name), join(to, name));
  }));
}

/**
 * Copy the app and the help files into an output folder.
 * @param {{repoRoot?: string, outDir: string}} options the repository root and the output folder
 * @returns {Promise<void>} resolves once the folder is staged
 * @throws {Error} when a help source is missing, or the output folder exists and is not empty
 */
export async function stageSite({ repoRoot = REPO_ROOT, outDir }) {
  const out = resolve(outDir);
  // The file system calls run together, so a slow disk costs one wait instead of one per file.
  const sources = Object.values(HELP_FILES);
  const present = await Promise.all(sources.map((source) => isFile(join(repoRoot, source))));
  const missing = sources.find((source, index) => !present[index]);
  if (missing) {
    throw new Error(`Missing help source file: ${missing}`);
  }
  try {
    if ((await readdir(out)).length > 0) {
      throw new Error(`Output folder is not empty: ${out}`);
    }
  }
  catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  await mkdir(out, { recursive: true });
  await copyTree(join(repoRoot, 'src'), out);
  const copies = Object.entries(HELP_FILES).map(([served, source]) => [join(repoRoot, source), join(out, served)]);
  await Promise.all([...new Set(copies.map(([, target]) => dirname(target)))].map((folder) => mkdir(folder, { recursive: true })));
  await Promise.all(copies.map(([source, target]) => cp(source, target)));
}

/**
 * Run the script from the command line.
 * @param {string[]} argv command-line arguments after the script name
 * @returns {Promise<number>} the exit code
 */
async function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: { help: { type: 'boolean', short: 'h' } }, allowPositionals: true });
  }
  catch (error) {
    console.error(`${error.message}\n\n${USAGE}`);
    return 2;
  }
  if (parsed.values.help) {
    console.log(USAGE);
    return 0;
  }
  if (parsed.positionals.length !== 1) {
    console.error(`Expected exactly one output folder.\n\n${USAGE}`);
    return 2;
  }
  try {
    await stageSite({ outDir: parsed.positionals[0] });
  }
  catch (error) {
    console.error(error.message);
    return 1;
  }
  console.log(`Staged the site in ${resolve(parsed.positionals[0])}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
