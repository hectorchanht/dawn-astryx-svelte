<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  // Astryx CheckboxInput (spec: CheckboxInput.doc.mjs). Label always
  // rendered; real checkbox input; fixed 20px box (NO STRETCH).
  // Spec's onChange(checked, event) -> house onchange(checked) callback
  // plus bind:checked (Switch precedent). changeAction/isLoading/
  // disabledMessage/labelIcon are not ported (async-action + tooltip
  // infrastructure); isLoading is accepted as a visual spinner state.
  // Native forwarding (0.2.1): value (the submitted form value, spec's
  // `value`) and form are named props, onblur/onfocus forward to the
  // input, and any other input attribute flows through `...rest`.
  // Component-managed attributes (type, checked, indeterminate, disabled,
  // required, onchange, aria-describedby) are excluded from rest.
  let {
    label,
    checked = $bindable(false),
    indeterminate = false,
    isLabelHidden = false,
    isDisabled = false,
    isReadOnly = false,
    isRequired = false,
    isOptional = false,
    isLoading = false,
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
    indeterminate?: boolean;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    isLoading?: boolean;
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
    | 'type' | 'checked' | 'indeterminate' | 'disabled' | 'required' | 'name'
    | 'value' | 'form' | 'class' | 'onchange' | 'onblur' | 'onfocus'
    | 'aria-describedby'
  > = $props();

  const uid = $props.id();
  const descId = `${uid}-desc`;

  function handleChange(e: Event) {
    if (isReadOnly || isLoading) { (e.currentTarget as HTMLInputElement).checked = checked; return; }
    checked = (e.currentTarget as HTMLInputElement).checked;
    onchange?.(checked);
  }
</script>

<div class="ax-checkbox {className}">
  <label class="ax-checkbox__row">
    <span class="ax-checkbox__control">
      <input
        {...rest}
        type="checkbox"
        class="ax-checkbox__input"
        {name}
        {value}
        {form}
        {checked}
        {indeterminate}
        disabled={isDisabled}
        required={isRequired}
        aria-describedby={description ? descId : undefined}
        onchange={handleChange}
        {onblur}
        {onfocus}
      />
      <span class="ax-checkbox__box" aria-hidden="true">
        {#if isLoading}<span class="ax-checkbox__spinner"></span>{/if}
      </span>
    </span>
    <span class="ax-checkbox__label" class:ax-visually-hidden={isLabelHidden}>
      {label}{#if isOptional}<span class="ax-checkbox__optional"> (optional)</span>{/if}
    </span>
  </label>
  {#if description}<p class="ax-checkbox__description" id={descId}>{description}</p>{/if}
</div>

<style>
  .ax-checkbox { font-family: var(--font-family-body); min-width: 0; }
  .ax-checkbox__row { display: inline-flex; align-items: flex-start; gap: 0.625rem; min-width: 0; max-width: 100%; cursor: pointer; }
  .ax-checkbox__control { position: relative; flex: none; width: 1.25rem; height: 1.25rem; margin-top: 0.125rem; }
  .ax-checkbox__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
  .ax-checkbox__input:disabled { cursor: not-allowed; }
  .ax-checkbox__box {
    position: absolute; inset: 0; border-radius: 0.25rem; pointer-events: none;
    border: 1.5px solid var(--color-border-emphasized); background: var(--color-background-surface);
    display: flex; align-items: center; justify-content: center;
  }
  .ax-checkbox__input:checked + .ax-checkbox__box,
  .ax-checkbox__input:indeterminate + .ax-checkbox__box { background: var(--color-accent); border-color: var(--color-accent); }
  .ax-checkbox__input:checked + .ax-checkbox__box::after {
    content: ''; width: 0.375rem; height: 0.625rem; margin-top: -0.125rem;
    border: solid var(--color-on-accent); border-width: 0 2px 2px 0; transform: rotate(45deg);
  }
  .ax-checkbox__input:indeterminate + .ax-checkbox__box::after {
    content: ''; width: 0.625rem; height: 2px; background: var(--color-on-accent);
  }
  .ax-checkbox__input:focus-visible + .ax-checkbox__box { outline: 2px solid var(--color-accent); outline-offset: 2px; }
  .ax-checkbox__input:disabled + .ax-checkbox__box { opacity: 0.5; }
  .ax-checkbox__spinner { width: 0.75rem; height: 0.75rem; border-radius: var(--radius-full, 999px); border: 2px solid var(--color-accent); border-top-color: transparent; animation: ax-cb-spin 0.7s linear infinite; }
  @keyframes ax-cb-spin { to { transform: rotate(360deg); } }
  .ax-checkbox__label { min-width: 0; font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); color: var(--color-text-primary); }
  .ax-checkbox__optional { color: var(--color-text-secondary); font-weight: 400; }
  .ax-checkbox__description { margin: 0.25rem 0 0 1.875rem; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
