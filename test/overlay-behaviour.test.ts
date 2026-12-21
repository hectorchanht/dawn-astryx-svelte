// Behaviour of the overlay components (Dialog, Tooltip) beyond the happy path:
// callback counts, parent-driven state, timers.
// `it.fails` marks a known product bug: the body states the correct behaviour.
// Once the component is fixed the test goes red; change it to plain `it`.
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRawSnippet, tick } from 'svelte';
import Dialog from '../src/Dialog.svelte';
import Tooltip from '../src/Tooltip.svelte';

const trigger = createRawSnippet(() => ({ render: () => `<button type="button">Hover me</button>` }));

describe('Dialog state sync', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  it('close button closes the native dialog and reports exactly once', async () => {
    const onOpenChange = vi.fn();
    const { container, getByRole } = render(Dialog, { props: { open: true, title: 'Hi', onOpenChange } });
    await fireEvent.click(getByRole('button', { name: 'Close dialog' }));
    await tick();
    expect(container.querySelector('dialog')!.hasAttribute('open')).toBe(false);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it('parent can open, close and reopen through the prop, without onOpenChange echoes', async () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(Dialog, { props: { open: false, title: 'Hi', onOpenChange } });
    const dlg = container.querySelector('dialog')!;
    expect(dlg.hasAttribute('open')).toBe(false);
    for (const open of [true, false, true]) {
      await rerender({ open });
      expect(dlg.hasAttribute('open')).toBe(open);
    }
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('clicks inside the box stay open: on content, and on the dialog element within its rect', async () => {
    const onOpenChange = vi.fn();
    const { container, getByText } = render(Dialog, { props: { open: true, title: 'Hi', onOpenChange } });
    const dlg = container.querySelector('dialog')!;
    dlg.getBoundingClientRect = () => new DOMRect(100, 100, 300, 200);
    await fireEvent.click(getByText('Hi'), { clientX: 0, clientY: 0 });
    await fireEvent.click(dlg, { clientX: 100, clientY: 300 });
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.click(dlg, { clientX: 99, clientY: 200 });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('footer renders only when given; without a title there is no header', () => {
    const footer = createRawSnippet(() => ({ render: () => '<button>Save</button>' }));
    const a = render(Dialog, { props: { open: true, footer } });
    expect(a.container.querySelector('.ax-dialog__footer')!.textContent).toContain('Save');
    expect(a.container.querySelector('.ax-dialog__header')).toBeNull();
    const b = render(Dialog, { props: { open: true, title: 'Hi' } });
    expect(b.container.querySelector('.ax-dialog__footer')).toBeNull();
  });
});

describe('Tooltip timers', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  function setup(props: Record<string, unknown> = {}) {
    const onOpenChange = vi.fn();
    const r = render(Tooltip, { props: { content: 'Hint', delay: 200, children: trigger, onOpenChange, ...props } });
    const root = r.container.querySelector('.ax-tooltip') as HTMLElement;
    const isOpen = () => r.container.querySelector('.ax-tooltip__surface--open') !== null;
    return { ...r, root, isOpen, onOpenChange };
  }

  it('leaving before the delay never opens', async () => {
    const { root, onOpenChange } = setup();
    await fireEvent.mouseEnter(root);
    await vi.advanceTimersByTimeAsync(199);
    await fireEvent.mouseLeave(root);
    await vi.advanceTimersByTimeAsync(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('keyboard focus opens and blur closes; the trigger is described by the surface', async () => {
    const { root, isOpen, getByRole, onOpenChange } = setup();
    expect(root.getAttribute('aria-describedby')).toBe(getByRole('tooltip', { hidden: true }).id);
    await fireEvent.focusIn(getByRole('button'));
    await vi.advanceTimersByTimeAsync(200);
    expect(isOpen()).toBe(true);
    await fireEvent.focusOut(getByRole('button'));
    await vi.advanceTimersByTimeAsync(0);
    expect(isOpen()).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('hideDelay keeps it open, and re-entering within it cancels the hide', async () => {
    const { root, isOpen, onOpenChange } = setup({ hideDelay: 300 });
    await fireEvent.mouseEnter(root);
    await vi.advanceTimersByTimeAsync(200);
    await fireEvent.mouseLeave(root);
    await vi.advanceTimersByTimeAsync(299);
    expect(isOpen()).toBe(true);
    await fireEvent.mouseEnter(root);
    await vi.advanceTimersByTimeAsync(1000);
    expect(isOpen()).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('Escape during the delay cancels the pending show', async () => {
    const { root, onOpenChange } = setup();
    await fireEvent.mouseEnter(root);
    await fireEvent.keyDown(root, { key: 'Escape' });
    await vi.advanceTimersByTimeAsync(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('isEnabled=false ignores hover and drops aria-describedby', async () => {
    const { root, onOpenChange } = setup({ isEnabled: false });
    await fireEvent.mouseEnter(root);
    await vi.advanceTimersByTimeAsync(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(root.hasAttribute('aria-describedby')).toBe(false);
  });

  // KNOWN BUG: Tooltip scheduleShow overwrites showTimer without clearing it; the first timer leaks and the tooltip sticks open.
  it.fails('hover + focus, then both leave before the delay: stays closed', async () => {
    const { root, isOpen } = setup();
    await fireEvent.mouseEnter(root);
    await fireEvent.focusIn(root);
    await fireEvent.mouseLeave(root);
    await fireEvent.focusOut(root);
    await vi.advanceTimersByTimeAsync(1000);
    expect(isOpen()).toBe(false);
  });

  // KNOWN BUG: Tooltip has no teardown for its timers.
  it.fails('unmounting during the delay fires no onOpenChange', async () => {
    const { root, unmount, onOpenChange } = setup();
    await fireEvent.mouseEnter(root);
    unmount();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
