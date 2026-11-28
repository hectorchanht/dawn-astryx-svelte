import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import Tabs from '../src/Tabs.svelte';

const tabs = [
  { value: 'songs', label: 'Songs' },
  { value: 'albums', label: 'Albums' },
  { value: 'artists', label: 'Artists', disabled: true },
  { value: 'about', label: 'About' },
];

const panel = () =>
  createRawSnippet((get: () => { value: string }) => ({
    render: () => `<p>Panel: ${get().value}</p>`,
  }));

describe('Tabs', () => {
  it('renders the tablist with ARIA wiring and the active panel', () => {
    const { getByRole, getAllByRole } = render(Tabs, {
      props: { tabs, value: 'albums', panel: panel() },
    });
    expect(getByRole('tablist')).toBeTruthy();
    const all = getAllByRole('tab');
    expect(all).toHaveLength(4);
    const active = getByRole('tab', { name: 'Albums' });
    expect(active.getAttribute('aria-selected')).toBe('true');
    const panelEl = getByRole('tabpanel');
    expect(panelEl.getAttribute('aria-labelledby')).toBe(active.id);
    expect(active.getAttribute('aria-controls')).toBe(panelEl.id);
    expect(panelEl.textContent).toContain('Panel: albums');
  });

  it('roving tabindex: only the active tab is tabbable', () => {
    const { getByRole } = render(Tabs, { props: { tabs, value: 'songs', panel: panel() } });
    expect((getByRole('tab', { name: 'Songs' }) as HTMLElement).tabIndex).toBe(0);
    expect((getByRole('tab', { name: 'Albums' }) as HTMLElement).tabIndex).toBe(-1);
  });

  it('click selects a tab and fires onChange', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, { props: { tabs, value: 'songs', onChange, panel: panel() } });
    await fireEvent.click(getByRole('tab', { name: 'About' }));
    expect(onChange).toHaveBeenCalledWith('about');
    const about = getByRole('tab', { name: 'About' });
    expect(about.getAttribute('aria-selected')).toBe('true');
    // The single tabpanel re-wires to the newly selected tab.
    const panelEl = getByRole('tabpanel');
    expect(panelEl.getAttribute('aria-labelledby')).toBe(about.id);
    expect(about.getAttribute('aria-controls')).toBe(panelEl.id);
    expect(panelEl.id).toContain('about');
  });

  it('disabled tabs cannot be selected', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, { props: { tabs, value: 'songs', onChange, panel: panel() } });
    await fireEvent.click(getByRole('tab', { name: 'Artists' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ArrowRight moves to the next enabled tab (skipping disabled) and activates it', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, { props: { tabs, value: 'albums', onChange, panel: panel() } });
    const albums = getByRole('tab', { name: 'Albums' });
    await fireEvent.focus(albums);
    await fireEvent.keyDown(getByRole('tablist'), { key: 'ArrowRight' });
    // Albums -> (Artists disabled) -> About
    expect(onChange).toHaveBeenCalledWith('about');
  });

  it('ArrowLeft wraps around; Home/End jump to first/last enabled tab', async () => {
    const onChange = vi.fn();
    const { getByRole } = render(Tabs, { props: { tabs, value: 'songs', onChange, panel: panel() } });
    const list = getByRole('tablist');
    await fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('about');
    await fireEvent.keyDown(list, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('songs');
    await fireEvent.keyDown(list, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('about');
  });
});
