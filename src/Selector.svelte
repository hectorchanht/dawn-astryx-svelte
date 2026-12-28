<script lang="ts" module>
  export interface SelectorOptionData {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }
  export type SelectorOption =
    | string
    | SelectorOptionData
    | { type: 'divider' }
    | { type: 'section'; title: string; options: (string | SelectorOptionData)[] };
</script>

<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import { floatAt } from './float.js';
  import { DEFAULT_LAYER_OPTIONS, cssInput } from './options.js';

  // Astryx Selector (spec: Selector.doc.mjs + SelectorOption.doc.mjs).
  // WAI-ARIA combobox: button trigger (aria-haspopup=listbox), listbox
  // popup, ArrowUp/Down + Home/End + Enter/Space + Esc, hasSearch filter
  // with polite live-region result announcements. value/onChange ->
  // bind:value (string | null) + onchange callback (house precedent).
  // Not ported: renderOption/renderValue custom renderers, changeAction.
  // Native forwarding (0.2.1): the trigger is a real <button>, so form
  // ownership lands on the hidden value input (the element that actually
  // submits), onfocus/onblur (spec: onFocus) forward to the trigger, and
  // any other button attribute flows through `...rest` onto the trigger.
  // Component-managed attributes (type, class, role, the aria-* combobox
  // wiring, disabled, onclick, onkeydown) are excluded from rest.
  let {
    label,
    options,
    value = $bindable(null),
    placeholder = 'Select…',
    description,
    error,
    isLabelHidden = false,
    isDisabled = false,
    isReadOnly = false,
    isRequired = false,
    isOptional = false,
    hasClear = false,
    hasSearch = false,
    searchPlaceholder = 'Search…',
    emptyText = 'No options',
    emptySearchText = 'No results found',
    isDefaultOpen = false,
    name,
    form,
    onchange,
    onblur,
    onfocus,
    class: className = '',
    ...rest
  }: {
    label: string;
    options: SelectorOption[];
    value?: string | null;
    placeholder?: string;
    description?: string;
    error?: string;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isOptional?: boolean;
    hasClear?: boolean;
    hasSearch?: boolean;
    searchPlaceholder?: string;
    emptyText?: string;
    emptySearchText?: string;
    isDefaultOpen?: boolean;
    name?: string;
    form?: string;
    onchange?: (value: string | null) => void;
    onblur?: (e: FocusEvent) => void;
    onfocus?: (e: FocusEvent) => void;
    class?: string;
  } & Omit<
    HTMLButtonAttributes,
    | 'type' | 'class' | 'role' | 'disabled' | 'onclick' | 'onkeydown'
    | 'onblur' | 'onfocus' | 'aria-haspopup' | 'aria-expanded' | 'aria-controls'
    | 'aria-labelledby' | 'aria-activedescendant' | 'aria-required'
    | 'aria-readonly' | 'aria-invalid' | 'aria-describedby'
  > = $props();

  const uid = $props.id();
  const labelId = `${uid}-label`;
  const listId = `${uid}-list`;
  const descId = `${uid}-desc`;
  const errorId = `${uid}-error`;

  type Flat =
    | { kind: 'option'; opt: SelectorOptionData }
    | { kind: 'divider' }
    | { kind: 'section'; title: string };
  function normalize(o: string | SelectorOptionData): SelectorOptionData {
    return typeof o === 'string' ? { value: o, label: o } : o;
  }
  const flat = $derived.by<Flat[]>(() => {
    const out: Flat[] = [];
    for (const o of options) {
      if (typeof o === 'object' && 'type' in o && o.type === 'divider') out.push({ kind: 'divider' });
      else if (typeof o === 'object' && 'type' in o && o.type === 'section') {
        out.push({ kind: 'section', title: o.title });
        for (const sub of o.options) out.push({ kind: 'option', opt: normalize(sub) });
      } else out.push({ kind: 'option', opt: normalize(o as string | SelectorOptionData) });
    }
    return out;
  });
  const selectable = $derived(flat.filter((f): f is Extract<Flat, { kind: 'option' }> => f.kind === 'option'));
  const selected = $derived(selectable.find((f) => f.opt.value === value)?.opt ?? null);

  let open = $state(isDefaultOpen);
  let query = $state('');
  let activeValue = $state<string | null>(null);
  let triggerEl: HTMLButtonElement | undefined = $state();
  let searchEl: HTMLInputElement | undefined = $state();
  let wrapEl: HTMLDivElement | undefined = $state();
  let popupEl: HTMLDivElement | undefined = $state();

  const visible = $derived.by(() => {
    if (!hasSearch || !query) return flat;
    const q = query.toLowerCase();
    return flat.filter((f) => f.kind !== 'option' || f.opt.label.toLowerCase().includes(q) || f.opt.value.toLowerCase().includes(q));
  });
  const visibleOptions = $derived(visible.filter((f): f is Extract<Flat, { kind: 'option' }> => f.kind === 'option'));

  function openPopup() {
    if (isDisabled || isReadOnly) return;
    open = true;
    activeValue = value ?? visibleOptions.find((f) => !f.opt.disabled)?.opt.value ?? null;
    queueMicrotask(() => searchEl?.focus());
  }
  function closePopup(refocus = true) {
    open = false; query = '';
    if (refocus) triggerEl?.focus();
  }
  // A click outside closes the popup; focus stays where the user clicked.
  $effect(() => {
    if (!open) return;
    const onDown = (e: Event) => { if (wrapEl && !e.composedPath().includes(wrapEl)) closePopup(false); };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  });
  // The list is as wide as the trigger, so it keeps no free space at the view's edges.
  $effect(() => {
    if (open && triggerEl && popupEl) return floatAt(triggerEl, popupEl, { placement: 'bottom-start', gap: 4, edge: 0 });
  });
  function select(v: string | null) {
    value = v; onchange?.(v); closePopup();
  }
  function moveActive(dir: 1 | -1) {
    const enabled = visibleOptions.filter((f) => !f.opt.disabled);
    if (!enabled.length) return;
    const i = enabled.findIndex((f) => f.opt.value === activeValue);
    const next = enabled[(i + dir + enabled.length) % enabled.length] ?? enabled[0];
    activeValue = next.opt.value;
  }
  function onTriggerKeydown(e: KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openPopup(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closePopup(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
    else if (e.key === 'Home') { e.preventDefault(); activeValue = visibleOptions.find((f) => !f.opt.disabled)?.opt.value ?? null; }
    else if (e.key === 'End') { e.preventDefault(); const en = visibleOptions.filter((f) => !f.opt.disabled); activeValue = en[en.length - 1]?.opt.value ?? null; }
    else if ((e.key === 'Enter' || e.key === ' ') && activeValue != null) { e.preventDefault(); select(activeValue); }
  }
  function onSearchKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); moveActive(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Enter' && activeValue != null) { e.preventDefault(); select(activeValue); }
    else if (e.key === 'Escape') { e.preventDefault(); closePopup(); }
  }
</script>

<div class="ax-selector {className}" style:--_ax-z-dropdown={cssInput('--ax-z-dropdown', DEFAULT_LAYER_OPTIONS.dropdown)}>
  <span class="ax-selector__label" class:ax-visually-hidden={isLabelHidden} id={labelId}>
    {label}{#if isOptional}<span class="ax-selector__optional"> (optional)</span>{/if}
  </span>
  <div class="ax-selector__wrap" bind:this={wrapEl}>
    <button
      {...rest}
      type="button"
      bind:this={triggerEl}
      class="ax-selector__trigger"
      class:ax-selector__trigger--error={!!error}
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listId}
      aria-labelledby={labelId}
      aria-activedescendant={open && activeValue != null ? `${uid}-opt-${activeValue}` : undefined}
      aria-required={isRequired || undefined}
      aria-readonly={isReadOnly || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={[description ? descId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined}
      disabled={isDisabled}
      onclick={() => (open ? closePopup(false) : openPopup())}
      onkeydown={onTriggerKeydown}
      {onblur}
      {onfocus}
    >
      <span class="ax-selector__value" class:ax-selector__value--placeholder={!selected}>
        {selected ? selected.label : placeholder}
      </span>
      {#if hasClear && value != null && !isDisabled && !isReadOnly}
        <span
          class="ax-selector__clear"
          role="button"
          aria-label="Clear selection"
          tabindex="-1"
          onclick={(e) => { e.stopPropagation(); select(null); }}
          onkeydown={(e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(null); } }}
        >×</span>
      {/if}
      <span class="ax-selector__chevron" aria-hidden="true">▾</span>
    </button>
    {#if name}<input type="hidden" {name} {form} value={value ?? ''} />{/if}
    {#if open}
      <div class="ax-selector__popup" bind:this={popupEl}>
        {#if hasSearch}
          <input
            bind:this={searchEl}
            class="ax-selector__search"
            type="search"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            bind:value={query}
            onkeydown={onSearchKeydown}
          />
        {/if}
        <ul class="ax-selector__list" role="listbox" id={listId} aria-labelledby={labelId}>
          {#each visible as item}
            {#if item.kind === 'divider'}
              <li role="separator" class="ax-selector__divider"></li>
            {:else if item.kind === 'section'}
              <li role="presentation" class="ax-selector__section">{item.title}</li>
            {:else}
              <li
                id="{uid}-opt-{item.opt.value}"
                role="option"
                aria-selected={value === item.opt.value}
                aria-disabled={item.opt.disabled || undefined}
                class="ax-selector__option"
                class:ax-selector__option--active={activeValue === item.opt.value}
                class:ax-selector__option--selected={value === item.opt.value}
                onclick={() => { if (!item.opt.disabled) select(item.opt.value); }}
                onmouseenter={() => { activeValue = item.opt.value; }}
              >
                <span class="ax-selector__option-label">{item.opt.label}</span>
                {#if item.opt.description}<span class="ax-selector__option-desc">{item.opt.description}</span>{/if}
              </li>
            {/if}
          {/each}
          {#if visibleOptions.length === 0}
            <li role="presentation" class="ax-selector__empty">{query ? emptySearchText : emptyText}</li>
          {/if}
        </ul>
        <span class="ax-visually-hidden" role="status">
          {#if open && hasSearch && query}{visibleOptions.length === 0 ? emptySearchText : `${visibleOptions.length} results`}{/if}
        </span>
      </div>
    {/if}
  </div>
  {#if description}<p class="ax-selector__description" id={descId}>{description}</p>{/if}
  {#if error}<p class="ax-selector__error" id={errorId} role="alert">{error}</p>{/if}
</div>

<style>
  .ax-selector { display: flex; flex-direction: column; gap: 0.375rem; width: 100%; max-width: 100%; min-width: 0; font-family: var(--font-family-body); }
  .ax-selector__label { font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); color: var(--color-text-primary); }
  .ax-selector__optional { color: var(--color-text-secondary); font-weight: 400; }
  .ax-selector__wrap { position: relative; min-width: 0; }
  /* NO STRETCH: fixed 44px trigger height; value ellipsizes inside. */
  .ax-selector__trigger { /* design-lint: skip (T36): a combobox field that matches TextInput, not a button */
    display: flex; align-items: center; gap: 0.5rem; width: 100%; height: 2.75rem; padding-inline: 0.75rem;
    background: var(--color-background-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-element, 0.5rem); color: var(--color-text-primary);
    font: inherit; font-size: var(--text-body-size, 0.875rem); cursor: pointer; text-align: start;
  }
  .ax-selector__trigger:hover:not(:disabled) { border-color: var(--color-border-emphasized); }
  .ax-selector__trigger:focus-visible { outline: 2px solid var(--color-accent); outline-offset: -1px; }
  .ax-selector__trigger--error { border-color: var(--color-border-error); }
  .ax-selector__trigger:disabled { color: var(--color-text-disabled); background: var(--color-background-muted); cursor: not-allowed; }
  .ax-selector__value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ax-selector__value--placeholder { color: var(--color-text-secondary); }
  .ax-selector__clear { flex: none; width: 1.5rem; height: 1.5rem; display: inline-flex; align-items: center; justify-content: center; border-radius: var(--radius-full, 999px); color: var(--color-icon-secondary); }
  .ax-selector__clear:hover { background: var(--color-overlay-hover); }
  .ax-selector__chevron { flex: none; color: var(--color-icon-secondary); font-size: 0.75rem; }
  .ax-selector__popup {
    position: absolute; top: 0; left: 0; width: 100%; box-sizing: border-box; z-index: var(--_ax-z-dropdown);
    background: var(--color-background-popover); border: 1px solid var(--color-border);
    border-radius: var(--radius-container, 0.75rem); box-shadow: var(--shadow-med, var(--shadow-low));
    padding: 0.375rem; max-height: 16rem; overflow: auto;
  }
  .ax-selector__search { width: 100%; box-sizing: border-box; height: 2.25rem; margin-bottom: 0.375rem; padding-inline: 0.625rem; background: var(--color-background-surface); border: 1px solid var(--color-border); border-radius: var(--radius-element, 0.5rem); color: var(--color-text-primary); font: inherit; font-size: var(--text-body-size, 0.875rem); }
  .ax-selector__list { list-style: none; margin: 0; padding: 0; }
  .ax-selector__option { display: flex; flex-direction: column; padding: 0.5rem 0.625rem; border-radius: var(--radius-element, 0.5rem); cursor: pointer; min-width: 0; }
  .ax-selector__option--active { background: var(--color-overlay-hover); }
  .ax-selector__option--selected .ax-selector__option-label { font-weight: 600; }
  .ax-selector__option[aria-disabled='true'] { opacity: 0.5; cursor: not-allowed; }
  .ax-selector__option-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-body-size, 0.875rem); color: var(--color-text-primary); }
  .ax-selector__option-desc { font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-selector__divider { height: 1px; margin: 0.375rem 0; background: var(--color-border); }
  .ax-selector__section { padding: 0.375rem 0.625rem; font-size: var(--text-supporting-size, 0.8125rem); font-weight: 600; color: var(--color-text-secondary); }
  .ax-selector__empty { padding: 0.5rem 0.625rem; font-size: var(--text-body-size, 0.875rem); color: var(--color-text-secondary); }
  .ax-selector__description { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-selector__error { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-error); }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
