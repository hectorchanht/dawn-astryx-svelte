// dist/ is committed and published. package-surface.test.ts checks its names;
// this checks its contents, so a src/ fix that never got `npm run build` is red.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const root = resolve(__dirname, '..');

describe('committed dist/', () => {
  it('matches a fresh build of src/ (fix: npm run build)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'astryx-dist-'));
    try {
      execFileSync(resolve(root, 'node_modules/.bin/svelte-package'), ['-i', 'src', '-o', tmp], { cwd: root, stdio: 'pipe' });
      const files = readdirSync(tmp).sort();
      expect(readdirSync(join(root, 'dist')).filter((f) => f !== 'themes').sort()).toEqual(files);
      const stale = files.filter((f) => readFileSync(join(tmp, f), 'utf8') !== readFileSync(join(root, 'dist', f), 'utf8'));
      expect(stale).toEqual([]);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 60_000);

  // tokens.test.ts rebuilds dist/themes in place, so the file on disk is always
  // fresh by then. Read the git index instead: that is what ships.
  it.each(['neutral', 'dawn'])('staged themes/%s.css is the installed theme package output', (name) => {
    const staged = execFileSync('git', ['show', `:dist/themes/${name}.css`], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
    const source = readFileSync(resolve(root, `node_modules/@dawn-studio/astryx-theme/dist/${name}.css`), 'utf8');
    expect(staged.endsWith(source), 'fix: npm run build && git add dist/themes').toBe(true);
  });
});
