import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { BaseClient } from '../src/base.js';
import { CLIENT_VERSION } from '../src/version.js';

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL';
  detail?: string;
}

const results: TestResult[] = [];
const PACKAGE_VERSION = (
  JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }
).version;

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(`assertion failed: ${msg}`);
}

async function check(name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    results.push({ name, status: 'PASS' });
    console.log(`[PASS] ${name}`);
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    results.push({ name, status: 'FAIL', detail });
    console.error(`[FAIL] ${name}: ${detail}`);
  }
}

async function captureClientHeaders(
  send: (client: BaseClient) => Promise<unknown>,
  headers?: Record<string, string>,
): Promise<string> {
  const seen: (string | string[] | undefined)[] = [];
  const server: Server = createServer((req, res) => {
    seen.push(req.headers['x-tapline-client']);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end('{}');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await send(new BaseClient({ apiKey: 'test-key', baseUrl: `http://127.0.0.1:${port}`, headers }));
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  return JSON.stringify(seen);
}

await check('src/version.ts holds the package.json version', async () => {
  assert(CLIENT_VERSION === PACKAGE_VERSION, `version.ts says ${CLIENT_VERSION}, package.json says ${PACKAGE_VERSION}`);
});

await check('sends X-Tapline-Client: typescript/<package version> on GET and POST', async () => {
  const expected = `typescript/${PACKAGE_VERSION}`;
  assert(/^typescript\/\d+\.\d+\.\d+$/.test(expected), `${expected} is not typescript/MAJOR.MINOR.PATCH`);
  const seen = await captureClientHeaders(async (client) => {
    await client.get('/');
    await client.post('/', { a: 1 });
  });
  const twice = JSON.stringify([expected, expected]);
  assert(seen === twice, `expected ${twice}, got ${seen}`);
});

await check('a caller-supplied X-Tapline-Client replaces ours', async () => {
  const seen = await captureClientHeaders((client) => client.get('/'), { 'X-Tapline-Client': 'my-app/1.0.0' });
  assert(seen === '["my-app/1.0.0"]', `expected ["my-app/1.0.0"], got ${seen}`);
});

await check('a caller-supplied header replaces ours whatever its casing', async () => {
  const seen = await captureClientHeaders((client) => client.get('/'), { 'x-tapline-client': 'my-app/1.0.0' });
  assert(seen === '["my-app/1.0.0"]', `expected ["my-app/1.0.0"], got ${seen}`);
});

const failures = results.filter((r) => r.status === 'FAIL');
console.log(`\n${results.length - failures.length}/${results.length} client header tests passed`);
if (failures.length > 0) process.exit(1);
