// Popups are placed by Floating UI (src/float.ts): next to the trigger, inside
// the view, on the other side when there is no room. jsdom has no layout, so the
// boxes are stubbed here and the real engine runs on them.
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Selector from '../src/Selector.svelte';
import Tooltip from '../src/Tooltip.svelte';

const VIEW = { width: 320, height: 568 };
const EDGE = 8;
type Box = { x: number; y: number; width: number; height: number };
let trigger: Box;
let popup: { width: number; height: number };

const isPopup = (el: Element) => el.matches('.ax-selector__popup, .ax-tooltip__surface');
const isTrigger = (el: Element) => el.matches('.ax-selector__trigger, .ax-tooltip');
function box(el: Element): Box {
  if (isPopup(el)) {
    const s = (el as HTMLElement).style;
    return { x: parseFloat(s.left) || 0, y: parseFloat(s.top) || 0, ...popup };
  }
  if (isTrigger(el)) return trigger;
  if (el === document.documentElement || el === document.body) return { x: 0, y: 0, ...VIEW };
  return { x: 0, y: 0, width: 0, height: 0 };
}

beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const b = box(this);
    return new DOMRect(b.x, b.y, b.width, b.height);
  });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return box(this).width; });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return box(this).height; });
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) { return box(this).width; });
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) { return box(this).height; });
});
afterEach(() => { vi.restoreAllMocks(); });

const children = createRawSnippet(() => ({ render: () => '<button type="button">Go</button>' }));
async function placed(el: HTMLElement) {
  await vi.waitFor(() => expect(el.style.left).not.toBe(''));
  const b = box(el);
  return { ...b, right: b.x + b.width, bottom: b.y + b.height };
}
async function tooltip(props: Record<string, unknown> = {}) {
  const r = render(Tooltip, { props: { content: 'Hint', isDefaultOpen: true, children, ...props } });
  return placed(r.getByRole('tooltip', { hidden: true }));
}
async function selector() {
  const r = render(Selector, { props: { label: 'Language', options: ['en', 'zh', 'ja'] } });
  await fireEvent.click(r.getByRole('combobox'));
  return { ...r, at: await placed(r.container.querySelector('.ax-selector__popup')!) };
}

describe('Tooltip position', () => {
  beforeEach(() => {
    trigger = { x: 140, y: 280, width: 40, height: 40 };
    popup = { width: 80, height: 30 };
  });

  it.each([
    ['above', 'center', { x: 120, y: 244 }],
    ['above', 'start', { x: 140, y: 244 }],
    ['above', 'end', { x: 100, y: 244 }],
    ['below', 'center', { x: 120, y: 326 }],
    ['start', 'center', { x: 54, y: 285 }],
    ['end', 'center', { x: 186, y: 285 }],
  ])('%s / %s sits next to the trigger when there is room', async (placement, alignment, want) => {
    expect(await tooltip({ placement, alignment })).toMatchObject(want);
  });

  it('start and end follow the reading direction', async () => {
    // jsdom does not map dir="rtl" to the CSS direction, so set the CSS.
    const css = document.head.appendChild(document.createElement('style'));
    css.textContent = '.rtl { direction: rtl; }';
    try {
      expect((await tooltip({ placement: 'start', class: 'rtl' })).x).toBe(186);
    } finally { css.remove(); }
  });

  it.each([['left', 4], ['right', 276]])('a trigger at the %s edge keeps a wide tip inside the view', async (_side, x) => {
    trigger = { ...trigger, x };
    popup = { width: 256, height: 48 };
    const at = await tooltip();
    expect(at.x).toBeGreaterThanOrEqual(EDGE);
    expect(at.right).toBeLessThanOrEqual(VIEW.width - EDGE);
    expect(at.bottom).toBe(trigger.y - 6);
  });

  it('no room above opens below; no room below opens above', async () => {
    trigger = { ...trigger, y: 4 };
    expect((await tooltip({ placement: 'above' })).y).toBe(50);
    cleanup();
    trigger = { ...trigger, y: 524 };
    expect((await tooltip({ placement: 'below' })).bottom).toBe(518);
  });

  it('a side tip too wide for either side goes above or below', async () => {
    popup = { width: 256, height: 48 };
    const at = await tooltip({ placement: 'end' });
    expect(at.x).toBeGreaterThanOrEqual(EDGE);
    expect(at.right).toBeLessThanOrEqual(VIEW.width - EDGE);
    expect(at.bottom <= trigger.y || at.y >= trigger.y + trigger.height).toBe(true);
  });
});

describe('Selector list position', () => {
  beforeEach(() => {
    trigger = { x: 16, y: 100, width: 288, height: 44 };
    popup = { width: 288, height: 200 };
  });

  it('opens under the trigger, on its left edge', async () => {
    expect((await selector()).at).toMatchObject({ x: 16, y: 148 });
  });

  it('opens above when there is no room below', async () => {
    trigger = { ...trigger, y: 500 };
    expect((await selector()).at.bottom).toBe(496);
  });

  it('stays on a trigger that touches the edge of the view', async () => {
    trigger = { ...trigger, x: 0, width: 320 };
    popup = { width: 320, height: 200 };
    expect((await selector()).at.x).toBe(0);
  });

  it('follows the trigger on resize while open, and stops once closed', async () => {
    const { container, getByRole } = await selector();
    const list = container.querySelector('.ax-selector__popup') as HTMLElement;
    trigger = { ...trigger, y: 180 };
    window.dispatchEvent(new Event('resize'));
    await vi.waitFor(() => expect(list.style.top).toBe('228px'));
    await fireEvent.keyDown(getByRole('combobox'), { key: 'Escape' });
    trigger = { ...trigger, y: 60 };
    window.dispatchEvent(new Event('resize'));
    await new Promise((r) => setTimeout(r, 20));
    expect(list.style.top).toBe('228px');
  });
});
