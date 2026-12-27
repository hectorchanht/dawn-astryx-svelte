import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import Selector from '../src/Selector.svelte';

const options = [
  { value: 'en', label: 'English' },
  { value: 'zh', label: '繁體中文' },
  { type: 'divider' } as const,
  { value: 'ja', label: '日本語', disabled: true },
];

describe('Selector', () => {
  it('renders a combobox trigger showing the placeholder, closed by default', () => {
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options, placeholder: 'Pick one' } });
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toContain('Pick one');
    expect(queryByRole('listbox')).toBeNull();
  });
  it('closes on a click outside, stays open on a click inside, and leaves focus alone', async () => {
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options, hasSearch: true } });
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.pointerDown(getByRole('searchbox'));
    await fireEvent.pointerDown(getByRole('listbox'));
    expect(queryByRole('listbox')).toBeTruthy();
    await fireEvent.pointerDown(document.body);
    expect(queryByRole('listbox')).toBeNull();
    expect(document.activeElement).not.toBe(getByRole('combobox'));
  });
  it('opens on click, lists options, and selecting fires onchange + closes', async () => {
    const onchange = vi.fn();
    const { getByRole, getByText, queryByRole } = render(Selector, { props: { label: 'Language', options, onchange } });
    await fireEvent.click(getByRole('combobox'));
    expect(getByRole('listbox')).toBeTruthy();
    await fireEvent.click(getByText('繁體中文'));
    expect(onchange).toHaveBeenCalledWith('zh');
    expect(queryByRole('listbox')).toBeNull();
    expect(getByRole('combobox').textContent).toContain('繁體中文');
  });
  it('shows the selected option label for a controlled value', () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options, value: 'en' } });
    expect(getByRole('combobox').textContent).toContain('English');
  });
  it('hasClear shows a clear control that emits null', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Selector, { props: { label: 'Language', options, value: 'en', hasClear: true, onchange } });
    await fireEvent.click(getByRole('button', { name: 'Clear selection' }));
    expect(onchange).toHaveBeenCalledWith(null);
  });
  it('hasSearch filters options and announces the empty state', async () => {
    const { getByRole, getByLabelText, queryByText, getByText } = render(Selector, {
      props: { label: 'Language', options, hasSearch: true },
    });
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.input(getByLabelText('Search…'), { target: { value: 'zzz' } });
    expect(queryByText('English')).toBeNull();
    expect(document.body.textContent).toContain('No results found');
  });
  it('keyboard: ArrowDown opens, Enter selects the active option', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Selector, { props: { label: 'Language', options, onchange } });
    const trigger = getByRole('combobox');
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(onchange).toHaveBeenCalledWith('en');
  });
  it('disabled trigger cannot open', async () => {
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options, isDisabled: true } });
    await fireEvent.click(getByRole('combobox'));
    expect(queryByRole('listbox')).toBeNull();
  });
});
