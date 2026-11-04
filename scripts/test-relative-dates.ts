import type { TaplineClient } from '../src/index.js';
import { resolveDerived } from './smoke-bing.js';

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL';
  detail?: string;
}

const results: TestResult[] = [];
const NO_CLIENT = {} as TaplineClient;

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

async function resolveAt(instant: string): Promise<Record<string, unknown>> {
  const realNow = Date.now;
  Date.now = () => Date.parse(instant);
  try {
    const input = await resolveDerived(NO_CLIENT, {
      params: { origin: 'JFK', departure_date: '2025-01-01' },
      relative: { departure_date: 45, return_date: 52 },
    });
    return input.params ?? {};
  } finally {
    Date.now = realNow;
  }
}

await check('a relative date is counted from the UTC day the smoke runs, as the Python live tests count it', async () => {
  for (const instant of ['2026-11-04T00:30:00Z', '2026-11-04T23:30:00Z']) {
    const params = await resolveAt(instant);
    assert(params.departure_date === '2026-12-19', `departure at ${instant}: ${String(params.departure_date)}`);
    assert(params.return_date === '2026-12-26', `return at ${instant}: ${String(params.return_date)}`);
    assert(params.origin === 'JFK', 'other params kept');
  }
});

const failures = results.filter((r) => r.status === 'FAIL');
console.log(`\n${results.length - failures.length}/${results.length} relative-date tests passed`);
if (failures.length > 0) process.exit(1);
