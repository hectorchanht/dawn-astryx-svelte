// bind: is how consumers read these components. Callback-only tests stay green
// if a component stops writing its $bindable prop back, so assert on the parent.
// `it.fails` marks a known product bug: the body states the correct behaviour.
// Once the component is fixed the test goes red; change it to plain `it`.
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, beforeEach } from 'vitest';
import BindHost from './fixtures/BindHost.svelte';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

function setup() {
  const r = render(BindHost);
  const state = () => JSON.parse(r.container.querySelector('output')!.textContent!);
  const form = r.container.querySelector('form')!;
  return { ...r, state, form };
}

describe('bind: writes user input back to the parent', () => {
  it('TextInput value', async () => {
    const { getByLabelText, state } = setup();
    await fireEvent.input(getByLabelText('Text'), { target: { value: 'hello' } });
    expect(state().text).toBe('hello');
  });
  it('TextArea value', async () => {
    const { getByLabelText, state } = setup();
    await fireEvent.input(getByLabelText('Area'), { target: { value: 'notes' } });
    expect(state().area).toBe('notes');
  });
  it('Switch checked', async () => {
    const { getByRole, state } = setup();
    await fireEvent.click(getByRole('switch'));
    expect(state().on).toBe(true);
  });
  it('CheckboxInput checked', async () => {
    const { getByLabelText, state } = setup();
    await fireEvent.click(getByLabelText('Agree'));
    expect(state().agree).toBe(true);
  });
  it('RadioList value', async () => {
    const { getByLabelText, state } = setup();
    await fireEvent.click(getByLabelText('HD'));
    expect(state().quality).toBe('hd');
  });
  it('Selector value, then clear back to null', async () => {
    const { getByRole, state } = setup();
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.click(getByRole('option', { name: 'ja' }));
    expect(state().lang).toBe('ja');
    await fireEvent.click(getByRole('button', { name: 'Clear selection' }));
    expect(state().lang).toBeNull();
  });
  it('Tabs value', async () => {
    const { getByRole, state } = setup();
    await fireEvent.click(getByRole('tab', { name: 'Tab B' }));
    expect(state().tab).toBe('b');
  });
  it('Dialog open', async () => {
    const { getByRole, state } = setup();
    await fireEvent.click(getByRole('button', { name: 'Close dialog' }));
    expect(state().dialogOpen).toBe(false);
  });
  it('Toast open', async () => {
    const { getByRole, state } = setup();
    await fireEvent.click(getByRole('button', { name: 'Dismiss' }));
    expect(state().toastOpen).toBe(false);
  });
});

describe('a real <form> around every field', () => {
  it('submits what the user entered, under each name', async () => {
    const { getByLabelText, getByRole, form } = setup();
    expect(Object.fromEntries(new FormData(form))).toEqual({ text: '', area: '', quality: 'sd', lang: '' });
    await fireEvent.input(getByLabelText('Text'), { target: { value: 'hello' } });
    await fireEvent.input(getByLabelText('Area'), { target: { value: 'notes' } });
    await fireEvent.click(getByRole('switch'));
    await fireEvent.click(getByLabelText('Agree'));
    await fireEvent.click(getByLabelText('HD'));
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.click(getByRole('option', { name: 'ja' }));
    expect(Object.fromEntries(new FormData(form))).toEqual({
      text: 'hello', area: 'notes', notify: 'on', agree: 'on', quality: 'hd', lang: 'ja',
    });
  });

  // KNOWN BUG: fields set the DOM value one-way and ignore the form's reset event, so the parent keeps the old value.
  it.fails('form.reset() keeps the bound state and the DOM in agreement', async () => {
    const { getByLabelText, form, state } = setup();
    await fireEvent.input(getByLabelText('Text'), { target: { value: 'hello' } });
    form.reset();
    await new Promise((r) => setTimeout(r));
    expect(state().text).toBe((getByLabelText('Text') as HTMLInputElement).value);
  });
});
