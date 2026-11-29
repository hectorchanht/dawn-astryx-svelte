import { render } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import Badge from '../src/Badge.svelte';

describe('Badge', () => {
  it('renders the label with neutral default and title for truncation recovery', () => {
    const { container } = render(Badge, { props: { label: 'Active' } });
    const el = container.querySelector('.ax-badge')!;
    expect(el.className).toContain('ax-badge--neutral');
    expect(el.getAttribute('title')).toBe('Active');
    expect(el.textContent).toContain('Active');
  });
  it('applies semantic and colour variant classes', () => {
    const { container, rerender } = render(Badge, { props: { label: 'Failed', variant: 'error' } });
    expect(container.querySelector('.ax-badge')!.className).toContain('ax-badge--error');
    return rerender({ label: 'Music', variant: 'teal' }).then(() => {
      expect(container.querySelector('.ax-badge')!.className).toContain('ax-badge--teal');
    });
  });
});
