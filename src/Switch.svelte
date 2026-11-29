<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  // Astryx Switch (spec: Switch.doc.mjs in @astryxdesign/core): a real
  // checkbox input carrying role="switch", with the label/description
  // arrangement from the spec. Track geometry is fixed (NO STRETCH).
  // Native forwarding (0.2.1): value (the submitted form value, spec's
  // `value`), form and isRequired -> required are named props (the spec
  // carries isRequired + onBlur/onFocus), onblur/onfocus forward to the
  // input, and any other input attribute flows through `...rest`.
  // Component-managed attributes (type, role, checked, disabled,
  // aria-checked, onchange, aria-describedby) are excluded from rest.
  let {
    label,
    checked = $bindable(false),
    isDisabled = false,
    isRequired = false,
    isLabelHidden = false,
    description,
    name,
    value,
    form,
    onchange,
    onblur,
    onfocus,
    class: className = '',
    ...rest
  }: {
    label: string;
    checked?: boolean;
    isDisabled?: boolean;
    isRequired?: boolean;
    isLabelHidden?: boolean;
    description?: string;
    name?: string;
    value?: string;
    form?: string;
    onchange?: (checked: boolean) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
  } & Omit<
    HTMLInputAttributes,
    | 'type' | 'role' | 'checked' | 'disabled' | 'required' | 'name' | 'value'
    | 'form' | 'class' | 'onchange' | 'onblur' | 'onfocus' | 'aria-checked'
    | 'aria-describedby'
  > = $props();

  const uid = $props.id();
  const descId = `${uid}-desc`;

  function handleChange(e: Event) {
    checked = (e.currentTarget as HTMLInputElement).checked;
    onchange?.(checked);
  }
</script>

<div class="ax-switch {className}">
  <label class="ax-switch__row">
    <span class="ax-switch__control">
      <input
        {...rest}
        type="checkbox"
        role="switch"
        class="ax-switch__input"
        {name}
        {value}
        {form}
        {checked}
        disabled={isDisabled}
        required={isRequired}
        aria-checked={checked}
        aria-describedby={description ? descId : undefined}
        onchange={handleChange}
        {onblur}
        {onfocus}
      />
      <span class="ax-switch__track" aria-hidden="true">
        <span class="ax-switch__thumb"></span>
      </span>
    </span>
    <span class="ax-switch__label" class:ax-visually-hidden={isLabelHidden}>{label}</span>
  </label>
  {#if description}
    <p class="ax-switch__description" id={descId}>{description}</p>
  {/if}
</div>

<style>
  .ax-switch {
    font-family: var(--font-family-body);
    min-width: 0;
  }
  .ax-switch__row {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    max-width: 100%;
    cursor: pointer;
  }
  .ax-switch__control {
    position: relative;
    flex: none;
    width: 2.75rem;
    height: 1.5rem;
  }
  .ax-switch__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  .ax-switch__input:disabled {
    cursor: not-allowed;
  }
  /* Fixed 44x24 track; the thumb travels a fixed 20px. Content can never
     resize the control (NO STRETCH). */
  .ax-switch__track {
    position: absolute;
    inset: 0;
    border-radius: var(--radius-full, 999px);
    background: var(--color-border-emphasized);
    transition: background-color var(--duration-fast, 120ms) ease;
    pointer-events: none;
  }
  .ax-switch__thumb {
    position: absolute;
    top: 0.125rem;
    inset-inline-start: 0.125rem;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: var(--radius-full, 999px);
    background: var(--color-on-dark, #fff);
    box-shadow: var(--shadow-low);
    transition: translate var(--duration-fast, 120ms) ease;
  }
  .ax-switch__input:checked + .ax-switch__track {
    background: var(--color-accent);
  }
  .ax-switch__input:checked + .ax-switch__track .ax-switch__thumb {
    translate: 1.25rem 0;
  }
  .ax-switch__input:focus-visible + .ax-switch__track {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
  .ax-switch__input:disabled + .ax-switch__track {
    opacity: 0.5;
  }
  .ax-switch__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--text-label-size, 0.875rem);
    font-weight: var(--text-label-weight, 500);
    color: var(--color-text-primary);
  }
  .ax-switch__description {
    margin: 0.25rem 0 0 3.5rem;
    font-size: var(--text-supporting-size, 0.8125rem);
    color: var(--color-text-secondary);
  }
  .ax-visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
