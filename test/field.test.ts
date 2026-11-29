import { render } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import { createRawSnippet } from 'svelte';
import Field from '../src/Field.svelte';
import FormLayout from '../src/FormLayout.svelte';

const control = createRawSnippet(() => ({ render: () => `<input id="email-input" type="email" />` }));
const twoFields = createRawSnippet(() => ({ render: () => `<div>one</div><div>two</div>` }));

describe('Field', () => {
  it('renders a label associated via inputId, description and the control', () => {
    const { container, getByText } = render(Field, {
      props: { label: 'Email', inputId: 'email-input', description: 'Work email', children: control },
    });
    const label = container.querySelector('label')!;
    expect(label.getAttribute('for')).toBe('email-input');
    expect(getByText('Work email').id).toBe('email-input-desc');
    expect(container.querySelector('#email-input')).toBeTruthy();
  });
  it('isGroupLabel renders a span instead of a label', () => {
    const { container } = render(Field, { props: { label: 'Choices', isGroupLabel: true, children: control } });
    expect(container.querySelector('label')).toBeNull();
    expect(container.querySelector('span.ax-fieldwrap__label')?.textContent).toContain('Choices');
  });
  it('renders the error with role=alert and a conventional id', () => {
    const { getByRole } = render(Field, { props: { label: 'Email', inputId: 'email-input', error: 'Invalid', children: control } });
    const alert = getByRole('alert');
    expect(alert.textContent).toContain('Invalid');
    expect(alert.id).toBe('email-input-error');
  });
});

describe('FormLayout', () => {
  it('defaults to vertical layout', () => {
    const { container } = render(FormLayout, { props: { children: twoFields } });
    expect(container.querySelector('.ax-form')!.className).toContain('ax-form--vertical');
  });
  it('applies horizontal layout class and the gap scale', () => {
    const { container } = render(FormLayout, { props: { layout: 'horizontal', gap: 2, children: twoFields } });
    const el = container.querySelector('.ax-form')! as HTMLElement;
    expect(el.className).toContain('ax-form--horizontal');
    expect(el.style.gap).toBe('0.5rem');
  });
});
