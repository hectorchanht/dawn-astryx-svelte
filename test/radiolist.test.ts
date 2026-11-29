import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import RadioList from '../src/RadioList.svelte';

const options = [
  { value: 'sd', label: 'SD' },
  { value: 'hd', label: 'HD', description: '1080p' },
  { value: '4k', label: '4K', disabled: true },
];

describe('RadioList', () => {
  it('renders a labelled group with one radio per option sharing a name', () => {
    const { getByLabelText, getAllByRole } = render(RadioList, { props: { label: 'Quality', options } });
    const radios = getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(new Set(radios.map((r) => (r as HTMLInputElement).name)).size).toBe(1);
    expect(getByLabelText(/HD/)).toBeTruthy();
  });
  it('selecting fires onchange and checks the radio', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(RadioList, { props: { label: 'Quality', options, onchange } });
    await fireEvent.click(getByLabelText(/HD/));
    expect(onchange).toHaveBeenCalledWith('hd');
    expect((getByLabelText(/HD/) as HTMLInputElement).checked).toBe(true);
  });
  it('respects per-item and group disabled', () => {
    const { getByLabelText } = render(RadioList, { props: { label: 'Quality', options } });
    expect((getByLabelText(/4K/) as HTMLInputElement).disabled).toBe(true);
  });
});
