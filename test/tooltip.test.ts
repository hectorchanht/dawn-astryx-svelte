import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import Tooltip from '../src/Tooltip.svelte';

const trigger = createRawSnippet(() => ({ render: () => `<button type="button">Hover me</button>` }));

describe('Tooltip', () => {
  it('renders role=tooltip content, hidden until triggered', () => {
    const { getByRole } = render(Tooltip, { props: { content: 'Helpful text', children: trigger } });
    const tip = getByRole('tooltip', { hidden: true });
    expect(tip.textContent).toBe('Helpful text');
    expect(tip.className).not.toContain('ax-tooltip__surface--open');
    expect(tip.className).toContain('ax-tooltip__surface--above');
  });
  it('shows after the delay on hover and fires onOpenChange', async () => {
    vi.useFakeTimers();
    try {
      const onOpenChange = vi.fn();
      const { getByRole, container } = render(Tooltip, { props: { content: 'Hint', delay: 200, children: trigger, onOpenChange } });
      await fireEvent.mouseEnter(container.querySelector('.ax-tooltip')!);
      await vi.advanceTimersByTimeAsync(200);
      expect(getByRole('tooltip', { hidden: true }).className).toContain('ax-tooltip__surface--open');
      expect(onOpenChange).toHaveBeenCalledWith(true);
    } finally { vi.useRealTimers(); }
  });
  it('Escape hides an open tooltip', async () => {
    const { getByRole, container } = render(Tooltip, { props: { content: 'Hint', isDefaultOpen: true, children: trigger } });
    expect(getByRole('tooltip', { hidden: true }).className).toContain('ax-tooltip__surface--open');
    await fireEvent.keyDown(container.querySelector('.ax-tooltip')!, { key: 'Escape' });
    expect(getByRole('tooltip', { hidden: true }).className).not.toContain('ax-tooltip__surface--open');
  });
  it('isEnabled=false renders no tooltip surface', () => {
    const { queryByRole } = render(Tooltip, { props: { content: 'Hint', isEnabled: false, children: trigger } });
    expect(queryByRole('tooltip', { hidden: true })).toBeNull();
  });
});
