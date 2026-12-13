<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  // Astryx TextInput (spec: TextInput.doc.mjs in @astryxdesign/core).
  // The label is ALWAYS rendered (spec) — isLabelHidden only hides it
  // visually. Enter handling is IME-safe: an Enter that confirms a CJK
  // composition candidate (isComposing / keyCode 229) never fires onEnter.
  // Native forwarding (0.2.1): the standard <input> attributes a real field
  // needs (inputmode, pattern, maxlength, …) are named props, and any other
  // input attribute (data-*, aria-label, title, …) flows through `...rest`
  // onto the <input>. Attributes the component manages itself (value, id,
  // class, oninput/onkeydown, aria-describedby/aria-invalid) are excluded
  // from rest so the spread can never clobber them.
  let {
    label,
    value = $bindable(''),
    placeholder,
    description,
    error,
    isLabelHidden = false,
    isDisabled = false,
    isReadOnly = false,
    isRequired = false,
    isOptional = false,
    hasClear = false,
    hasSpellCheck = true,
    hasAutoFocus = false,
    type = 'text',
    name,
    autocomplete,
    autocapitalize,
    inputmode,
    pattern,
    maxlength,
    minlength,
    enterkeyhint,
    onEnter,
    onchange,
    onblur,
    onfocus,
    class: className = '',
    ...rest
  }: {
    label: string;
    value?: string;
    placeholder?: string;
    description?: string;
    error?: string;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    hasClear?: boolean;
    hasSpellCheck?: boolean;
    hasAutoFocus?: boolean;
    type?: string;
    name?: string;
    autocomplete?: string;
    autocapitalize?: HTMLInputAttributes['autocapitalize'];
    inputmode?: HTMLInputAttributes['inputmode'];
    pattern?: string;
    maxlength?: number;
    minlength?: number;
    enterkeyhint?: HTMLInputAttributes['enterkeyhint'];
    onEnter?: () => void;
    onchange?: (value: string) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
  } & Omit<
    HTMLInputAttributes,
    | 'value' | 'id' | 'class' | 'type' | 'name' | 'autocomplete' | 'autocapitalize'
    | 'inputmode' | 'pattern' | 'maxlength' | 'minlength' | 'enterkeyhint'
    | 'placeholder' | 'disabled' | 'readonly' | 'required' | 'spellcheck'
    | 'autofocus' | 'oninput' | 'onkeydown' | 'onchange' | 'onblur' | 'onfocus'
    | 'aria-describedby' | 'aria-invalid'
  > = $props();

  const uid = $props.id();
  const inputId = `${uid}-input`;
  const descId = `${uid}-desc`;
  const errorId = `${uid}-error`;
  const describedBy = $derived(
    [description ? descId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined,
  );

  function handleKeydown(e: KeyboardEvent) {
    if (e.key !== 'Enter') return;
    // IME guard: composition-confirming Enter must not submit.
    if (e.isComposing || e.keyCode === 229) return;
    onEnter?.();
  }

  function handleInput(e: Event) {
    value = (e.currentTarget as HTMLInputElement).value;
    onchange?.(value);
  }

  function clear() {
    value = '';
    onchange?.('');
  }
</script>

<div class="ax-field {className}">
  <label class="ax-field__label" class:ax-visually-hidden={isLabelHidden} for={inputId}>
    {label}
    {#if isOptional}<span class="ax-field__optional">(optional)</span>{/if}
  </label>

  <div class="ax-field__control">
    <input
      {...rest}
      id={inputId}
      class="ax-field__input"
      class:ax-field__input--error={!!error}
      {type}
      {name}
      autocomplete={autocomplete as HTMLInputAttributes['autocomplete']}
      {autocapitalize}
      {inputmode}
      {pattern}
      {maxlength}
      {minlength}
      {enterkeyhint}
      spellcheck={hasSpellCheck}
      autofocus={hasAutoFocus || undefined}
      {placeholder}
      {value}
      disabled={isDisabled}
      readonly={isReadOnly}
      required={isRequired}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      oninput={handleInput}
      onkeydown={handleKeydown}
      {onblur}
      {onfocus}
    />
    {#if hasClear && value && !isDisabled && !isReadOnly}
      <button type="button" class="ax-field__clear" aria-label="Clear" onclick={clear}>×</button>
    {/if}
  </div>

  {#if description}
    <p class="ax-field__description" id={descId}>{description}</p>
  {/if}
  {#if error}
    <p class="ax-field__error" id={errorId} role="alert">{error}</p>
  {/if}
</div>

<style>
  /* NO STRETCH: the field is a fluid column capped at 100%; the input's
     height is fixed and its text scrolls inside, never resizing the field. */
  .ax-field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    font-family: var(--font-family-body);
  }
  .ax-field__label {
    font-size: var(--text-label-size, 0.875rem);
    font-weight: var(--text-label-weight, 500);
    line-height: var(--text-label-leading, 1.4286);
    color: var(--color-text-primary);
  }
  .ax-field__optional {
    color: var(--color-text-secondary);
    font-weight: 400;
  }
  .ax-field__control {
    position: relative;
    display: flex;
    min-width: 0;
  }
  .ax-field__input {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 2.75rem;
    padding-inline: 0.75rem;
    background: var(--color-background-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-element, 0.5rem);
    color: var(--color-text-primary);
    font: inherit;
    font-size: var(--text-body-size, 0.875rem);
  }
  .ax-field__input::placeholder {
    color: var(--color-text-secondary);
  }
  .ax-field__input:hover:not(:disabled) {
    border-color: var(--color-border-emphasized);
  }
  .ax-field__input:focus {
    outline: 2px solid var(--color-accent);
    outline-offset: -1px;
    border-color: var(--color-accent);
  }
  .ax-field__input--error {
    border-color: var(--color-border-error);
  }
  .ax-field__input--error:focus {
    outline-color: var(--color-error);
    border-color: var(--color-border-error);
  }
  .ax-field__input:disabled {
    color: var(--color-text-disabled);
    background: var(--color-background-muted);
    cursor: not-allowed;
  }
  .ax-field__clear {
    position: absolute;
    inset-inline-end: 0.375rem;
    top: 50%;
    translate: 0 -50%;
    width: 2rem;
    height: 2rem;
    border: none;
    border-radius: var(--radius-full, 999px);
    background: transparent;
    color: var(--color-icon-secondary);
    font-size: 1.125rem;
    line-height: 1;
    cursor: pointer;
  }
  .ax-field__clear:hover {
    background: var(--color-overlay-hover);
  }
  .ax-field__description {
    margin: 0;
    font-size: var(--text-supporting-size, 0.8125rem);
    line-height: var(--text-supporting-leading, 1.4);
    color: var(--color-text-secondary);
  }
  .ax-field__error {
    margin: 0;
    font-size: var(--text-supporting-size, 0.8125rem);
    line-height: var(--text-supporting-leading, 1.4);
    color: var(--color-error);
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
