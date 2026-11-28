import { render } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import { createRawSnippet } from 'svelte';
import Card from '../src/Card.svelte';

describe('Card', () => {
  it('renders children on the card surface', () => {
    const { getByText, container } = render(Card, {
      props: { children: createRawSnippet(() => ({ render: () => '<p>Inside</p>' })) },
    });
    expect(getByText('Inside')).toBeTruthy();
    expect(container.querySelector('.ax-card')).toBeTruthy();
  });

  it('maps the Astryx padding scale to rem (4 units = 1rem)', () => {
    const { container } = render(Card, {
      props: { padding: 4, children: createRawSnippet(() => ({ render: () => '<p>x</p>' })) },
    });
    const el = container.querySelector('.ax-card') as HTMLElement;
    expect(el.style.padding).toBe('1rem');
  });

  it('applies the elevation class', () => {
    const { container } = render(Card, {
      props: { elevation: 'med', children: createRawSnippet(() => ({ render: () => '<p>x</p>' })) },
    });
    expect(container.querySelector('.ax-card')?.className).toContain('ax-card--med');
  });
});
