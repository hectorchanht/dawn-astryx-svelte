import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import TextArea from '../src/TextArea.svelte';

describe('TextArea', () => {
  it('renders an associated label and the value', () => {
    const { getByLabelText } = render(TextArea, { props: { label: 'Notes', value: 'hello' } });
    expect((getByLabelText('Notes') as HTMLTextAreaElement).value).toBe('hello');
  });
  it('updates bindable value and fires onchange on input', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(TextArea, { props: { label: 'Bio', onchange } });
    await fireEvent.input(getByLabelText('Bio'), { target: { value: 'abc' } });
    expect(onchange).toHaveBeenCalledWith('abc');
  });
  it('shows the soft grapheme counter when maxLength is set and flags over-limit', () => {
    const { container, getByLabelText } = render(TextArea, { props: { label: 'Bio', value: 'hello world', maxLength: 5 } });
    expect(container.querySelector('.ax-field__counter')?.textContent).toBe('11/5');
    expect(container.querySelector('.ax-field__counter')?.className).toContain('ax-field__counter--over');
    expect(getByLabelText('Bio').getAttribute('aria-invalid')).toBe('true');
  });
  it('defaults to 3 rows and honours htmlMaxLength natively', () => {
    const { getByLabelText } = render(TextArea, { props: { label: 'Bio', htmlMaxLength: 10 } });
    const ta = getByLabelText('Bio') as HTMLTextAreaElement;
    expect(ta.rows).toBe(3);
    expect(ta.maxLength).toBe(10);
  });
});
