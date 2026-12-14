import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRawSnippet } from 'svelte';
import Toast from '../src/Toast.svelte';
import Tabs from '../src/Tabs.svelte';
import { DEFAULT_TOAST_OPTIONS } from '../src/options';

// Coverage burn 2026-12-14: Toast timer lifecycle + Tabs fallback paths.

afterEach(() => vi.useRealTimers());

describe('Toast lifecycle', () => {
  it('uses DEFAULT_TOAST_OPTIONS.autoHideDuration when none is given', async () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(Toast, { props: { body: 'Hi', onDismiss } });
    await vi.advanceTimersByTimeAsync(DEFAULT_TOAST_OPTIONS.autoHideDuration - 1);
    expect(onDismiss).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onDismiss).toHaveBeenCalledWith('auto');
  });

  it('manual dismiss cancels the pending auto-hide (callbacks fire exactly once)', async () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const onHide = vi.fn();
    const { getByRole } = render(Toast, { props: { body: 'Hi', autoHideDuration: 1000, onDismiss, onHide } });
    await fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    await vi.advanceTimersByTimeAsync(5000);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledWith('manual');
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it('isAutoHide=true makes an error toast auto-hide', async () => {
    vi.useFakeTimers();
    const onHide = vi.fn();
    const { queryByRole } = render(Toast, { props: { body: 'Boom', type: 'error', isAutoHide: true, autoHideDuration: 500, onHide } });
    await vi.advanceTimersByTimeAsync(500);
    expect(onHide).toHaveBeenCalledWith('auto');
    expect(queryByRole('alert')).toBeNull();
  });

  it('open=false renders nothing and never fires callbacks', async () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const { container } = render(Toast, { props: { body: 'Hi', open: false, autoHideDuration: 100, onDismiss } });
    await vi.advanceTimersByTimeAsync(1000);
    expect(container.querySelector('.ax-toast')).toBeNull();
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('children snippet wins over body; endContent renders', () => {
    const { getByRole } = render(Toast, {
      props: {
        body: 'plain body',
        isAutoHide: false,
        children: createRawSnippet(() => ({ render: () => '<b>rich body</b>' })),
        endContent: createRawSnippet(() => ({ render: () => '<a href="#undo">Undo</a>' })),
      },
    });
    const toast = getByRole('status');
    expect(toast.textContent).toContain('rich body');
    expect(toast.textContent).not.toContain('plain body');
    expect(getByRole('link', { name: 'Undo' })).toBeTruthy();
  });
});

describe('Tabs fallbacks', () => {
  const tabs = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ];
  it('an unknown value falls back to the first tab as active', () => {
    const { getByRole } = render(Tabs, { props: { tabs, value: 'zzz' } });
    expect(getByRole('tab', { name: 'A' }).getAttribute('aria-selected')).toBe('true');
    expect((getByRole('tab', { name: 'A' }) as HTMLElement).tabIndex).toBe(0);
  });

  it('clicking the already-active tab does not re-fire onChange', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, { props: { tabs, value: 'a', onChange } });
    await fireEvent.click(getByRole('tab', { name: 'A' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('all tabs disabled: arrow keys are a no-op', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, {
      props: { tabs: tabs.map((t) => ({ ...t, disabled: true })), value: 'a', onChange },
    });
    await fireEvent.keyDown(getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).not.toHaveBeenCalled();
  });
});
