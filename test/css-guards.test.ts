// jsdom does not evaluate media queries or :focus-visible, so these read the
// component CSS. They prove a rule exists, not how it looks in a browser.
// `it.fails` marks a known product bug: the body states the correct behaviour.
// Once the component is fixed the test goes red; change it to plain `it`.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const src = resolve(__dirname, '../src');
const css = (name: string) => readFileSync(resolve(src, `${name}.svelte`), 'utf8').split('<style>')[1] ?? '';
const moves = (s: string) => /animation:|transition:[^;]*(translate|transform)/.test(s);
const reduced = /@media \(prefers-reduced-motion: reduce\)/;

describe('prefers-reduced-motion', () => {
  // KNOWN BUG: these spin or slide with no reduced-motion rule.
  const broken = ['CheckboxInput', 'IconButton', 'Switch'];
  const moving = readdirSync(src).filter((f) => f.endsWith('.svelte')).map((f) => f.replace('.svelte', '')).filter((n) => moves(css(n)));

  it('finds the components that move', () => {
    expect(moving).toEqual(expect.arrayContaining(['Button', 'Dialog', ...broken]));
  });
  for (const name of moving) {
    (broken.includes(name) ? it.fails : it)(`${name} has a reduced-motion rule`, () => {
      expect(css(name)).toMatch(reduced);
    });
  }
});

describe('keyboard focus ring', () => {
  it.each([
    ['Button', '.ax-button'], ['IconButton', '.ax-icon-button'], ['CheckboxInput', '.ax-checkbox__input'],
    ['RadioList', '.ax-radio__input'], ['Switch', '.ax-switch__input'], ['Selector', '.ax-selector__trigger'],
    ['Tabs', '.ax-tabs__tab'], ['Dialog', '.ax-dialog__close'], ['Toast', '.ax-toast__close'],
  ])('%s draws an outline on %s:focus-visible', (name, selector) => {
    const at = css(name).indexOf(`${selector}:focus-visible`);
    expect(at).toBeGreaterThan(-1);
    expect(css(name).slice(at).match(/\{([^}]*)\}/)![1]).toMatch(/outline: *\d+px solid/);
  });
});
