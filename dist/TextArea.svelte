<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';

  // Astryx TextArea (spec: TextArea.doc.mjs). Mirrors TextInput's field
  // anatomy. maxLength is the spec's SOFT counter of user-perceived
  // characters (graphemes via Intl.Segmenter, fallback .length): it does
  // not truncate; over-limit turns the counter to the error colour and
  // announces via aria-live. htmlMaxLength is the native hard limit.
  // Native forwarding (0.2.1): inputmode/autocapitalize/enterkeyhint/
  // minlength and onblur/onfocus/onpaste are named props; any other
  // textarea attribute flows through `...rest` onto the <textarea>.
  // Component-managed attributes (value, id, class, oninput,
  // aria-describedby/aria-invalid/aria-required) are excluded from rest.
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
    rows = 3,
    maxLength,
    htmlMaxLength,
    hasSpellCheck = true,
    hasAutoFocus = false,
    name,
    autocomplete,
    autocapitalize,
    inputmode,
    minlength,
    enterkeyhint,
    onchange,
    onblur,
    onfocus,
    onpaste,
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
    rows?: number;
    maxLength?: number;
    htmlMaxLength?: number;
    hasSpellCheck?: boolean;
    hasAutoFocus?: boolean;
    name?: string;
    autocomplete?: string;
    autocapitalize?: HTMLTextareaAttributes['autocapitalize'];
    inputmode?: HTMLTextareaAttributes['inputmode'];
    minlength?: number;
    enterkeyhint?: HTMLTextareaAttributes['enterkeyhint'];
    onchange?: (value: string) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    onpaste?: (e: ClipboardEvent) => void;
    class?: string;
  } & Omit<
    HTMLTextareaAttributes,
    | 'value' | 'id' | 'class' | 'name' | 'autocomplete' | 'autocapitalize'
    | 'inputmode' | 'minlength' | 'enterkeyhint' | 'placeholder' | 'rows'
    | 'maxlength' | 'spellcheck' | 'autofocus' | 'disabled' | 'readonly'
    | 'required' | 'oninput' | 'onchange' | 'onblur' | 'onfocus' | 'onpaste'
    | 'aria-describedby' | 'aria-invalid' | 'aria-required'
  > = $props();

  const uid = $props.id();
  const inputId = `${uid}-input`;
  const descId = `${uid}-desc`;
  const errorId = `${uid}-error`;
  const countId = `${uid}-count`;
  const describedBy = $derived(
    [description ? descId : null, error ? errorId : null, maxLength != null ? countId : null].filter(Boolean).join(' ') || undefined,
  );

  function countGraphemes(s: string): number {
    try {
      const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return [...seg.segment(s)].length;
    } catch { return s.length; }
  }
  const count = $derived(countGraphemes(value));
  const over = $derived(maxLength != null && count > maxLength);

  function handleInput(e: Event) {
    value = (e.currentTarget as HTMLTextAreaElement).value;
    onchange?.(value);
  }
</script>

<div class="ax-field {className}">
  <label class="ax-field__label" class:ax-visually-hidden={isLabelHidden} for={inputId}>
    {label}{#if isOptional}<span class="ax-field__optional"> (optional)</span>{/if}
  </label>
  <div class="ax-field__control">
    <textarea
      {...rest}
      id={inputId}
      class="ax-field__textarea"
      class:ax-field__textarea--error={!!error || over}
      {name}
      autocomplete={autocomplete as HTMLTextareaAttributes['autocomplete']}
      {autocapitalize}
      {inputmode}
      {minlength}
      {enterkeyhint}
      {placeholder}
      {rows}
      maxlength={htmlMaxLength}
      spellcheck={hasSpellCheck}
      autofocus={hasAutoFocus || undefined}
      disabled={isDisabled}
      readonly={isReadOnly}
      required={isRequired}
      aria-required={isRequired || undefined}
      aria-invalid={error || over ? true : undefined}
      aria-describedby={describedBy}
      oninput={handleInput}
      {onblur}
      {onfocus}
      {onpaste}
    >{value}</textarea>
    {#if maxLength != null}
      <span class="ax-field__counter" class:ax-field__counter--over={over} id={countId} aria-live="polite">{count}/{maxLength}</span>
    {/if}
  </div>
  {#if description}<p class="ax-field__description" id={descId}>{description}</p>{/if}
  {#if error}<p class="ax-field__error" id={errorId} role="alert">{error}</p>{/if}
</div>

<style>
  .ax-field { display: flex; flex-direction: column; gap: 0.375rem; width: 100%; max-width: 100%; min-width: 0; font-family: var(--font-family-body); }
  .ax-field__label { font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); line-height: var(--text-label-leading, 1.4286); color: var(--color-text-primary); }
  .ax-field__optional { color: var(--color-text-secondary); font-weight: 400; }
  .ax-field__control { position: relative; display: flex; min-width: 0; }
  .ax-field__textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0.625rem 0.75rem; resize: vertical;
    background: var(--color-background-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-element, 0.5rem); color: var(--color-text-primary);
    font: inherit; font-size: var(--text-body-size, 0.875rem); line-height: var(--text-body-leading, 1.5);
  }
  .ax-field__textarea::placeholder { color: var(--color-text-secondary); }
  .ax-field__textarea:hover:not(:disabled) { border-color: var(--color-border-emphasized); }
  .ax-field__textarea:focus { outline: 2px solid var(--color-accent); outline-offset: -1px; border-color: var(--color-accent); }
  .ax-field__textarea--error { border-color: var(--color-border-error); }
  .ax-field__textarea:disabled { color: var(--color-text-disabled); background: var(--color-background-muted); cursor: not-allowed; }
  .ax-field__counter { position: absolute; inset-inline-end: 0.5rem; bottom: 0.375rem; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); pointer-events: none; }
  .ax-field__counter--over { color: var(--color-error); font-weight: 600; }
  .ax-field__description { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-field__error { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-error); }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
