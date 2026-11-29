import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import IconButton from '../src/IconButton.svelte';

const icon = createRawSnippet(() => ({ render: () => `<span>×</span>` }));

describe('IconButton', () => {
  it('renders a button with the label as aria-label (not visible text)', () => {
    const { getByRole } = render(IconButton, { props: { label: 'Delete song', children: icon } });
    const btn = getByRole('button', { name: 'Delete song' });
    expect(btn.textContent).not.toContain('Delete song');
    expect(btn.className).toContain('ax-icon-button--secondary');
    expect(btn.className).toContain('ax-icon-button--md');
  });
  it('applies variant/size/elevation classes and tooltip as title', () => {
    const { getByRole } = render(IconButton, {
      props: { label: 'Add', variant: 'primary', size: 'lg', elevation: 'low', tooltip: 'Add item', children: icon },
    });
    const btn = getByRole('button');
    expect(btn.className).toContain('ax-icon-button--primary');
    expect(btn.className).toContain('ax-icon-button--lg');
    expect(btn.className).toContain('ax-icon-button--elev-low');
    expect(btn.getAttribute('title')).toBe('Add item');
  });
  it('fires onclick; isLoading blocks it and stays focusable', async () => {
    const onclick = vi.fn();
    const { getByRole, rerender } = render(IconButton, { props: { label: 'Go', onclick, children: icon } });
    await fireEvent.click(getByRole('button'));
    expect(onclick).toHaveBeenCalledTimes(1);
    await rerender({ label: 'Go', onclick, children: icon, isLoading: true });
    const btn = getByRole('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-busy')).toBe('true');
    await fireEvent.click(btn);
    expect(onclick).toHaveBeenCalledTimes(1);
  });
  it('isDisabled sets native disabled', () => {
    const { getByRole } = render(IconButton, { props: { label: 'No', isDisabled: true, children: icon } });
    expect((getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});
