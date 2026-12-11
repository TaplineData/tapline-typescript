import { isDeepStrictEqual } from 'node:util';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TaplineClient } from '../src/index.js';

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'fixtures');
const LIST_ITEMS_MUTATED = 3;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };
type Endpoint = (...args: unknown[]) => Promise<unknown>;

interface CapturedRequest {
  params?: Record<string, unknown> | null;
  body?: unknown;
}

const UNDECLARED_KEYS = JSON.parse(
  '{"zz_undeclared": {"nested": [1, "x", null]}, "constructor": "a prototype member", "toString": 1, "__proto__": {"polluted": true}}',
) as JsonObject;

function listObjects(value: Json): JsonObject[] {
  if (Array.isArray(value)) return value.slice(0, LIST_ITEMS_MUTATED).flatMap(listObjects);
  if (value === null || typeof value !== 'object') return [];
  return [value, ...Object.values(value).flatMap(listObjects)];
}

function rewriteEntries(payload: Json, rewrite: (item: Json) => Json): void {
  for (const object of listObjects(payload)) {
    for (const [key, item] of Object.entries(object)) object[key] = rewrite(item);
  }
}

const MUTATIONS: Record<string, (payload: Json) => void> = {
  undeclared_keys: (payload) => {
    for (const object of listObjects(payload)) {
      for (const [key, item] of Object.entries(UNDECLARED_KEYS)) {
        Object.defineProperty(object, key, { value: item, enumerable: true, writable: true, configurable: true });
      }
    }
  },
  unknown_strings: (payload) => rewriteEntries(payload, (item) => (typeof item === 'string' ? `${item}_UNKNOWN` : item)),
  missing_keys: (payload) => {
    for (const object of listObjects(payload)) for (const key of Object.keys(object).slice(0, 2)) delete object[key];
  },
  null_containers: (payload) => rewriteEntries(payload, (item) => (item !== null && typeof item === 'object' ? null : item)),
  swapped_types: (payload) =>
    rewriteEntries(payload, (item) => {
      if (typeof item === 'number') return String(item);
      if (typeof item === 'string') return 123;
      if (Array.isArray(item)) return { items: item };
      if (item !== null && typeof item === 'object') return [item];
      return item;
    }),
};

function camelCase(name: string): string {
  return name.replace(/_([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());
}

function findEndpoint(client: TaplineClient, service: string, operation: string): Endpoint {
  const resource = (client as unknown as Record<string, Record<string, Endpoint> | undefined>)[camelCase(service)];
  const endpoint = resource?.[camelCase(operation)];
  if (!endpoint) throw new Error(`the client has no ${camelCase(service)}.${camelCase(operation)}`);
  return endpoint.bind(resource);
}

function buildArguments(endpoint: Endpoint, request: CapturedRequest): unknown[] {
  const params = request.params ?? {};
  if (endpoint.length === 2) return [params, request.body];
  return [request.body ?? params];
}

function startServer(): Promise<{ baseUrl: string; serve: (body: string) => void; stop: () => Promise<void> }> {
  let current = 'null';
  return new Promise((resolve) => {
    const server: Server = createServer((_req, res) => {
      res.statusCode = 200;
      res.setHeader('content-type', 'application/json');
      res.end(current);
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as AddressInfo).port;
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        serve: (body) => {
          current = body;
        },
        stop: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

function listDefaultCaptures(): { service: string; operation: string }[] {
  return readdirSync(FIXTURES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) =>
      readdirSync(join(FIXTURES, entry.name))
        .filter((file) => file.endsWith('.default.request.json'))
        .map((file) => ({ service: entry.name, operation: file.slice(0, -'.default.request.json'.length) })),
    )
    .sort((a, b) => `${a.service}/${a.operation}`.localeCompare(`${b.service}/${b.operation}`));
}

const failures: string[] = [];
let checks = 0;
const fake = await startServer();
const client = new TaplineClient({ apiKey: 'k', baseUrl: fake.baseUrl, retry: { maxRetries: 0 } });
try {
  for (const { service, operation } of listDefaultCaptures()) {
    const label = `${service}/${operation}.default`;
    try {
      const endpoint = findEndpoint(client, service, operation);
      const request = JSON.parse(readFileSync(join(FIXTURES, service, `${operation}.default.request.json`), 'utf8')) as CapturedRequest;
      const args = buildArguments(endpoint, request);
      fake.serve(readFileSync(join(FIXTURES, service, `${operation}.default.json`), 'utf8'));
      const captured = (await endpoint(...args)) as Json;
      for (const [mutation, mutate] of Object.entries(MUTATIONS)) {
        checks += 1;
        const drifted = structuredClone(captured);
        mutate(drifted);
        fake.serve(JSON.stringify(drifted));
        const received = await endpoint(...args);
        if (!isDeepStrictEqual(received, drifted)) failures.push(`${label} drifted by ${mutation}: the response differs from the body sent`);
      }
    } catch (e) {
      failures.push(`${label}: ${e instanceof Error ? `${e.name}: ${e.message}` : String(e)}`);
    }
  }
} finally {
  await fake.stop();
}

for (const failure of failures) console.error(`[FAIL] ${failure}`);
console.log(`\n${checks - failures.length}/${checks} drifted responses arrived unchanged`);
if (failures.length > 0 || checks === 0) process.exit(1);
