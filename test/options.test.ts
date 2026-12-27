// Config surface (conv-458): each option is reachable, defaults stay what they
// were, the components read the exported defaults (no second literal), and the
// README documents every key. Each test fails if its seam breaks.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRawSnippet } from 'svelte';
import * as pkg from '../src/index';
import Dialog from '../src/Dialog.svelte';
import Toast from '../src/Toast.svelte';
import Tooltip from '../src/Tooltip.svelte';
import Selector from '../src/Selector.svelte';
import Theme from '../src/Theme.svelte';

const DEFAULTS = {
  DEFAULT_THEME_OPTIONS: pkg.DEFAULT_THEME_OPTIONS,
  DEFAULT_DIALOG_OPTIONS: pkg.DEFAULT_DIALOG_OPTIONS,
  DEFAULT_TOAST_OPTIONS: pkg.DEFAULT_TOAST_OPTIONS,
  DEFAULT_TOOLTIP_OPTIONS: pkg.DEFAULT_TOOLTIP_OPTIONS,
  DEFAULT_LAYER_OPTIONS: pkg.DEFAULT_LAYER_OPTIONS,
};

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

const body = () => createRawSnippet(() => ({ render: () => '<span>trigger</span>' }));

describe('exported defaults', () => {
  it('are frozen and keep the pre-0.3 values (backwards compatible)', () => {
    for (const [name, obj] of Object.entries(DEFAULTS)) expect(Object.isFrozen(obj), name).toBe(true);
    expect(pkg.DEFAULT_THEME_OPTIONS).toEqual({ theme: 'dawn', mode: 'dark' });
    expect(pkg.DEFAULT_DIALOG_OPTIONS).toEqual({ closeOnBackdrop: true, width: 'min(32rem, calc(100vw - 2rem))' });
    expect(pkg.DEFAULT_TOAST_OPTIONS).toEqual({ type: 'info', autoHideDuration: 5000 });
    expect(pkg.DEFAULT_TOOLTIP_OPTIONS).toEqual({
      placement: 'above', alignment: 'center', delay: 200, hideDelay: 0, maxWidth: '16rem',
    });
    expect(pkg.DEFAULT_LAYER_OPTIONS).toEqual({ dropdown: 20, tooltip: 30 });
  });

  it.each(['README.md', 'README.en.md'])('%s ## Options names every key of every DEFAULT_*_OPTIONS in backticks', (file) => {
    const readme = readFileSync(resolve(__dirname, '..', file), 'utf8');
    expect(readme).toMatch(/^## Options\b/m);
    for (const [name, obj] of Object.entries(DEFAULTS)) {
      expect(readme, name).toContain('`' + name + '`');
      for (const key of Object.keys(obj)) expect(readme, `${name}.${key}`).toContain('`' + key + '`');
    }
    for (const v of ['--ax-dialog-width', '--ax-tooltip-max-width', '--ax-z-dropdown', '--ax-z-tooltip'])
      expect(readme).toContain('`' + v + '`');
  });

  it('component sources carry no second copy of a default literal', () => {
    const src = (f: string) => readFileSync(resolve(__dirname, '../src', f), 'utf8');
    expect(src('Toast.svelte')).not.toMatch(/\b5000\b/);
    expect(src('Dialog.svelte')).not.toContain('32rem');
    expect(src('Tooltip.svelte')).not.toMatch(/16rem|z-index:\s*\d/);
    expect(src('Selector.svelte')).not.toMatch(/z-index:\s*\d/);
  });
});

describe('Dialog closeOnBackdrop / width', () => {
  const backdropClick = (dlg: HTMLDialogElement) => fireEvent.click(dlg, { clientX: 500, clientY: 500 });

  it('default: a backdrop click closes', async () => {
    const onOpenChange = vi.fn();
    const { container } = render(Dialog, { props: { open: true, title: 'Hi', onOpenChange } });
    await backdropClick(container.querySelector('dialog')!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closeOnBackdrop=false: a backdrop click does nothing, the close button still closes', async () => {
    const onOpenChange = vi.fn();
    const { container, getByRole } = render(Dialog, {
      props: { open: true, title: 'Hi', closeOnBackdrop: false, onOpenChange },
    });
    await backdropClick(container.querySelector('dialog')!);
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.click(getByRole('button', { name: 'Close dialog' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('width: CSS input with the exported default, or the explicit prop', () => {
    const a = render(Dialog, { props: { open: false } }).container.querySelector('dialog')!;
    expect(a.style.getPropertyValue('--_ax-dialog-width')).toBe(
      `var(--ax-dialog-width, ${pkg.DEFAULT_DIALOG_OPTIONS.width})`,
    );
    const b = render(Dialog, { props: { open: false, width: '40rem' } }).container.querySelector('dialog')!;
    expect(b.style.getPropertyValue('--_ax-dialog-width')).toBe('40rem');
  });
});

describe('Toast default duration', () => {
  it('auto-hides after DEFAULT_TOAST_OPTIONS.autoHideDuration when none is given', async () => {
    vi.useFakeTimers();
    try {
      const onDismiss = vi.fn();
      render(Toast, { props: { body: 'Hi', onDismiss } });
      await vi.advanceTimersByTimeAsync(pkg.DEFAULT_TOAST_OPTIONS.autoHideDuration - 1);
      expect(onDismiss).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(onDismiss).toHaveBeenCalledWith('auto');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Tooltip maxWidth / z-index inputs', () => {
  it('default reads the exported defaults through the CSS inputs', () => {
    const { container } = render(Tooltip, { props: { content: 'Tip', children: body() } });
    const root = container.querySelector('.ax-tooltip') as HTMLElement;
    expect(root.style.getPropertyValue('--_ax-tooltip-max-width')).toBe('var(--ax-tooltip-max-width, 16rem)');
    expect(root.style.getPropertyValue('--_ax-z-tooltip')).toBe('var(--ax-z-tooltip, 30)');
  });
  it('maxWidth prop wins over the CSS input', () => {
    const { container } = render(Tooltip, { props: { content: 'Tip', maxWidth: '24rem', children: body() } });
    const root = container.querySelector('.ax-tooltip') as HTMLElement;
    expect(root.style.getPropertyValue('--_ax-tooltip-max-width')).toBe('24rem');
  });
});

describe('Selector z-index input', () => {
  it('reads --ax-z-dropdown with the exported default', () => {
    const { container } = render(Selector, { props: { label: 'Pick', options: ['a', 'b'] } });
    const root = container.querySelector('.ax-selector') as HTMLElement;
    expect(root.style.getPropertyValue('--_ax-z-dropdown')).toBe('var(--ax-z-dropdown, 20)');
  });
});

describe('Theme mode', () => {
  it('default stays dark', () => {
    const { container } = render(Theme, { props: {} });
    expect(container.querySelector('.ax-theme')!.getAttribute('data-theme')).toBe('dark');
  });
  it("mode='auto' leaves data-theme off so the OS preference decides", () => {
    const { container } = render(Theme, { props: { mode: 'auto' } });
    const el = container.querySelector('.ax-theme')!;
    expect(el.hasAttribute('data-theme')).toBe(false);
    expect(el.getAttribute('data-astryx-theme')).toBe('dawn');
  });
});
