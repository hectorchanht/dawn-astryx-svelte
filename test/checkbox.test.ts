import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import CheckboxInput from '../src/CheckboxInput.svelte';

describe('CheckboxInput', () => {
  it('always renders an associated label and description wiring', () => {
    const { getByLabelText } = render(CheckboxInput, { props: { label: 'Accept terms', description: 'Required to continue' } });
    const input = getByLabelText(/Accept terms/) as HTMLInputElement;
    expect(input.type).toBe('checkbox');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
  });
  it('toggles and reports through onchange', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(CheckboxInput, { props: { label: 'On', onchange } });
    const input = getByLabelText('On') as HTMLInputElement;
    await fireEvent.click(input);
    expect(onchange).toHaveBeenCalledWith(true);
  });
  it('isLabelHidden keeps the label accessible', () => {
    const { container, getByLabelText } = render(CheckboxInput, { props: { label: 'Hidden', isLabelHidden: true } });
    expect(getByLabelText('Hidden')).toBeTruthy();
    expect(container.querySelector('.ax-checkbox__label')?.className).toContain('ax-visually-hidden');
  });
  it('disabled input cannot toggle', () => {
    const { getByLabelText } = render(CheckboxInput, { props: { label: 'Off', isDisabled: true } });
    expect((getByLabelText('Off') as HTMLInputElement).disabled).toBe(true);
  });
});
