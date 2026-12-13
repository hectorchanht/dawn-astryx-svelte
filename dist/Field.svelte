<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx Field (spec: Field.doc.mjs) — the label/description/status
  // wrapper every Astryx field shares. Renders the label (as <label>, or
  // a <span> for control groups via isGroupLabel), optional marker,
  // description and error/status around the children snippet (the control).
  // Pair the control's aria-describedby with the exposed ids: pass
  // inputId in and use `${inputId}-desc` / `${inputId}-error` by convention
  // (descriptionID/errorID props override them).
  let {
    label,
    inputId,
    isGroupLabel = false,
    isLabelHidden = false,
    isDisabled = false,
    isOptional = false,
    isRequired = false,
    description,
    descriptionID,
    error,
    errorID,
    class: className = '',
    children,
  }: {
    label: string;
    inputId?: string;
    isGroupLabel?: boolean;
    isLabelHidden?: boolean;
    isDisabled?: boolean;
    isOptional?: boolean;
    isRequired?: boolean;
    description?: string;
    descriptionID?: string;
    error?: string;
    errorID?: string;
    class?: string;
    children?: Snippet;
  } = $props();

  const uid = $props.id();
  const descId = $derived(descriptionID ?? (inputId ? `${inputId}-desc` : `${uid}-desc`));
  const errId = $derived(errorID ?? (inputId ? `${inputId}-error` : `${uid}-error`));
</script>

<div class="ax-fieldwrap {className}">
  {#if isGroupLabel}
    <span class="ax-fieldwrap__label" class:ax-visually-hidden={isLabelHidden} class:ax-fieldwrap__label--disabled={isDisabled}>
      {label}{#if isOptional}<span class="ax-fieldwrap__optional"> (optional)</span>{/if}{#if isRequired}<span aria-hidden="true"> *</span>{/if}
    </span>
  {:else}
    <label class="ax-fieldwrap__label" class:ax-visually-hidden={isLabelHidden} class:ax-fieldwrap__label--disabled={isDisabled} for={inputId}>
      {label}{#if isOptional}<span class="ax-fieldwrap__optional"> (optional)</span>{/if}{#if isRequired}<span aria-hidden="true"> *</span>{/if}
    </label>
  {/if}
  {#if description}<p class="ax-fieldwrap__description" id={descId}>{description}</p>{/if}
  {@render children?.()}
  {#if error}<p class="ax-fieldwrap__error" id={errId} role="alert">{error}</p>{/if}
</div>

<style>
  .ax-fieldwrap { display: flex; flex-direction: column; gap: 0.375rem; width: 100%; max-width: 100%; min-width: 0; font-family: var(--font-family-body); }
  .ax-fieldwrap__label { font-size: var(--text-label-size, 0.875rem); font-weight: var(--text-label-weight, 500); line-height: var(--text-label-leading, 1.4286); color: var(--color-text-primary); }
  .ax-fieldwrap__label--disabled { color: var(--color-text-disabled); }
  .ax-fieldwrap__optional { color: var(--color-text-secondary); font-weight: 400; }
  .ax-fieldwrap__description { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-text-secondary); }
  .ax-fieldwrap__error { margin: 0; font-size: var(--text-supporting-size, 0.8125rem); color: var(--color-error); }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
