<script lang="ts">
  import type { Snippet } from 'svelte';
  import { DEFAULT_TOAST_OPTIONS, type ToastType } from './options.js';

  // Astryx Toast (spec: Toast.doc.mjs) — a single toast card. The spec's
  // ToastViewport/useToast queue infrastructure is NOT ported; consumers
  // render Toast directly (bind:open) or stack several. Defaults follow
  // the spec: info auto-hides after DEFAULT_TOAST_OPTIONS.autoHideDuration, error persists until dismissed.
  // onDismiss/onHide both fire with the dismissal reason.
  let {
    body,
    type = DEFAULT_TOAST_OPTIONS.type,
    open = $bindable(true),
    isAutoHide,
    autoHideDuration = DEFAULT_TOAST_OPTIONS.autoHideDuration,
    endContent,
    onDismiss,
    onHide,
    class: className = '',
    children,
  }: {
    body?: string;
    type?: ToastType;
    open?: boolean;
    isAutoHide?: boolean;
    autoHideDuration?: number;
    endContent?: Snippet;
    onDismiss?: (reason: 'auto' | 'manual') => void;
    onHide?: (reason: 'auto' | 'manual') => void;
    class?: string;
    children?: Snippet;
  } = $props();

  const autoHide = $derived(isAutoHide ?? type === 'info');

  function dismiss(reason: 'auto' | 'manual') {
    if (!open) return;
    open = false;
    onDismiss?.(reason);
    onHide?.(reason);
  }

  $effect(() => {
    if (!open || !autoHide) return;
    const t = setTimeout(() => dismiss('auto'), autoHideDuration);
    return () => clearTimeout(t);
  });
</script>

{#if open}
  <div
    class="ax-toast ax-toast--{type} {className}"
    role={type === 'error' ? 'alert' : 'status'}
  >
    <span class="ax-toast__body">{#if children}{@render children()}{:else}{body}{/if}</span>
    {#if endContent}<span class="ax-toast__end">{@render endContent()}</span>{/if}
    <button type="button" class="ax-toast__close" aria-label="Dismiss" onclick={() => dismiss('manual')}>×</button>
  </div>
{/if}

<style>
  /* NO STRETCH: max-width capped, body wraps/clamps inside the fixed card. */
  .ax-toast {
    display: flex; align-items: center; gap: 0.75rem; max-width: min(26rem, 100%); min-width: 0;
    padding: 0.75rem 0.75rem 0.75rem 1rem; border-radius: var(--radius-container, 0.75rem);
    box-shadow: var(--shadow-med, var(--shadow-low)); font-family: var(--font-family-body);
    font-size: var(--text-body-size, 0.875rem);
  }
  .ax-toast--info { background: var(--color-info); color: var(--color-on-info); }
  .ax-toast--error { background: var(--color-error); color: var(--color-on-error); }
  .ax-toast__body { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .ax-toast__end { flex: none; }
  .ax-toast__close {
    flex: none; width: 2rem; height: 2rem; border: none; border-radius: var(--radius-full, 999px);
    background: transparent; color: inherit; font-size: 1.125rem; line-height: 1; cursor: pointer;
  }
  .ax-toast__close:hover { background: var(--color-overlay-hover); }
  .ax-toast__close:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
</style>
