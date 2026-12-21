// Selector and Tabs: which option the keyboard acts on when filtering,
// hovering or the parent moves the state underneath it.
// `it.fails` marks a known product bug: the body states the correct behaviour.
// Once the component is fixed the test goes red; change it to plain `it`.
import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import Selector from '../src/Selector.svelte';
import Tabs from '../src/Tabs.svelte';

const langs = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French', disabled: true },
  { value: 'ja', label: 'Japanese' },
];

async function openSelector(props: Record<string, unknown> = {}) {
  const onchange = vi.fn();
  const r = render(Selector, { props: { label: 'Language', options: langs, onchange, ...props } });
  const trigger = r.getByRole('combobox');
  await fireEvent.click(trigger);
  return { ...r, trigger, onchange };
}

describe('Selector active option', () => {
  it('hovering an enabled option makes Enter pick it', async () => {
    const { trigger, getByRole, onchange } = await openSelector();
    await fireEvent.mouseEnter(getByRole('option', { name: 'Japanese' }));
    await fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(onchange.mock.calls).toEqual([['ja']]);
  });

  // KNOWN BUG: Selector onmouseenter makes a disabled option active; Enter/Space selects it unchecked.
  it.fails('hovering a disabled option then pressing Enter does not select it', async () => {
    const { trigger, getByRole, onchange } = await openSelector();
    await fireEvent.mouseEnter(getByRole('option', { name: 'French' }));
    await fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(onchange).not.toHaveBeenCalledWith('fr');
  });

  // KNOWN BUG: Selector keeps the pre-filter activeValue, so Enter picks an option that is not on screen.
  it.fails('search then Enter never selects an option the filter has hidden', async () => {
    const { getByRole, onchange } = await openSelector({ hasSearch: true });
    const search = getByRole('searchbox');
    await fireEvent.input(search, { target: { value: 'jap' } });
    await fireEvent.keyDown(search, { key: 'Enter' });
    expect(onchange).not.toHaveBeenCalledWith('en');
  });

  // KNOWN BUG: same stale activeValue: Enter selects although "No results found" is showing.
  it.fails('search with no results then Enter selects nothing', async () => {
    const { getByRole, onchange } = await openSelector({ hasSearch: true });
    const search = getByRole('searchbox');
    await fireEvent.input(search, { target: { value: 'zzz' } });
    await fireEvent.keyDown(search, { key: 'Enter' });
    expect(onchange).not.toHaveBeenCalled();
  });

  it('Escape inside the search box closes without selecting', async () => {
    const { getByRole, queryByRole, trigger, onchange } = await openSelector({ hasSearch: true });
    await fireEvent.keyDown(getByRole('searchbox'), { key: 'Escape' });
    expect(queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onchange).not.toHaveBeenCalled();
  });
});

describe('Tabs keyboard reachability', () => {
  const tabs = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
    { value: 'c', label: 'C' },
  ];
  const tabbable = (els: HTMLElement[]) => els.filter((t) => t.tabIndex === 0).map((t) => t.textContent);

  it('parent changing value moves the selection without firing onChange', async () => {
    const onChange = vi.fn();
    const { getByRole, rerender } = render(Tabs, { props: { tabs, value: 'a', onChange } });
    await rerender({ value: 'c' });
    expect(getByRole('tab', { name: 'C' }).getAttribute('aria-selected')).toBe('true');
    expect(onChange).not.toHaveBeenCalled();
  });

  // KNOWN BUG: Tabs focusedValue outlives a parent value change, so the tab stop stays on the old tab.
  it.fails('after a click, a parent value change moves the tab stop to the new active tab', async () => {
    const { getByRole, getAllByRole, rerender } = render(Tabs, { props: { tabs, value: 'a' } });
    await fireEvent.click(getByRole('tab', { name: 'B' }));
    await rerender({ value: 'c' });
    expect(getByRole('tab', { name: 'C' }).getAttribute('aria-selected')).toBe('true');
    expect(tabbable(getAllByRole('tab'))).toEqual(['C']);
  });

  // KNOWN BUG: Tabs falls back to tabs[0] even when disabled, leaving every tab at tabindex -1.
  it.fails('with no value and a disabled first tab, some enabled tab is still tabbable', () => {
    const { getAllByRole } = render(Tabs, { props: { tabs: [{ ...tabs[0], disabled: true }, tabs[1], tabs[2]] } });
    expect(tabbable(getAllByRole('tab'))).toHaveLength(1);
  });
});
