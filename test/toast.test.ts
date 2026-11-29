import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import Toast from '../src/Toast.svelte';

describe('Toast', () => {
  it('info toast renders with role=status and the body', () => {
    const { getByRole } = render(Toast, { props: { body: 'Changes saved', isAutoHide: false } });
    expect(getByRole('status').textContent).toContain('Changes saved');
  });
  it('error toast uses role=alert', () => {
    const { getByRole } = render(Toast, { props: { body: 'Failed', type: 'error' } });
    expect(getByRole('alert').textContent).toContain('Failed');
  });
  it('dismiss button fires onDismiss/onHide with manual and removes the toast', async () => {
    const onDismiss = vi.fn(); const onHide = vi.fn();
    const { getByRole, queryByRole } = render(Toast, { props: { body: 'Hi', isAutoHide: false, onDismiss, onHide } });
    await fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledWith('manual');
    expect(onHide).toHaveBeenCalledWith('manual');
    expect(queryByRole('status')).toBeNull();
  });
  it('auto-hides info toasts after autoHideDuration with reason auto', async () => {
    vi.useFakeTimers();
    try {
      const onDismiss = vi.fn();
      render(Toast, { props: { body: 'Hi', autoHideDuration: 1000, onDismiss } });
      await vi.advanceTimersByTimeAsync(1000);
      expect(onDismiss).toHaveBeenCalledWith('auto');
    } finally { vi.useRealTimers(); }
  });
  it('error toasts do NOT auto-hide by default', async () => {
    vi.useFakeTimers();
    try {
      const onDismiss = vi.fn();
      render(Toast, { props: { body: 'Boom', type: 'error', autoHideDuration: 1000, onDismiss } });
      await vi.advanceTimersByTimeAsync(5000);
      expect(onDismiss).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });
});
