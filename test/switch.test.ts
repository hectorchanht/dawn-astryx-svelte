import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import Switch from '../src/Switch.svelte';

describe('Switch', () => {
  it('renders a checkbox input with role="switch" and the label', () => {
    const { getByRole } = render(Switch, { props: { label: 'Notifications' } });
    const sw = getByRole('switch', { name: 'Notifications' }) as HTMLInputElement;
    expect(sw.type).toBe('checkbox');
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('false');
  });

  it('toggles on click and reports through onchange', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Switch, { props: { label: 'Dark mode', onchange } });
    const sw = getByRole('switch') as HTMLInputElement;
    await fireEvent.click(sw);
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(onchange).toHaveBeenCalledWith(true);
  });

  it('respects the initial checked state', () => {
    const { getByRole } = render(Switch, { props: { label: 'On', checked: true } });
    expect((getByRole('switch') as HTMLInputElement).checked).toBe(true);
  });

  it('disabled switch cannot be toggled', () => {
    const { getByRole } = render(Switch, { props: { label: 'Off', isDisabled: true } });
    expect((getByRole('switch') as HTMLInputElement).disabled).toBe(true);
  });

  it('links the description via aria-describedby', () => {
    const { getByRole, getByText } = render(Switch, {
      props: { label: 'Alerts', description: 'Email me about new steals' },
    });
    const sw = getByRole('switch');
    const descId = sw.getAttribute('aria-describedby');
    expect(descId).toBeTruthy();
    expect(getByText('Email me about new steals').id).toBe(descId);
  });
});
