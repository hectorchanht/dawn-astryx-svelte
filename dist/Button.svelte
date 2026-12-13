<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

  // Astryx Button (spec: Button.doc.mjs in @astryxdesign/core).
  // variant/size mirror Astryx; the string `label` prop becomes the Svelte
  // children snippet. isLoading follows the spec: the button stays focusable
  // (aria-busy + aria-disabled, NOT native disabled) and ignores activation.
  // Link mode (spec): with `href` (and not disabled) it renders an anchor
  // with the same variant/size classes; a disabled link renders a disabled
  // button instead (spec: link element only with href and not disabled).
  // The React `as` custom-link-component prop has no Svelte equivalent.
  // Native forwarding: `...rest` (every HTMLButtonAttributes prop not
  // named above — name, value, form, id, data-*, aria-*, …) spreads onto
  // the <button>; since 0.2.1 it also spreads onto the link-mode <a>, so
  // attributes are no longer silently dropped when href is set (anchor-
  // valid attributes land natively; button-only ones are inert there).
  let {
    variant = 'secondary',
    size = 'md',
    isLoading = false,
    disabled = false,
    type = 'button',
    href,
    target,
    rel,
    onclick,
    class: className = '',
    children,
    ...rest
  }: {
    variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    href?: string;
    target?: string;
    rel?: string;
    onclick?: (e: MouseEvent) => void;
    class?: string;
    children?: Snippet;
  } & Omit<HTMLButtonAttributes, 'type' | 'onclick'> = $props();

  // Link mode spreads the same rest onto <a>; button-only keys are inert there.
  const anchorRest = $derived(rest as unknown as HTMLAnchorAttributes);

  function handleClick(e: MouseEvent) {
    if (isLoading) {
      e.preventDefault();
      return;
    }
    onclick?.(e);
  }
</script>

{#if href && !disabled}
  <a
    {...anchorRest}
    {href}
    {target}
    {rel}
    class="ax-button ax-button--{variant} ax-button--{size} {className}"
    aria-disabled={isLoading || undefined}
    aria-busy={isLoading || undefined}
    onclick={handleClick}
  >
    {#if isLoading}
      <span class="ax-button__spinner" aria-hidden="true"></span>
      <span class="ax-visually-hidden" role="status">Loading</span>
    {/if}
    <span class="ax-button__label">{@render children?.()}</span>
  </a>
{:else}
<button
  {type}
  class="ax-button ax-button--{variant} ax-button--{size} {className}"
  disabled={disabled || undefined}
  aria-disabled={isLoading || undefined}
  aria-busy={isLoading || undefined}
  onclick={handleClick}
  {...rest}
>
  {#if isLoading}
    <span class="ax-button__spinner" aria-hidden="true"></span>
    <span class="ax-visually-hidden" role="status">Loading</span>
  {/if}
  <span class="ax-button__label">{@render children?.()}</span>
</button>
{/if}

<style>
  /* NO STRETCH: heights are fixed per size; the label clamps inside a
     min-width:0 track and can never resize the button. */
  .ax-button {
    position: relative;
    text-decoration: none;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    max-width: 100%;
    min-width: 0;
    border: 1px solid transparent;
    border-radius: var(--radius-element, 0.5rem);
    font-family: var(--font-family-body);
    font-size: var(--text-label-size, 0.875rem);
    font-weight: var(--text-label-weight, 500);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--duration-fast, 120ms) ease,
      border-color var(--duration-fast, 120ms) ease;
  }
  .ax-button--sm {
    height: 2.25rem;
    padding-inline: 0.75rem;
    font-size: var(--text-supporting-size, 0.8125rem);
  }
  .ax-button--md {
    height: 2.75rem;
    padding-inline: 1rem;
  }
  .ax-button--lg {
    height: 3.25rem;
    padding-inline: 1.25rem;
    font-size: var(--text-large-size, 1.0625rem);
  }
  .ax-button__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ax-button--primary {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }
  .ax-button--secondary {
    background: var(--color-background-surface);
    border-color: var(--color-border);
    color: var(--color-text-primary);
  }
  .ax-button--ghost {
    background: transparent;
    color: var(--color-text-primary);
  }
  .ax-button--destructive {
    background: var(--color-error);
    color: var(--color-on-error);
  }
  .ax-button:not(:disabled):hover {
    box-shadow: inset 0 0 0 999px var(--color-overlay-hover);
  }
  .ax-button:not(:disabled):active {
    box-shadow: inset 0 0 0 999px var(--color-overlay-pressed);
  }
  .ax-button:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
  .ax-button--destructive:focus-visible {
    outline-color: var(--color-error);
  }
  .ax-button:disabled {
    cursor: not-allowed;
    color: var(--color-text-disabled);
    background: var(--color-background-muted);
    border-color: transparent;
    box-shadow: none;
  }
  .ax-button[aria-disabled='true'] {
    cursor: progress;
  }
  .ax-button__spinner {
    flex: none;
    width: 1em;
    height: 1em;
    border-radius: var(--radius-full, 999px);
    border: 2px solid currentColor;
    border-top-color: transparent;
    opacity: 0.85;
    animation: ax-spin 0.7s linear infinite;
  }
  @keyframes ax-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ax-button__spinner {
      animation-duration: 1.6s;
    }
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
