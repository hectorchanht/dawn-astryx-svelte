// Consumers get dist/, not src/. A stale or partial build breaks them while
// every src-based test stays green.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const root = resolve(__dirname, '..');
const read = (f: string) => readFileSync(resolve(root, f), 'utf8');
const exportedNames = (src: string) =>
  [...src.matchAll(/export \{([^}]*)\}/g)]
    .flatMap((m) => m[1].split(','))
    .map((s) => s.trim().replace(/^default as /, ''))
    .filter(Boolean)
    .sort();

describe('published package', () => {
  it('every path in package.json exports exists', () => {
    const { exports } = JSON.parse(read('package.json')) as { exports: Record<string, string | Record<string, string>> };
    for (const target of Object.values(exports).flatMap((e) => (typeof e === 'string' ? [e] : Object.values(e))))
      expect(existsSync(resolve(root, target)), target).toBe(true);
  });

  it('dist/index.js exports the same names as src/index.ts, and each file it points to exists', () => {
    const dist = read('dist/index.js');
    const names = exportedNames(read('src/index.ts'));
    expect(names).toContain('Button');
    expect(exportedNames(dist)).toEqual(names);
    for (const [, file] of dist.matchAll(/from '(\.\/[^']+)'/g))
      expect(existsSync(resolve(root, 'dist', file)), file).toBe(true);
  });
});
