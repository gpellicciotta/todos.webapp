/**
 * Helper of the contract tests: starts a real todos server on an in-memory database, with a local stand-in for Auth.
 *
 * The server signs users in through the Auth service, so the stand-in grants the codes of a few known accounts.
 * The server is the built jar of the todos checkout named by `TODOS_SERVER_DIR`; `processes kill` stops it.
 * Run the suite with `npm run test:contract`; docs/devops.md, Contract Tests, has the details.
 */

import { spawn } from 'node:child_process';
import { generateKeyPairSync, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createSocketServer } from 'node:net';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP_NAME = 'todos';
export const APP_SECRET = 'contract-test-secret';
/** The lowest version the server accepts from `todos.webapp`; the stale client of the `426` test sits below it. */
export const MIN_CLIENT_VERSION = '0.1.0';
/** How long the server may take to answer its status route after the start. */
const START_TIMEOUT_MS = 60_000;
/** The git-ignored folder of this checkout that holds the environment files, so no run writes or deletes outside it. */
export const SCRATCH_DIR = fileURLToPath(new URL('../../.tmp/', import.meta.url));

/**
 * Write an environment file for one run into the scratch folder.
 * @param {string} text the file content
 * @returns {string} the absolute path of the new file
 */
export function writeEnvFile(text) {
  mkdirSync(SCRATCH_DIR, { recursive: true });
  const file = join(SCRATCH_DIR, `contract-${randomUUID()}.env`);
  writeFileSync(file, text);
  return file;
}

/**
 * Remove one environment file that writeEnvFile wrote; a missing file is fine.
 * @param {string} file the path writeEnvFile returned
 */
export function removeEnvFile(file) {
  rmSync(file, { force: true });
}

/**
 * Name the todos checkout.
 * @param {Record<string, string|undefined>} [env] the environment
 * @returns {string|null} the absolute directory, or null when `TODOS_SERVER_DIR` is unset or blank
 */
export function serverDir(env = process.env) {
  const named = env.TODOS_SERVER_DIR?.trim();
  return named ? resolve(named) : null;
}

/**
 * Locate the server jar that `./gradlew :server:installDist` installs.
 * @param {string} dir the todos checkout
 * @returns {string} the jar path
 */
function serverJar(dir) {
  return join(dir, 'output', 'server', 'install', 'todos', 'todos-server.jar');
}

/**
 * Find a server source that changed after the jar was built, so no run silently tests an older server.
 * @param {string} dir the todos checkout
 * @returns {string|null} such a file, relative to the checkout, or null when the jar is current or not built
 */
export function newerSource(dir) {
  const jar = statSync(serverJar(dir), { throwIfNoEntry: false });
  const sources = join('server', 'src', 'main');
  if (!jar || !existsSync(join(dir, sources))) {
    return null;
  }
  const changed = readdirSync(join(dir, sources), { recursive: true })
    .map((name) => join(sources, name))
    .find((path) => {
      const source = statSync(join(dir, path));
      return source.isFile() && source.mtimeMs > jar.mtimeMs;
    });
  return changed ?? null;
}

/**
 * Build the command that starts the built server jar on an in-memory database, as `devops.py server start --memory-db` does.
 * `devops.py` takes no port or environment file, so the helper runs the jar itself.
 * @param {{dir: string, port: number, envFile: string}} options the checkout, the port, and the environment file
 * @returns {{command: string, args: string[], cwd: string}} the command
 */
export function startCommand({ dir, port, envFile }) {
  return {
    command: 'java',
    args: [
      `-Denvironment-properties-file=${envFile}`,
      `-DPORT=${port}`,
      `-DBASE_URL=http://localhost:${port}`,
      '-jar', serverJar(dir),
      `--config-file=${join(dir, 'server', 'src', 'main', 'resources', 'todos.config')}`,
      '--mail.back-end-type=com.pellicciotta.support.mail.DummyBackEnd',
      '--db.jdbc-url=memory',
      'start',
    ],
    cwd: dir,
  };
}

/**
 * Build the command that stops the server process, with `processes kill` from support.python.
 * @param {number} pid the server process
 * @returns {{command: string, args: string[]}} the command
 */
export function stopCommand(pid) {
  return { command: 'processes', args: ['kill', String(pid), '--force', '--yes'] };
}

/**
 * Generate a throwaway VAPID key pair, so the server turns Web Push on: the public key is the uncompressed P-256 point,
 * the private key the 32-byte scalar, both base64url. The pair is random per run and signs nothing real.
 * @returns {{publicKey: string, privateKey: string}} the pair
 */
export function vapidKeys() {
  const { d, x, y } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ format: 'jwk' });
  const point = Buffer.concat([Buffer.from([4]), Buffer.from(x, 'base64url'), Buffer.from(y, 'base64url')]);
  return { publicKey: point.toString('base64url'), privateKey: d };
}

/**
 * Write the environment file of the server: Auth at the stand-in, a minimum client version, no per-IP throttle, and a throwaway VAPID pair.
 * @param {{port: number, authUrl: string}} options the port and the Auth stand-in address
 * @returns {string} the file text
 */
export function environmentText({ port, authUrl }) {
  const vapid = vapidKeys();
  return [
    'HOSTNAME=127.0.0.1',
    `PORT=${port}`,
    `BASE_URL=http://localhost:${port}`,
    'ENVIRONMENT=test',
    'TODOS_LOG_LEVEL=info',
    'TODOS_LOG_FORMAT_TEMPLATE=${time} [${name}] ${level}',
    'TODOS_LOG_FORMATTER_TYPE=com.pellicciotta.support.logging.spi.TextFormatter',
    'TODOS_FROM_MAIL_ADDRESS=noreply@example.com',
    'TODOS_FEEDBACK_MAIL_ADDRESS=feedback@example.com',
    `TODOS_AUTH_BASE_URL=${authUrl}`,
    `TODOS_AUTH_APP_NAME=${APP_NAME}`,
    `TODOS_AUTH_APP_SECRET=${APP_SECRET}`,
    `TODOS_SYNC_MIN_CLIENT_VERSIONS=todos.webapp=${MIN_CLIENT_VERSION}`,
    'TODOS_THROTTLE_REQUESTS_PER_SECOND=100000',
    `TODOS_PUSH_VAPID_PUBLIC_KEY=${vapid.publicKey}`,
    `TODOS_PUSH_VAPID_PRIVATE_KEY=${vapid.privateKey}`,
    '',
  ].join('\n');
}

/**
 * Find a free TCP port on this machine.
 * @returns {Promise<number>} the port
 */
export function freePort() {
  return new Promise((done, fail) => {
    const probe = createSocketServer();
    probe.once('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });
}

/**
 * Start the stand-in for Auth. It grants the code of each account, and answers like the Auth routes the server calls.
 * @param {{code: string, id: number, name: string, email: string, admin?: boolean}[]} accounts the accounts
 * @returns {Promise<{url: string, close: () => Promise<void>}>} the stand-in
 */
export async function startAuthStandIn(accounts) {
  const http = createHttpServer((request, response) => {
    const code = /^Bearer (.+)$/.exec(request.headers.authorization ?? '')?.[1];
    const account = accounts.find((candidate) => candidate.code === code);
    const { pathname, searchParams } = new URL(request.url, 'http://auth.test');
    const reply = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(body));
    };
    const trusted = request.headers['x-app-secret'] === APP_SECRET && searchParams.get('app-name') === APP_NAME;
    if (pathname === '/api/auth-token/validate' && account && trusted) {
      reply(200, { user: { id: account.id, name: account.name, email: account.email }, granted: true });
    }
    else if (pathname === '/api/users/me' && account) {
      reply(200, { id: account.id, name: account.name, email: account.email, realms: account.admin ? ['admin'] : [] });
    }
    else {
      reply(401, { message: 'no grant for this account' });
    }
  });
  await new Promise((done) => http.listen(0, '127.0.0.1', done));
  return {
    url: `http://127.0.0.1:${http.address().port}`,
    close: () => new Promise((done) => http.close(done)),
  };
}

/**
 * Run a command to its end.
 * @param {{command: string, args: string[], cwd: string}} spec the command
 * @returns {Promise<{code: number|null, output: string}>} the exit code and the combined output
 */
function run({ command, args, cwd }) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.once('error', fail);
    child.once('close', (code) => done({ code, output }));
  });
}

/**
 * Start a todos server on an in-memory database and a stand-in for Auth.
 * @param {{dir: string, accounts: object[]}} options the todos checkout and the accounts Auth grants
 * @returns {Promise<{url: string, stop: () => Promise<void>}>} the server address, and how to stop everything
 * @throws {Error} when the jar is older than its sources, or with the command output when the server does not start
 */
export async function startStack({ dir, accounts }) {
  const changed = newerSource(dir);
  if (changed) {
    throw new Error(`The server jar is older than ${changed}. Rebuild it in ${dir}: ./gradlew :server:installDist --rerun`);
  }
  const auth = await startAuthStandIn(accounts);
  const port = await freePort();
  const envFile = writeEnvFile(environmentText({ port, authUrl: auth.url }));
  const { command, args, cwd } = startCommand({ dir, port, envFile });
  const server = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  let output = '';
  let exited = null;
  server.stdout.on('data', (chunk) => (output += chunk));
  server.stderr.on('data', (chunk) => (output += chunk));
  server.once('error', (error) => (exited = error.message));
  server.once('exit', (code) => (exited = `exit ${code}`));
  const stop = async () => {
    try {
      if (exited === null && server.pid) {
        await run({ ...stopCommand(server.pid), cwd });
      }
    }
    finally {
      await auth.close();
      removeEnvFile(envFile);
    }
  };
  const url = `http://localhost:${port}`;
  for (let waited = 0; waited < START_TIMEOUT_MS && exited === null; waited += 250) {
    const healthy = await fetch(`${url}/api/status`).then((response) => response.ok, () => false);
    if (healthy) {
      return { url, stop };
    }
    await new Promise((done) => setTimeout(done, 250));
  }
  await stop();
  throw new Error(`The server did not start (${exited ?? 'no healthy status'}):\n${output}`);
}
