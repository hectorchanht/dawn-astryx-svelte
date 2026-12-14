import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import Selector from '../src/Selector.svelte';

// Coverage burn 2026-12-14: Selector paths the original suite left untested —
// keyboard wrap/Home/End/Escape, sections, read-only, hidden form input,
// disabled-option clicks, search reset and search+Enter.

const options = [
  { value: 'en', label: 'English' },
  { value: 'zh', label: '繁體中文' },
  { type: 'divider' } as const,
  { value: 'ja', label: '日本語', disabled: true },
];

const activeId = (trigger: HTMLElement) => trigger.getAttribute('aria-activedescendant') ?? '';

describe('Selector keyboard navigation', () => {
  it('opening with no value puts the first enabled option active (aria-activedescendant)', async () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options } });
    const trigger = getByRole('combobox');
    expect(trigger.hasAttribute('aria-activedescendant')).toBe(false);
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(activeId(trigger)).toMatch(/-opt-en$/);
    expect(document.getElementById(activeId(trigger))?.textContent).toContain('English');
  });

  it('opening with a value starts on the selected option', async () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options, value: 'zh' } });
    const trigger = getByRole('combobox');
    await fireEvent.click(trigger);
    expect(activeId(trigger)).toMatch(/-opt-zh$/);
    expect(getByRole('option', { name: '繁體中文' }).getAttribute('aria-selected')).toBe('true');
  });

  it('ArrowDown/ArrowUp wrap and skip disabled options', async () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options } });
    const trigger = getByRole('combobox');
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' }); // open, active en
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(activeId(trigger)).toMatch(/-opt-zh$/);
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' }); // ja disabled -> wraps to en
    expect(activeId(trigger)).toMatch(/-opt-en$/);
    await fireEvent.keyDown(trigger, { key: 'ArrowUp' }); // wraps back to zh
    expect(activeId(trigger)).toMatch(/-opt-zh$/);
  });

  it('Home/End jump to the first/last enabled option', async () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options } });
    const trigger = getByRole('combobox');
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await fireEvent.keyDown(trigger, { key: 'End' });
    expect(activeId(trigger)).toMatch(/-opt-zh$/);
    await fireEvent.keyDown(trigger, { key: 'Home' });
    expect(activeId(trigger)).toMatch(/-opt-en$/);
  });

  it('Space selects the active option', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Selector, { props: { label: 'Language', options, onchange } });
    const trigger = getByRole('combobox');
    await fireEvent.keyDown(trigger, { key: ' ' });
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await fireEvent.keyDown(trigger, { key: ' ' });
    expect(onchange).toHaveBeenCalledWith('zh');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape closes without changing the value and returns focus to the trigger', async () => {
    const onchange = vi.fn();
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options, value: 'en', onchange } });
    const trigger = getByRole('combobox');
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    await fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(queryByRole('listbox')).toBeNull();
    expect(onchange).not.toHaveBeenCalled();
    expect(trigger.textContent).toContain('English');
    expect(document.activeElement).toBe(trigger);
  });

  it('clicking the trigger while open closes the popup', async () => {
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options } });
    const trigger = getByRole('combobox');
    await fireEvent.click(trigger);
    expect(getByRole('listbox')).toBeTruthy();
    await fireEvent.click(trigger);
    expect(queryByRole('listbox')).toBeNull();
  });
});

describe('Selector options and state', () => {
  it('clicking a disabled option neither selects nor closes', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Selector, { props: { label: 'Language', options, onchange } });
    await fireEvent.click(getByRole('combobox'));
    const ja = getByRole('option', { name: '日本語' });
    expect(ja.getAttribute('aria-disabled')).toBe('true');
    await fireEvent.click(ja);
    expect(onchange).not.toHaveBeenCalled();
    expect(getByRole('listbox')).toBeTruthy();
  });

  it('renders section titles and plain-string options inside sections, all selectable', async () => {
    const onchange = vi.fn();
    const sectioned = [
      { type: 'section' as const, title: 'Asia', options: ['Tokyo', { value: 'hk', label: 'Hong Kong', description: 'SAR' }] },
      { type: 'divider' as const },
      'Paris',
    ];
    const { getByRole, getAllByRole, getByText } = render(Selector, { props: { label: 'City', options: sectioned, onchange } });
    await fireEvent.click(getByRole('combobox'));
    expect(getByText('Asia').getAttribute('role')).toBe('presentation');
    expect(getAllByRole('option').map((o) => o.querySelector('.ax-selector__option-label')?.textContent)).toEqual([
      'Tokyo',
      'Hong Kong',
      'Paris',
    ]);
    expect(getByText('SAR')).toBeTruthy();
    expect(getAllByRole('separator')).toHaveLength(1);
    await fireEvent.click(getByText('Hong Kong'));
    expect(onchange).toHaveBeenCalledWith('hk');
    expect(getByRole('combobox').textContent).toContain('Hong Kong');
  });

  it('empty options list shows emptyText', async () => {
    const { getByRole, getByText } = render(Selector, { props: { label: 'Language', options: [], emptyText: 'Nothing here' } });
    await fireEvent.click(getByRole('combobox'));
    expect(getByText('Nothing here')).toBeTruthy();
  });

  it('unknown controlled value falls back to the placeholder', () => {
    const { getByRole } = render(Selector, { props: { label: 'Language', options, value: 'xx', placeholder: 'Pick' } });
    expect(getByRole('combobox').textContent).toContain('Pick');
  });

  it('isReadOnly: cannot open by click or keyboard, marks aria-readonly, hides clear', async () => {
    const { getByRole, queryByRole } = render(Selector, {
      props: { label: 'Language', options, value: 'en', isReadOnly: true, hasClear: true },
    });
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('aria-readonly')).toBe('true');
    await fireEvent.click(trigger);
    await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(queryByRole('listbox')).toBeNull();
    expect(queryByRole('button', { name: 'Clear selection' })).toBeNull();
  });

  it('name renders a hidden input carrying the value (empty string when null) and follows selection', async () => {
    const { container, getByRole, getByText } = render(Selector, {
      props: { label: 'Language', options, name: 'lang', form: 'f1' },
    });
    const hidden = container.querySelector('input[type="hidden"][name="lang"]') as HTMLInputElement;
    expect(hidden).toBeTruthy();
    expect(hidden.value).toBe('');
    expect(hidden.getAttribute('form')).toBe('f1');
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.click(getByText('English'));
    expect(hidden.value).toBe('en');
  });

  it('error and description wire into aria-describedby / aria-invalid', () => {
    const { getByRole, getByText } = render(Selector, {
      props: { label: 'Language', options, description: 'Pick a UI language', error: 'Required' },
    });
    const trigger = getByRole('combobox');
    const ids = (trigger.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toHaveLength(2);
    expect(ids).toContain(getByText('Pick a UI language').id);
    expect(ids).toContain(getByRole('alert').id);
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
  });

  it('clear via keyboard (Enter on the clear control) emits null without opening', async () => {
    const onchange = vi.fn();
    const { getByRole, queryByRole } = render(Selector, { props: { label: 'Language', options, value: 'en', hasClear: true, onchange } });
    await fireEvent.keyDown(getByRole('button', { name: 'Clear selection' }), { key: 'Enter' });
    expect(onchange).toHaveBeenCalledWith(null);
    expect(queryByRole('listbox')).toBeNull();
  });
});

describe('Selector search', () => {
  it('matches on value as well as label, case-insensitively, and announces the count', async () => {
    const { getByRole, getByLabelText, queryByRole } = render(Selector, { props: { label: 'Language', options, hasSearch: true } });
    await fireEvent.click(getByRole('combobox'));
    await fireEvent.input(getByLabelText('Search…'), { target: { value: 'ZH' } });
    expect(queryByRole('option', { name: 'English' })).toBeNull();
    expect(getByRole('option', { name: '繁體中文' })).toBeTruthy();
    expect(getByRole('status').textContent).toBe('1 results');
  });

  it('closing clears the query, so reopening lists every option', async () => {
    const { getByRole, getByLabelText, getAllByRole } = render(Selector, { props: { label: 'Language', options, hasSearch: true } });
    const trigger = getByRole('combobox');
    await fireEvent.click(trigger);
    await fireEvent.input(getByLabelText('Search…'), { target: { value: 'eng' } });
    expect(getAllByRole('option')).toHaveLength(1);
    await fireEvent.keyDown(getByLabelText('Search…'), { key: 'Escape' });
    await fireEvent.click(trigger);
    expect(getAllByRole('option')).toHaveLength(3);
    expect((getByLabelText('Search…') as HTMLInputElement).value).toBe('');
  });

  it('ArrowDown + Enter inside the search box selects', async () => {
    const onchange = vi.fn();
    const { getByRole, getByLabelText } = render(Selector, { props: { label: 'Language', options, hasSearch: true, onchange } });
    await fireEvent.click(getByRole('combobox'));
    const search = getByLabelText('Search…');
    await fireEvent.keyDown(search, { key: 'ArrowDown' });
    await fireEvent.keyDown(search, { key: 'Enter' });
    expect(onchange).toHaveBeenCalledWith('zh');
  });

  // BUG (found 2026-12-14, not fixed — product code out of scope for this burn):
  // the active option is not re-pointed when the search filter hides it.
  // Open (active = 'en'), type 'zh' -> only 繁體中文 is visible, but Enter still
  // selects the hidden 'en'. Expected: Enter picks a visible option ('zh'), or
  // nothing. `it.fails` keeps the suite green; it flips red once fixed — then
  // change it to `it`.
  it.fails('Enter after filtering selects a visible option, not the hidden previously-active one', async () => {
    const onchange = vi.fn();
    const { getByRole, getByLabelText } = render(Selector, { props: { label: 'Language', options, hasSearch: true, onchange } });
    await fireEvent.click(getByRole('combobox'));
    const search = getByLabelText('Search…');
    await fireEvent.input(search, { target: { value: 'zh' } });
    await fireEvent.keyDown(search, { key: 'Enter' });
    expect(onchange).not.toHaveBeenCalledWith('en');
  });
});
