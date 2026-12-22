// SvelteKit consumers render the shipped dist/ on the server first. Plain Node,
// no DOM: a top-level window/document access or a broken dist import throws here.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';

const root = resolve(__dirname, '..');
const script = `
  import { render } from 'svelte/server';
  import { createRawSnippet } from 'svelte';
  import * as pkg from './dist/index.js';
  const children = createRawSnippet(() => ({ render: () => '<b>child</b>' }));
  const props = {
    Theme: { children }, Button: { children }, IconButton: { label: 'Go', children },
    TextInput: { label: 'Text', value: 'v', description: 'd', error: 'e' },
    TextArea: { label: 'Area', value: '<v>', maxLength: 5 },
    Card: { children }, Dialog: { open: true, title: 'Hi', children },
    Tabs: { tabs: [{ value: 'a', label: 'A' }] },
    Switch: { label: 'On', checked: true }, CheckboxInput: { label: 'Ok', checked: true },
    RadioList: { label: 'Q', value: 'a', options: [{ value: 'a', label: 'A' }] },
    Selector: { label: 'L', options: ['a'], value: 'a', name: 'l', isDefaultOpen: true },
    Badge: { label: 'New' }, Toast: { body: 'Saved' },
    Tooltip: { content: 'Tip', children }, Field: { label: 'F', children }, FormLayout: { children },
  };
  const components = Object.keys(pkg).filter((k) => typeof pkg[k] === 'function' && /^[A-Z]/.test(k));
  const html = {};
  for (const name of components) html[name] = render(pkg[name], { props: props[name] }).body;
  console.log(JSON.stringify({ missingProps: components.filter((c) => !props[c]), html }));
`;

let out: { missingProps: string[]; html: Record<string, string> };
beforeAll(() => {
  out = JSON.parse(
    execFileSync('node', ['--import', './scripts/svelte-node-hooks.mjs', '--input-type=module', '-e', script], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NODE_OPTIONS: '' },
    }),
  );
}, 30_000);

describe('server-side render of dist/', () => {
  it('every exported component renders without a DOM', () => {
    expect(out.missingProps, 'new component: add its props to this test').toEqual([]);
    expect(Object.keys(out.html)).toHaveLength(17);
    for (const [name, html] of Object.entries(out.html)) expect(html, name).toMatch(/class="ax-/);
  });

  it('form state is in the first paint, before hydration', () => {
    const dom = (name: string) => {
      const el = document.createElement('div');
      el.innerHTML = out.html[name];
      return el;
    };
    expect(dom('TextInput').querySelector('input')!.value).toBe('v');
    expect(dom('TextArea').querySelector('textarea')!.value).toBe('<v>');
    for (const n of ['Switch', 'CheckboxInput', 'RadioList']) expect(dom(n).querySelector('input')!.checked, n).toBe(true);
    expect(dom('Selector').querySelector<HTMLInputElement>('input[type=hidden]')!.value).toBe('a');
    expect(dom('Theme').querySelector('[data-astryx-theme="dawn"][data-theme="dark"]')).not.toBeNull();
  });

  it('a dialog is not marked open on the server (showModal needs the client)', () => {
    expect(out.html.Dialog).not.toMatch(/<dialog[^>]*\sopen/);
  });
});
