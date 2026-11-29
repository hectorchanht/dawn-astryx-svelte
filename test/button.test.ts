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

describe('Button link mode (href)', () => {
  it('renders an <a> with the same variant/size classes when href is present', () => {
    const { getByRole } = render(Button, { props: { href: '/signin', variant: 'primary', children: label('Sign in free') } });
    const link = getByRole('link', { name: 'Sign in free' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/signin');
    expect(link.className).toContain('ax-button--primary');
    expect(link.className).toContain('ax-button--md');
  });

  it('forwards target/rel in link mode', () => {
    const { getByRole } = render(Button, { props: { href: 'https://example.com', target: '_blank', rel: 'noopener noreferrer', children: label('Ext') } });
    const link = getByRole('link');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('disabled + href renders a disabled <button>, not a link (spec: link only when not disabled)', () => {
    const { getByRole, queryByRole } = render(Button, { props: { href: '/x', disabled: true, children: label('No') } });
    expect(queryByRole('link')).toBeNull();
    expect((getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('isLoading link stays an anchor with aria-disabled and blocks activation', async () => {
    const onclick = vi.fn();
    const { getByRole } = render(Button, { props: { href: '/x', isLoading: true, onclick, children: label('Wait') } });
    const link = getByRole('link');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('aria-busy')).toBe('true');
    await fireEvent.click(link);
    expect(onclick).not.toHaveBeenCalled();
  });
});
