<script lang="ts">
  import type { Snippet } from 'svelte';
  import {
    DEFAULT_LAYER_OPTIONS,
    DEFAULT_TOOLTIP_OPTIONS,
    cssInput,
    type TooltipAlignment,
    type TooltipPlacement,
  } from './options.js';

  // Astryx Tooltip (spec: Tooltip.doc.mjs). Hover/focus triggered, with
  // the spec's delay/hideDelay and onOpenChange. Deviation (documented):
  // upstream positions through its Layer/anchor infrastructure with
  // viewport collision handling; this port positions with pure CSS
  // relative to the trigger wrapper (placement above/below/start/end,
  // alignment start/center/end) — no collision flipping and no anchorRef
  // sibling mode. role="tooltip" + aria-describedby wiring is preserved.
  let {
    content,
    placement = DEFAULT_TOOLTIP_OPTIONS.placement,
    alignment = DEFAULT_TOOLTIP_OPTIONS.alignment,
    delay = DEFAULT_TOOLTIP_OPTIONS.delay,
    hideDelay = DEFAULT_TOOLTIP_OPTIONS.hideDelay,
    maxWidth,
    isEnabled = true,
    isDefaultOpen = false,
    onOpenChange,
    class: className = '',
    children,
  }: {
    content: string;
    placement?: TooltipPlacement;
    alignment?: TooltipAlignment;
    delay?: number;
    hideDelay?: number;
    /** Surface max width (CSS length); overrides the `--ax-tooltip-max-width` CSS input. */
    maxWidth?: string;
    isEnabled?: boolean;
    isDefaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    class?: string;
    children?: Snippet;
  } = $props();

  const uid = $props.id();
  const tipId = `${uid}-tip`;
  let open = $state(isDefaultOpen);
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  function setOpen(v: boolean) {
    if (open === v) return;
    open = v; onOpenChange?.(v);
  }
  function scheduleShow() {
    if (!isEnabled) return;
    clearTimeout(hideTimer);
    showTimer = setTimeout(() => setOpen(true), delay);
  }
  function scheduleHide() {
    clearTimeout(showTimer);
    hideTimer = setTimeout(() => setOpen(false), hideDelay);
  }
  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') { clearTimeout(showTimer); setOpen(false); }
  }
</script>

<span
  class="ax-tooltip {className}"
  aria-describedby={isEnabled ? tipId : undefined}
  style:--_ax-tooltip-max-width={cssInput('--ax-tooltip-max-width', DEFAULT_TOOLTIP_OPTIONS.maxWidth, maxWidth)}
  style:--_ax-z-tooltip={cssInput('--ax-z-tooltip', DEFAULT_LAYER_OPTIONS.tooltip)}
  onmouseenter={scheduleShow}
  onmouseleave={scheduleHide}
  onfocusin={scheduleShow}
  onfocusout={scheduleHide}
  onkeydown={onKeydown}
>
  {@render children?.()}
  {#if isEnabled}
    <span
      class="ax-tooltip__surface ax-tooltip__surface--{placement} ax-tooltip__surface--align-{alignment}"
      class:ax-tooltip__surface--open={open}
      role="tooltip"
      id={tipId}
    >{content}</span>
  {/if}
</span>

<style>
  .ax-tooltip { position: relative; display: inline-flex; max-width: 100%; min-width: 0; font-family: var(--font-family-body); }
  .ax-tooltip__surface {
    position: absolute; z-index: var(--_ax-z-tooltip); width: max-content; max-width: var(--_ax-tooltip-max-width); pointer-events: none;
    padding: 0.375rem 0.625rem; border-radius: var(--radius-element, 0.5rem);
    background: var(--color-background-popover); color: var(--color-text-primary);
    border: 1px solid var(--color-border); box-shadow: var(--shadow-low);
    font-size: var(--text-supporting-size, 0.8125rem); line-height: 1.4; overflow-wrap: anywhere;
    opacity: 0; visibility: hidden; transition: opacity var(--duration-fast, 120ms) ease;
  }
  .ax-tooltip__surface--open { opacity: 1; visibility: visible; }
  .ax-tooltip__surface--above { bottom: calc(100% + 0.375rem); }
  .ax-tooltip__surface--below { top: calc(100% + 0.375rem); }
  .ax-tooltip__surface--above.ax-tooltip__surface--align-center,
  .ax-tooltip__surface--below.ax-tooltip__surface--align-center { left: 50%; translate: -50% 0; }
  .ax-tooltip__surface--above.ax-tooltip__surface--align-start,
  .ax-tooltip__surface--below.ax-tooltip__surface--align-start { inset-inline-start: 0; }
  .ax-tooltip__surface--above.ax-tooltip__surface--align-end,
  .ax-tooltip__surface--below.ax-tooltip__surface--align-end { inset-inline-end: 0; }
  .ax-tooltip__surface--start { inset-inline-end: calc(100% + 0.375rem); top: 50%; translate: 0 -50%; }
  .ax-tooltip__surface--end { inset-inline-start: calc(100% + 0.375rem); top: 50%; translate: 0 -50%; }
</style>
