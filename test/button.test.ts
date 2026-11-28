import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import Button from '../src/Button.svelte';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

describe('Button', () => {
  it('renders children as the label with Astryx default variant (secondary)', () => {
    const { getByRole } = render(Button, { props: { children: label('Save changes') } });
    const btn = getByRole('button', { name: 'Save changes' });
    expect(btn.className).toContain('ax-button--secondary');
    expect(btn.className).toContain('ax-button--md');
    expect((btn as HTMLButtonElement).type).toBe('button');
  });

  it('applies variant and size classes', () => {
    const { getByRole } = render(Button, {
      props: { variant: 'primary', size: 'lg', children: label('Go') },
    });
    const btn = getByRole('button');
    expect(btn.className).toContain('ax-button--primary');
    expect(btn.className).toContain('ax-button--lg');
  });

  it('fires onclick on click', async () => {
    const onclick = vi.fn();
    const { getByRole } = render(Button, { props: { onclick, children: label('Tap') } });
    await fireEvent.click(getByRole('button'));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it('isLoading: stays focusable (not native disabled), sets aria-busy, blocks activation', async () => {
    const onclick = vi.fn();
    const { getByRole } = render(Button, {
      props: { isLoading: true, onclick, children: label('Saving') },
    });
    const btn = getByRole('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-busy')).toBe('true');
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    await fireEvent.click(btn);
    expect(onclick).not.toHaveBeenCalled();
  });

  it('disabled: native disabled attribute set', () => {
    const { getByRole } = render(Button, { props: { disabled: true, children: label('No') } });
    expect((getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});
