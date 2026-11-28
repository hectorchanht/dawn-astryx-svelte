import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import TextInput from '../src/TextInput.svelte';

describe('TextInput', () => {
  it('always renders a programmatically associated label', () => {
    const { getByLabelText } = render(TextInput, { props: { label: 'Email' } });
    expect(getByLabelText('Email')).toBeTruthy();
  });

  it('isLabelHidden keeps the label in the accessibility tree', () => {
    const { getByLabelText, container } = render(TextInput, {
      props: { label: 'Search', isLabelHidden: true },
    });
    expect(getByLabelText('Search')).toBeTruthy();
    expect(container.querySelector('label')?.className).toContain('ax-visually-hidden');
  });

  it('updates the bindable value and fires onchange on input', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'Name', onchange } });
    const input = getByLabelText('Name') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: 'Hector' } });
    expect(onchange).toHaveBeenCalledWith('Hector');
  });

  it('wires description + error through aria-describedby and flags aria-invalid', () => {
    const { getByLabelText, getByRole } = render(TextInput, {
      props: { label: 'Code', description: 'Six digits', error: 'Wrong code' },
    });
    const input = getByLabelText('Code') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    expect(describedBy.split(' ')).toHaveLength(2);
    expect(getByRole('alert').textContent).toContain('Wrong code');
  });

  it('fires onEnter on a plain Enter keydown', async () => {
    const onEnter = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'Q', onEnter } });
    await fireEvent.keyDown(getByLabelText('Q'), { key: 'Enter' });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('does NOT fire onEnter while an IME composition is active (isComposing)', async () => {
    const onEnter = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'Q', onEnter } });
    const input = getByLabelText('Q');
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'isComposing', { value: true });
    input.dispatchEvent(ev);
    expect(onEnter).not.toHaveBeenCalled();
  });

  it('does NOT fire onEnter for keyCode 229 (IME processing key)', async () => {
    const onEnter = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'Q', onEnter } });
    const input = getByLabelText('Q');
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { value: 229 });
    input.dispatchEvent(ev);
    expect(onEnter).not.toHaveBeenCalled();
  });

  it('hasClear renders a clear button that empties the value', async () => {
    const onchange = vi.fn();
    const { getByLabelText, getByRole } = render(TextInput, {
      props: { label: 'Q', value: 'abc', hasClear: true, onchange },
    });
    await fireEvent.click(getByRole('button', { name: 'Clear' }));
    expect(onchange).toHaveBeenCalledWith('');
    expect((getByLabelText('Q') as HTMLInputElement).value).toBe('');
  });
});
