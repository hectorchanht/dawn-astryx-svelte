// Seams the 2026-12-22 coverage audit found without a failing-if-broken test
// (.planning/audits/coverage-2026-12-22.md).
// `it.fails` marks a known product bug: the body states the correct behaviour.
// Once the component is fixed the test goes red; change it to plain `it`.
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import * as pkg from '../src/index';

const { Badge, Button, Dialog, Field, Selector, Tabs, Theme, Tooltip } = pkg;
const el = (html: string) => createRawSnippet(() => ({ render: () => html }));
const children = el('<b>child</b>');

describe('class passthrough', () => {
  const props: Record<string, object> = {
    Theme: { children }, Button: { children }, IconButton: { label: 'x', children }, TextInput: { label: 'x' },
    TextArea: { label: 'x' }, Card: { children }, Dialog: { title: 'x' }, Tabs: { tabs: [{ value: 'a', label: 'A' }] },
    Switch: { label: 'x' }, CheckboxInput: { label: 'x' }, RadioList: { label: 'x', options: [] },
    Selector: { label: 'x', options: [] }, Badge: { label: 'x' }, Toast: { body: 'x' },
    Tooltip: { content: 'x', children }, Field: { label: 'x', children }, FormLayout: { children },
  };
  const names = Object.keys(pkg).filter((k) => /^[A-Z][a-z]/.test(k));
  it.each(names)('%s puts a consumer class on its root, beside its own', (name) => {
    expect(props[name], 'new component: add its props to this test').toBeDefined();
    const { container } = render((pkg as Record<string, unknown>)[name] as typeof Button, {
      props: { ...props[name], class: 'mine' },
    } as never);
    const rootEl = container.firstElementChild!;
    expect(rootEl.classList.contains('mine')).toBe(true);
    expect(rootEl.className).toMatch(/^ax-/);
  });
});

describe('Field label and message wiring', () => {
  it('shows optional / required markers and hides the label visually only', () => {
    for (const isGroupLabel of [false, true]) {
      const { container, unmount } = render(Field, {
        props: { label: 'City', isGroupLabel, isOptional: true, isRequired: true, isLabelHidden: true, isDisabled: true, children },
      });
      const label = container.querySelector('.ax-fieldwrap__label')!;
      expect(label.textContent).toContain('(optional)');
      expect(label.textContent).toContain('*');
      expect(label.classList.contains('ax-visually-hidden')).toBe(true);
      expect(label.classList.contains('ax-fieldwrap__label--disabled')).toBe(true);
      unmount();
    }
  });

  // KNOWN BUG: Svelte trims the leading space inside <span> (optional)</span>, so the name reads "City(optional)".
  // Same markup in TextArea, Selector, CheckboxInput and RadioList.
  it.fails('the optional marker is separated from the label text', () => {
    const { container } = render(Field, { props: { label: 'City', isOptional: true, children } });
    expect(container.querySelector('.ax-fieldwrap__label')!.textContent!.trim()).toBe('City (optional)');
  });

  it('explicit descriptionID / errorID beat the inputId convention', () => {
    const { getByText } = render(Field, {
      props: { label: 'City', inputId: 'c', description: 'Where', error: 'Bad', descriptionID: 'd1', errorID: 'e1', children },
    });
    expect([getByText('Where').id, getByText('Bad').id]).toEqual(['d1', 'e1']);
  });

  it('without an inputId two fields still get distinct message ids', () => {
    const ids = [1, 2].map(() => {
      const { container } = render(Field, { props: { label: 'City', description: 'Where', children } });
      return container.querySelector('.ax-fieldwrap__description')!.id;
    });
    expect(ids[0]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
  });
});

describe('Theme / Badge / Tooltip / Dialog props', () => {
  it('Theme: explicit theme and mode reach the attributes the token CSS selects on', () => {
    const { container } = render(Theme, { props: { theme: 'neutral', mode: 'light', children } });
    const root = container.firstElementChild!;
    expect([root.getAttribute('data-astryx-theme'), root.getAttribute('data-theme')]).toEqual(['neutral', 'light']);
    expect(root.textContent).toContain('child');
  });

  it('Badge: icon is decorative; children replace the label text', () => {
    const { container } = render(Badge, { props: { label: 'New', icon: el('<i>*</i>'), children } });
    expect(container.querySelector('.ax-badge__icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.ax-badge__label')!.textContent).toBe('child');
  });

  it('Tooltip: placement / alignment classes, and isDefaultOpen starts open', () => {
    const { getByRole } = render(Tooltip, {
      props: { content: 'Tip', placement: 'end', alignment: 'start', isDefaultOpen: true, children },
    });
    const { classList } = getByRole('tooltip');
    for (const c of ['--end', '--align-start', '--open']) expect(classList.contains(`ax-tooltip__surface${c}`), c).toBe(true);
  });

  it('Dialog: without showModal support it still opens', () => {
    const proto = HTMLDialogElement.prototype;
    const saved = Object.getOwnPropertyDescriptor(proto, 'showModal');
    delete (proto as Partial<HTMLDialogElement>).showModal;
    try {
      const { container } = render(Dialog, { props: { open: true, title: 'Hi' } });
      expect(container.querySelector('dialog')!.hasAttribute('open')).toBe(true);
    } finally {
      if (saved) Object.defineProperty(proto, 'showModal', saved);
    }
  });
});

describe('Button loading link', () => {
  it('does not navigate while loading, and navigates again after', async () => {
    const { container, rerender } = render(Button, { props: { href: '#go', isLoading: true, children } });
    const a = container.querySelector('a')!;
    expect(await fireEvent.click(a)).toBe(false);
    await rerender({ isLoading: false });
    expect(await fireEvent.click(a)).toBe(true);
  });
});

describe('Selector popup dismissal', () => {
  it('isDefaultOpen lists the options at once; Enter with nothing active selects nothing', async () => {
    const onchange = vi.fn();
    const { getAllByRole, getByRole } = render(Selector, { props: { label: 'L', options: ['a', 'b'], isDefaultOpen: true, onchange } });
    expect(getAllByRole('option')).toHaveLength(2);
    await fireEvent.keyDown(getByRole('combobox'), { key: 'Enter' });
    expect(onchange).not.toHaveBeenCalled();
  });

  // KNOWN BUG: Selector has no outside-press handler; only the trigger, Escape or a pick closes it.
  it.fails('a pointer press outside closes the popup', async () => {
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'L', options: ['a', 'b'] } });
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.pointerDown(document.body);
    await fireEvent.mouseDown(document.body);
    await fireEvent.click(document.body);
    expect(queryByRole('listbox')).toBeNull();
  });

  // KNOWN BUG: Selector ignores focus leaving, so Tab leaves the popup covering the page.
  it.fails('moving focus to another control closes the popup', async () => {
    const other = document.body.appendChild(document.createElement('button'));
    try {
      const { getByRole, queryByRole } = render(Selector, { props: { label: 'L', options: ['a', 'b'] } });
      const trigger = getByRole('combobox');
      trigger.focus();
      await fireEvent.click(trigger);
      await fireEvent.keyDown(trigger, { key: 'Tab' });
      other.focus();
      await fireEvent.focusOut(trigger, { relatedTarget: other });
      expect(queryByRole('listbox')).toBeNull();
    } finally {
      other.remove();
    }
  });
});

describe('option values that contain a space', () => {
  // An HTML id may not contain whitespace; aria-labelledby would read it as two ids.
  // KNOWN BUG: Selector builds ids from raw option values.
  it.fails('Selector: the active option id is a valid single id', async () => {
    const { getByRole } = render(Selector, { props: { label: 'City', options: ['New York'] } });
    await fireEvent.click(getByRole('combobox'));
    expect(getByRole('combobox').getAttribute('aria-activedescendant')).not.toMatch(/\s/);
  });

  // KNOWN BUG: Tabs builds ids from raw tab values, so the panel loses its name.
  it.fails('Tabs: the panel is labelled by its tab', () => {
    const { getByRole } = render(Tabs, {
      props: { tabs: [{ value: 'my songs', label: 'My songs' }], panel: el('<p>list</p>') as never },
    });
    const ids = getByRole('tabpanel').getAttribute('aria-labelledby')!.split(/\s+/);
    expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual(['My songs']);
  });
});
