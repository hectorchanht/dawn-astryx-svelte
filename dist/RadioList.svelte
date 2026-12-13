<script lang="ts" module>
  export interface RadioOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import type { HTMLFieldsetAttributes } from 'svelte/elements';

  // Astryx RadioList + RadioListItem (specs: RadioList.doc.mjs,
  // RadioListItem.doc.mjs). Array API following the house Tabs precedent
  // (items as data, not child components). Real radio inputs sharing one
  // name; group label always rendered (visually hidden on request).
  // Native forwarding (0.2.1): form is applied to every radio input (the
  // native way to own radios from outside a <form>), onfocus/onblur
  // forward to every radio input, and any other fieldset attribute
  // (data-*, id, aria-*) flows through `...rest` onto the <fieldset>.
  // Component-managed attributes (class, aria-describedby) are excluded.
  let {
    label,
    options,
    value = $bindable(''),
    isLabelHidden = false,
    isDisabled = false,
    isRequired = false,
    isOptional = false,
    description,
    error,
    name,
    form,
    onchange,
    onblur,
    onfocus,
    class: className = '',
    ...rest
  }: {
    label: string;
    options: RadioOption[];
    value?: string;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    description?: string;
    error?: string;
    name?: string;
    form?: string;
    onchange?: (value: string) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
  } & Omit<HTMLFieldsetAttributes, 'class' | 'aria-describedby'> = $props();

  const uid = $props.id();
  const groupName = $derived(name ?? `${uid}-name`);
  const descId = `${uid}-desc`;
  const errorId = `${uid}-error`;

  function handleChange(v: string) { value = v; onchange?.(v); }
</script>

<fieldset {...rest} class="ax-radio {className}" aria-describedby={[description ? descId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined}>
  <legend class="ax-radio__label" class:ax-visually-hidden={isLabelHidden}>
    {label}{#if isOptional}<span class="ax-radio__optional"> (optional)</span>{/if}
  </legend>
  {#if description}<p class="ax-radio__description" id={descId}>{description}</p>{/if}
  <div class="ax-radio__list" role="presentation">
    {#each options as opt (opt.value)}
      <label class="ax-radio__row" class:ax-radio__row--disabled={isDisabled || opt.disabled}>
        <span class="ax-radio__control">
          <input
            type="radio"
            class="ax-radio__input"
            name={groupName}
            value={opt.value}
            {form}
            checked={value === opt.value}
            disabled={isDisabled || opt.disabled}
            required={isRequired}
            onchange={() => handleChange(opt.value)}
            {onblur}
            {onfocus}
          />
          <span class="ax-radio__circle" aria-hidden="true"></span>
        </span>
        <span class="ax-radio__text">
          <span class="ax-radio__item-label">{opt.label}</span>
          {#if opt.description}<span class="ax-radio__item-desc">{opt.description}</span>{/if}
        </span>
      </label>
    {/each}
  </div>
  {#if error}<p class="ax-radio__error" id={errorId} role="alert">{error}</p>{/if}
</fieldset>

<style>
  .ax-radio { border: none; margin: 0; padding: 0; font-family: var(--font-family-body); min-width: 0; }
  .ax-radio__label { font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); color: var(--color-text-primary); padding: 0; margin-bottom: 0.375rem; }
  .ax-radio__optional { color: var(--color-text-secondary); font-weight: 400; }
  .ax-radio__description { margin: 0 0 0.5rem; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-radio__list { display: flex; flex-direction: column; gap: 0.625rem; }
  .ax-radio__row { display: inline-flex; align-items: flex-start; gap: 0.625rem; min-width: 0; max-width: 100%; cursor: pointer; }
  .ax-radio__row--disabled { cursor: not-allowed; opacity: 0.6; }
  .ax-radio__control { position: relative; flex: none; width: 1.25rem; height: 1.25rem; margin-top: 0.125rem; }
  .ax-radio__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
  .ax-radio__circle { position: absolute; inset: 0; border-radius: var(--radius-full, 999px); border: 1.5px solid var(--color-border-emphasized); background: var(--color-background-surface); pointer-events: none; display: flex; align-items: center; justify-content: center; }
  .ax-radio__input:checked + .ax-radio__circle { border-color: var(--color-accent); }
  .ax-radio__input:checked + .ax-radio__circle::after { content: ''; width: 0.625rem; height: 0.625rem; border-radius: var(--radius-full, 999px); background: var(--color-accent); }
  .ax-radio__input:focus-visible + .ax-radio__circle { outline: 2px solid var(--color-accent); outline-offset: 2px; }
  .ax-radio__text { display: flex; flex-direction: column; min-width: 0; }
  .ax-radio__item-label { font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); color: var(--color-text-primary); }
  .ax-radio__item-desc { font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-radio__error { margin: 0.375rem 0 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-error); }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
