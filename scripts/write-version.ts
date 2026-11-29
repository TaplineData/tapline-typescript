import { readFileSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };
writeFileSync(new URL('../src/version.ts', import.meta.url), `export const CLIENT_VERSION = '${manifest.version}';\n`);
