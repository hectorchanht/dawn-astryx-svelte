import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import TextInput from '../src/TextInput.svelte';
import TextArea from '../src/TextArea.svelte';
import Selector from '../src/Selector.svelte';
import CheckboxInput from '../src/CheckboxInput.svelte';
import RadioList from '../src/RadioList.svelte';
import Switch from '../src/Switch.svelte';
import Button from '../src/Button.svelte';
import { createRawSnippet } from 'svelte';

// 0.2.1 — native-attribute forwarding. Every forwarded attribute is proven
// on the RENDERED element (attribute + reflected property where one
// exists), and every forwarded handler is proven to fire. The behavioural
// half (maxlength actually capping typed input in a real browser) is
// proven separately in Chromium; jsdom cannot simulate user editing.

describe('TextInput forwarding (0.2.1)', () => {
  const codeProps = {
    label: 'Code',
    name: 'code',
    inputmode: 'numeric',
    pattern: '[0-9]*',
    maxlength: 6,
    minlength: 6,
    autocomplete: 'one-time-code',
    autocapitalize: 'none',
    enterkeyhint: 'done',
  } as const;

  it('lands the sign-in-code attribute set on the rendered <input>', () => {
    const { getByLabelText } = render(TextInput, { props: { ...codeProps } });
    const input = getByLabelText('Code') as HTMLInputElement;
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('pattern')).toBe('[0-9]*');
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    expect(input.getAttribute('autocapitalize')).toBe('none');
    expect(input.getAttribute('enterkeyhint')).toBe('done');
    expect(input.name).toBe('code');
  });

  it('maxlength / minlength land as attributes AND reflected properties', () => {
    const { getByLabelText } = render(TextInput, { props: { ...codeProps } });
    const input = getByLabelText('Code') as HTMLInputElement;
    expect(input.getAttribute('maxlength')).toBe('6');
    expect(input.maxLength).toBe(6);
    expect(input.getAttribute('minlength')).toBe('6');
    expect(input.minLength).toBe(6);
  });

  it('hasSpellCheck maps to spellcheck (default true, false honoured)', () => {
    const a = render(TextInput, { props: { label: 'A' } });
    expect((a.getByLabelText('A') as HTMLInputElement).getAttribute('spellcheck')).toBe('true');
    const b = render(TextInput, { props: { label: 'B', hasSpellCheck: false } });
    expect((b.getByLabelText('B') as HTMLInputElement).getAttribute('spellcheck')).toBe('false');
  });

  it('hasAutoFocus renders the autofocus attribute; absent by default', () => {
    const a = render(TextInput, { props: { label: 'A', hasAutoFocus: true } });
    expect((a.getByLabelText('A') as HTMLInputElement).hasAttribute('autofocus')).toBe(true);
    const b = render(TextInput, { props: { label: 'B' } });
    expect((b.getByLabelText('B') as HTMLInputElement).hasAttribute('autofocus')).toBe(false);
  });

  it('fires onfocus / onblur handlers', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const { getByLabelText } = render(TextInput, { props: { label: 'F', onfocus, onblur } });
    const input = getByLabelText('F');
    await fireEvent.focus(input);
    await fireEvent.blur(input);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
  });

  it('rest props (data-*, aria-label, title) land on the input', () => {
    const { getByLabelText } = render(TextInput, {
      props: { label: 'R', 'data-testid': 'code-field', 'aria-label': 'Verification code', title: 'Code' },
    });
    const input = getByLabelText('R') as HTMLInputElement;
    expect(input.getAttribute('data-testid')).toBe('code-field');
    expect(input.getAttribute('aria-label')).toBe('Verification code');
    expect(input.getAttribute('title')).toBe('Code');
  });

  it('rest cannot clobber component-managed wiring (describedby survives)', () => {
    const { getByLabelText } = render(TextInput, {
      props: { label: 'M', description: 'Six digits', 'data-x': '1' },
    });
    const input = getByLabelText('M') as HTMLInputElement;
    expect(input.getAttribute('data-x')).toBe('1');
    expect(input.getAttribute('aria-describedby')).toContain('-desc');
    expect(input.className).toContain('ax-field__input');
  });
});

describe('TextArea forwarding (0.2.1)', () => {
  it('lands inputmode / autocapitalize / enterkeyhint / minlength on the <textarea>', () => {
    const { getByLabelText } = render(TextArea, {
      props: {
        label: 'Bio', inputmode: 'text', autocapitalize: 'sentences',
        enterkeyhint: 'enter', minlength: 10,
      },
    });
    const ta = getByLabelText('Bio') as HTMLTextAreaElement;
    expect(ta.getAttribute('inputmode')).toBe('text');
    expect(ta.getAttribute('autocapitalize')).toBe('sentences');
    expect(ta.getAttribute('enterkeyhint')).toBe('enter');
    expect(ta.getAttribute('minlength')).toBe('10');
    expect(ta.minLength).toBe(10);
  });

  it('htmlMaxLength still maps to the native maxlength attribute + property', () => {
    const { getByLabelText } = render(TextArea, { props: { label: 'Bio', htmlMaxLength: 280 } });
    const ta = getByLabelText('Bio') as HTMLTextAreaElement;
    expect(ta.getAttribute('maxlength')).toBe('280');
    expect(ta.maxLength).toBe(280);
  });

  it('fires onfocus / onblur / onpaste handlers', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const onpaste = vi.fn();
    const { getByLabelText } = render(TextArea, { props: { label: 'Bio', onfocus, onblur, onpaste } });
    const ta = getByLabelText('Bio');
    await fireEvent.focus(ta);
    await fireEvent.blur(ta);
    await fireEvent.paste(ta);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
    expect(onpaste).toHaveBeenCalledTimes(1);
  });

  it('rest props land on the textarea; hasAutoFocus renders autofocus', () => {
    const { getByLabelText } = render(TextArea, {
      props: { label: 'Bio', 'data-testid': 'bio', wrap: 'soft', hasAutoFocus: true },
    });
    const ta = getByLabelText('Bio') as HTMLTextAreaElement;
    expect(ta.getAttribute('data-testid')).toBe('bio');
    expect(ta.getAttribute('wrap')).toBe('soft');
    expect(ta.hasAttribute('autofocus')).toBe(true);
  });
});

describe('Selector forwarding (0.2.1)', () => {
  const opts = ['Red', 'Blue'];

  it('form lands on the hidden value input (the submitting element)', () => {
    const { container } = render(Selector, {
      props: { label: 'Colour', options: opts, name: 'colour', form: 'prefs-form' },
    });
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden).toBeTruthy();
    expect(hidden.getAttribute('form')).toBe('prefs-form');
    expect(hidden.name).toBe('colour');
  });

  it('fires onfocus / onblur on the trigger', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const { getByRole } = render(Selector, {
      props: { label: 'Colour', options: opts, onfocus, onblur },
    });
    const trigger = getByRole('combobox');
    await fireEvent.focus(trigger);
    await fireEvent.blur(trigger);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
  });

  it('rest props (id, data-*) land on the trigger button', () => {
    const { getByRole } = render(Selector, {
      props: { label: 'Colour', options: opts, id: 'colour-trigger', 'data-testid': 'colour' },
    });
    const trigger = getByRole('combobox');
    expect(trigger.getAttribute('id')).toBe('colour-trigger');
    expect(trigger.getAttribute('data-testid')).toBe('colour');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox'); // managed wiring intact
  });
});

describe('CheckboxInput forwarding (0.2.1)', () => {
  it('value + form land on the checkbox input', () => {
    const { getByRole } = render(CheckboxInput, {
      props: { label: 'Agree', name: 'agree', value: 'yes', form: 'signup-form' },
    });
    const box = getByRole('checkbox') as HTMLInputElement;
    expect(box.getAttribute('value')).toBe('yes');
    expect(box.getAttribute('form')).toBe('signup-form');
    expect(box.name).toBe('agree');
  });

  it('a checked box submits its value under its name via FormData', () => {
    const { getByRole } = render(CheckboxInput, {
      props: { label: 'Agree', name: 'agree', value: 'yes', checked: true, form: 'fd-form' },
    });
    const formEl = document.createElement('form');
    formEl.id = 'fd-form';
    document.body.appendChild(formEl);
    const data = new FormData(formEl);
    expect(data.get('agree')).toBe('yes');
    formEl.remove();
    expect(getByRole('checkbox')).toBeTruthy();
  });

  it('fires onfocus / onblur; rest props land on the input', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const { getByRole } = render(CheckboxInput, {
      props: { label: 'Agree', onfocus, onblur, 'data-testid': 'agree-box' },
    });
    const box = getByRole('checkbox') as HTMLInputElement;
    expect(box.getAttribute('data-testid')).toBe('agree-box');
    await fireEvent.focus(box);
    await fireEvent.blur(box);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
  });
});

describe('RadioList forwarding (0.2.1)', () => {
  const options = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ];

  it('form lands on every radio input', () => {
    const { getAllByRole } = render(RadioList, {
      props: { label: 'Pick', options, name: 'pick', form: 'survey-form' },
    });
    const radios = getAllByRole('radio') as HTMLInputElement[];
    expect(radios).toHaveLength(2);
    for (const r of radios) expect(r.getAttribute('form')).toBe('survey-form');
  });

  it('rest props (id, data-*) land on the fieldset', () => {
    const { container } = render(RadioList, {
      props: { label: 'Pick', options, id: 'pick-group', 'data-testid': 'pick' },
    });
    const fs = container.querySelector('fieldset') as HTMLFieldSetElement;
    expect(fs.getAttribute('id')).toBe('pick-group');
    expect(fs.getAttribute('data-testid')).toBe('pick');
  });

  it('fires onfocus / onblur on the radio inputs', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const { getAllByRole } = render(RadioList, {
      props: { label: 'Pick', options, onfocus, onblur },
    });
    const first = getAllByRole('radio')[0];
    await fireEvent.focus(first);
    await fireEvent.blur(first);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
  });
});

describe('Switch forwarding (0.2.1)', () => {
  it('value + form + required land on the switch input', () => {
    const { getByRole } = render(Switch, {
      props: { label: 'Alerts', name: 'alerts', value: 'on-value', form: 'prefs', isRequired: true },
    });
    const sw = getByRole('switch') as HTMLInputElement;
    expect(sw.getAttribute('value')).toBe('on-value');
    expect(sw.getAttribute('form')).toBe('prefs');
    expect(sw.hasAttribute('required')).toBe(true);
    expect(sw.name).toBe('alerts');
  });

  it('fires onfocus / onblur; rest props land on the input', async () => {
    const onfocus = vi.fn();
    const onblur = vi.fn();
    const { getByRole } = render(Switch, {
      props: { label: 'Alerts', onfocus, onblur, 'data-testid': 'alerts-switch' },
    });
    const sw = getByRole('switch') as HTMLInputElement;
    expect(sw.getAttribute('data-testid')).toBe('alerts-switch');
    await fireEvent.focus(sw);
    await fireEvent.blur(sw);
    expect(onfocus).toHaveBeenCalledTimes(1);
    expect(onblur).toHaveBeenCalledTimes(1);
  });
});

describe('Button forwarding (0.2.1)', () => {
  const kids = createRawSnippet(() => ({ render: () => '<span>Go</span>' }));

  it('button mode: name / value / form land on the <button>', () => {
    const { getByRole } = render(Button, {
      props: { name: 'action', value: 'save', form: 'edit-form', children: kids },
    });
    const btn = getByRole('button') as HTMLButtonElement;
    expect(btn.name).toBe('action');
    expect(btn.getAttribute('value')).toBe('save');
    expect(btn.getAttribute('form')).toBe('edit-form');
  });

  it('link mode: rest props now land on the <a> (were silently dropped)', () => {
    const { getByRole } = render(Button, {
      props: {
        href: 'https://example.com', id: 'cta-link', 'data-testid': 'cta',
        'aria-label': 'Call to action', children: kids,
      },
    });
    const a = getByRole('link') as HTMLAnchorElement;
    expect(a.getAttribute('id')).toBe('cta-link');
    expect(a.getAttribute('data-testid')).toBe('cta');
    expect(a.getAttribute('aria-label')).toBe('Call to action');
    expect(a.getAttribute('href')).toBe('https://example.com');
  });
});
