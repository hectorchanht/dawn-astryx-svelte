<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx IconButton (spec: IconButton.doc.mjs in @astryxdesign/core).
  // `label` is the accessible name only (aria-label, never visible text);
  // the React `icon` ReactNode becomes the Svelte children snippet (same
  // precedent as Button's label -> children). isLoading mirrors Button:
  // stays focusable, aria-busy + aria-disabled, activation ignored.
  // Spec deviation: spec's isDisabled uses aria-disabled + focusable; we
  // follow the house Button precedent (native disabled) for consistency,
  // except `tooltip` which is rendered as the native title attribute
  // (full Tooltip component is available separately).
  let {
    label,
    variant = 'secondary',
    size = 'md',
    elevation = 'none',
    isLoading = false,
    isDisabled = false,
    tooltip,
    type = 'button',
    name,
    value,
    form,
    onclick,
    class: className = '',
    children,
  }: {
    label: string;
    variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    elevation?: 'none' | 'low' | 'med' | 'high';
    isLoading?: boolean;
    isDisabled?: boolean;
    tooltip?: string;
    type?: 'button' | 'submit' | 'reset';
    name?: string;
    value?: string | number;
    form?: string;
    onclick?: (e: MouseEvent) => void;
    class?: string;
    children?: Snippet;
  } = $props();

  function handleClick(e: MouseEvent) {
    if (isLoading) { e.preventDefault(); return; }
    onclick?.(e);
  }
</script>

<button
  {type}
  {name}
  {value}
  {form}
  class="ax-icon-button ax-icon-button--{variant} ax-icon-button--{size} ax-icon-button--elev-{elevation} {className}"
  disabled={isDisabled || undefined}
  aria-label={label}
  title={tooltip}
  aria-disabled={isLoading || undefined}
  aria-busy={isLoading || undefined}
  onclick={handleClick}
>
  {#if isLoading}
    <span class="ax-icon-button__spinner" aria-hidden="true"></span>
    <span class="ax-visually-hidden" role="status">Loading</span>
  {:else}
    {@render children?.()}
  {/if}
</button>

<style>
  /* NO STRETCH: square, fixed size per size token; content never resizes it. */
  .ax-icon-button {
    display: inline-flex; align-items: center; justify-content: center; flex: none;
    border: 1px solid transparent; border-radius: var(--radius-element, 0.5rem);
    font-family: var(--font-family-body); cursor: pointer; user-select: none;
    -webkit-tap-highlight-color: transparent; padding: 0;
    transition: background-color var(--duration-fast, 120ms) ease, border-color var(--duration-fast, 120ms) ease;
  }
  .ax-icon-button--sm { width: 2.25rem; height: 2.25rem; }
  .ax-icon-button--md { width: 2.75rem; height: 2.75rem; }
  .ax-icon-button--lg { width: 3.25rem; height: 3.25rem; }
  .ax-icon-button--primary { background: var(--color-accent); color: var(--color-on-accent); }
  .ax-icon-button--secondary { background: var(--color-background-surface); border-color: var(--color-border); color: var(--color-text-primary); }
  .ax-icon-button--ghost { background: transparent; color: var(--color-text-primary); }
  .ax-icon-button--destructive { background: var(--color-error); color: var(--color-on-error); }
  .ax-icon-button--elev-low { box-shadow: var(--shadow-low); }
  .ax-icon-button--elev-med { box-shadow: var(--shadow-med, var(--shadow-low)); }
  .ax-icon-button--elev-high { box-shadow: var(--shadow-high, var(--shadow-low)); }
  .ax-icon-button:not(:disabled):hover { box-shadow: inset 0 0 0 999px var(--color-overlay-hover); }
  .ax-icon-button:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
  .ax-icon-button:disabled { cursor: not-allowed; color: var(--color-text-disabled); background: var(--color-background-muted); border-color: transparent; box-shadow: none; }
  .ax-icon-button__spinner { width: 1em; height: 1em; border-radius: var(--radius-full, 999px); border: 2px solid currentColor; border-top-color: transparent; animation: ax-ib-spin 0.7s linear infinite; }
  @keyframes ax-ib-spin { to { transform: rotate(360deg); } }
  .ax-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
