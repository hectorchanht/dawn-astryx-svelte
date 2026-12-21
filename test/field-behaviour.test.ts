// Field components: guarded states (read-only, loading), parent-driven value
// updates, and what a real <form> submits.
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import Button from '../src/Button.svelte';
import IconButton from '../src/IconButton.svelte';
import CheckboxInput from '../src/CheckboxInput.svelte';
import RadioList from '../src/RadioList.svelte';
import Switch from '../src/Switch.svelte';
import TextArea from '../src/TextArea.svelte';
import TextInput from '../src/TextInput.svelte';

const text = (s: string) => createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

function mountForm() {
  const form = document.createElement('form');
  document.body.appendChild(form);
  const onsubmit = vi.fn((e: Event) => e.preventDefault());
  form.addEventListener('submit', onsubmit);
  return { form, onsubmit };
}

describe('CheckboxInput guarded states', () => {
  for (const guard of ['isReadOnly', 'isLoading'] as const) {
    for (const checked of [true, false]) {
      it(`${guard}: a click leaves checked=${checked} and stays silent`, async () => {
        const onchange = vi.fn();
        const { getByLabelText } = render(CheckboxInput, { props: { label: 'Terms', checked, [guard]: true, onchange } });
        const input = getByLabelText('Terms') as HTMLInputElement;
        await fireEvent.click(input);
        expect(input.checked).toBe(checked);
        expect(onchange).not.toHaveBeenCalled();
      });
    }
  }

  it('indeterminate reaches the DOM property; a click resolves it to checked', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(CheckboxInput, { props: { label: 'All', indeterminate: true, onchange } });
    const input = getByLabelText('All') as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    await fireEvent.click(input);
    expect(onchange).toHaveBeenCalledWith(true);
  });
});

describe('Loading buttons do not submit forms', () => {
  for (const [name, Comp, props] of [
    ['Button', Button, { children: text('Go') }],
    ['IconButton', IconButton, { label: 'Go', children: text('x') }],
  ] as const) {
    it(`${name}: type=submit submits when idle, not while isLoading`, async () => {
      const { form, onsubmit } = mountForm();
      const target = form.appendChild(document.createElement('div'));
      const { container, rerender } = render(Comp as typeof Button, { target, props: { ...props, type: 'submit', isLoading: true } } as never);
      const btn = container.querySelector('button')!;
      await fireEvent.click(btn);
      expect(onsubmit).not.toHaveBeenCalled();
      await rerender({ isLoading: false });
      await fireEvent.click(btn);
      expect(onsubmit).toHaveBeenCalledTimes(1);
      form.remove();
    });
  }
});

describe('parent-driven value updates after user input', () => {
  for (const [name, Comp] of [['TextInput', TextInput], ['TextArea', TextArea]] as const) {
    it(`${name}: a new value prop replaces what the user typed`, async () => {
      const { getByLabelText, rerender } = render(Comp as typeof TextInput, { props: { label: 'Note', value: 'a' } });
      const el = getByLabelText('Note') as HTMLInputElement;
      await fireEvent.input(el, { target: { value: 'typed' } });
      await rerender({ value: 'from parent' });
      expect(el.value).toBe('from parent');
      await rerender({ value: '' });
      expect(el.value).toBe('');
    });
  }

  it('Switch: aria-checked and checked follow both the user and the prop', async () => {
    const { getByRole, rerender } = render(Switch, { props: { label: 'Notify', checked: false } });
    const input = getByRole('switch') as HTMLInputElement;
    await fireEvent.click(input);
    expect([input.checked, input.getAttribute('aria-checked')]).toEqual([true, 'true']);
    await rerender({ checked: false });
    expect([input.checked, input.getAttribute('aria-checked')]).toEqual([false, 'false']);
  });

  it('RadioList: the checked radio follows the prop after a user pick', async () => {
    const options = [{ value: 'sd', label: 'SD' }, { value: 'hd', label: 'HD' }];
    const { getByLabelText, rerender } = render(RadioList, { props: { label: 'Quality', options, value: 'sd' } });
    const [sd, hd] = ['SD', 'HD'].map((l) => getByLabelText(l) as HTMLInputElement);
    await fireEvent.click(hd);
    expect([sd.checked, hd.checked]).toEqual([false, true]);
    await rerender({ value: 'sd' });
    expect([sd.checked, hd.checked]).toEqual([true, false]);
  });
});

describe('TextInput clear and Enter', () => {
  it('clear reports an empty string and then disappears', async () => {
    const onchange = vi.fn();
    const { getByRole, queryByRole } = render(TextInput, { props: { label: 'Q', value: 'abc', hasClear: true, onchange } });
    await fireEvent.click(getByRole('button', { name: 'Clear' }));
    expect(onchange.mock.calls).toEqual([['']]);
    expect(queryByRole('button', { name: 'Clear' })).toBeNull();
  });

  it('no clear control when empty, disabled or read-only', () => {
    for (const props of [{ value: '' }, { value: 'a', isDisabled: true }, { value: 'a', isReadOnly: true }]) {
      const { queryByRole, unmount } = render(TextInput, { props: { label: 'Q', hasClear: true, ...props } });
      expect(queryByRole('button', { name: 'Clear' })).toBeNull();
      unmount();
    }
  });

  it('other keys never fire onEnter', async () => {
    const onEnter = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'Q', onEnter } });
    for (const key of ['a', 'Tab', 'Escape', ' ']) await fireEvent.keyDown(getByLabelText('Q'), { key });
    expect(onEnter).not.toHaveBeenCalled();
  });
});

describe('TextArea counter', () => {
  it('counts user-perceived characters: ZWJ emoji, combining marks and CJK are one each', () => {
    const value = '👨‍👩‍👧' + 'e\u0301' + '字';
    const { container, getByLabelText } = render(TextArea, { props: { label: 'Bio', value, maxLength: 3 } });
    expect(container.querySelector('.ax-field__counter')!.textContent).toBe('3/3');
    expect(getByLabelText('Bio').hasAttribute('aria-invalid')).toBe(false);
  });

  it('goes over and back as the user types, without truncating', async () => {
    const { container, getByLabelText } = render(TextArea, { props: { label: 'Bio', maxLength: 2 } });
    const ta = getByLabelText('Bio') as HTMLTextAreaElement;
    await fireEvent.input(ta, { target: { value: 'abc' } });
    expect(ta.value).toBe('abc');
    expect(ta.getAttribute('aria-invalid')).toBe('true');
    await fireEvent.input(ta, { target: { value: 'ab' } });
    expect(ta.hasAttribute('aria-invalid')).toBe(false);
    expect(container.querySelector('.ax-field__counter')!.textContent).toBe('2/2');
  });

  it('describedby lists description, error and counter, and every id resolves', () => {
    const { container, getByLabelText } = render(TextArea, {
      props: { label: 'Bio', description: 'About you', error: 'Too long', maxLength: 5 },
    });
    const ids = getByLabelText('Bio').getAttribute('aria-describedby')!.split(' ');
    expect(ids.map((id) => container.querySelector(`[id="${id}"]`)?.textContent)).toEqual(['About you', 'Too long', '0/5']);
  });
});

describe('RadioList group state', () => {
  const options = [{ value: 'sd', label: 'SD' }, { value: 'hd', label: 'HD' }];
  it('isDisabled disables every radio; isRequired marks them required', () => {
    const { getAllByRole } = render(RadioList, { props: { label: 'Quality', options, isDisabled: true, isRequired: true } });
    for (const r of getAllByRole('radio') as HTMLInputElement[]) expect([r.disabled, r.required]).toEqual([true, true]);
  });
  it('two lists without a name do not share a radio group', () => {
    const a = render(RadioList, { props: { label: 'A', options } });
    const b = render(RadioList, { props: { label: 'B', options } });
    const nameOf = (c: HTMLElement) => c.querySelector('input')!.name;
    expect(nameOf(a.container)).not.toBe(nameOf(b.container));
  });
  it('description and error are wired to the fieldset', () => {
    const { container } = render(RadioList, { props: { label: 'Quality', options, description: 'Pick', error: 'Required' } });
    const ids = container.querySelector('fieldset')!.getAttribute('aria-describedby')!.split(' ');
    expect(ids.map((id) => container.querySelector(`[id="${id}"]`)?.textContent)).toEqual(['Pick', 'Required']);
  });
});
