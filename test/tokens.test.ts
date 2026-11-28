import { readFileSync, existsSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { execFileSync } from 'node:child_process';

// Token-wiring tests: the shipped theme CSS must carry the full Astryx
// semantic vocabulary, and the Dawn theme must retarget the scope and apply
// the Dawn overrides (accent mapping + No Pure White) — with dark and light
// values actually differing through light-dark().
let neutral = '';
let dawn = '';

beforeAll(() => {
  execFileSync('node', ['scripts/build-themes.mjs'], { stdio: 'pipe' });
  neutral = readFileSync('dist/themes/neutral.css', 'utf8');
  dawn = readFileSync('dist/themes/dawn.css', 'utf8');
});

const KEY_TOKENS = [
  '--color-accent',
  '--color-on-accent',
  '--color-text-primary',
  '--color-text-secondary',
  '--color-background-body',
  '--color-background-card',
  '--color-background-popover',
  '--color-border',
  '--color-error',
  '--color-overlay',
  '--radius-element',
  '--radius-container',
  '--shadow-low',
  '--text-body-size',
  '--font-family-body',
];

describe('token wiring', () => {
  it('build produces both theme files', () => {
    expect(existsSync('dist/themes/neutral.css')).toBe(true);
    expect(existsSync('dist/themes/dawn.css')).toBe(true);
  });

  it('neutral theme carries the Astryx semantic vocabulary under its scope', () => {
    expect(neutral).toContain('[data-astryx-theme="neutral"]');
    for (const token of KEY_TOKENS) {
      expect(neutral, token).toContain(`${token}:`);
    }
  });

  it('neutral theme uses light-dark() so one file serves both modes', () => {
    expect(neutral).toContain('--color-background-body: light-dark(');
    const m = neutral.match(/--color-background-body:\s*light-dark\(([^,]+),\s*([^)]+)\)/);
    expect(m).toBeTruthy();
    expect(m![1].trim()).not.toBe(m![2].trim());
  });

  it('dawn theme retargets the scope and leaves no neutral scope behind', () => {
    expect(dawn).toContain('[data-astryx-theme="dawn"]');
    expect(dawn).not.toContain('data-astryx-theme="neutral"');
    for (const token of KEY_TOKENS) {
      expect(dawn, token).toContain(`${token}:`);
    }
  });

  it('dawn theme maps the §8 Dawn teal accent into the accent tokens', () => {
    expect(dawn).toContain('--color-accent: light-dark(#0aa79b, #00c2b8)');
    expect(dawn).toContain('--color-text-accent: light-dark(#00756c, #2dd4bf)');
    expect(dawn).toContain('--color-on-accent: #04302a');
  });

  it('dawn theme kills pure-white light surfaces (No Pure White)', () => {
    expect(dawn).toContain('--color-background-card: light-dark(#fbf8f1, #1b1b1b)');
    expect(dawn).toContain('--color-background-surface: light-dark(#fbf8f1, #262626)');
    expect(dawn).toContain('--color-background-popover: light-dark(#fbf8f1, #1b1b1b)');
  });

  it('dawn theme adds CJK font fallbacks', () => {
    expect(dawn).toContain('"Noto Sans TC"');
  });
});
