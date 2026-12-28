<script lang="ts">
  import type { Snippet } from 'svelte';
  import { floatAt } from './float.js';
  import {
    DEFAULT_LAYER_OPTIONS,
    DEFAULT_TOOLTIP_OPTIONS,
    cssInput,
    type TooltipAlignment,
    type TooltipPlacement,
  } from './options.js';

  // Astryx Tooltip (spec: Tooltip.doc.mjs). Hover/focus triggered, with
  // the spec's delay/hideDelay and onOpenChange. Floating UI (float.ts)
  // places the surface: placement above/below/start/end, alignment
  // start/center/end (above/below only), flipped or shifted to stay in the
  // view. Deviation (documented): no anchorRef sibling mode.
  // role="tooltip" + aria-describedby wiring is preserved.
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
  let anchorEl: HTMLSpanElement | undefined = $state();
  let surfaceEl: HTMLSpanElement | undefined = $state();
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  $effect(() => {
    if (!open || !anchorEl || !surfaceEl) return;
    const rtl = getComputedStyle(anchorEl).direction === 'rtl';
    const side = { above: 'top', below: 'bottom', start: rtl ? 'right' : 'left', end: rtl ? 'left' : 'right' } as const;
    const beside = placement === 'start' || placement === 'end';
    return floatAt(anchorEl, surfaceEl, {
      placement: beside || alignment === 'center' ? side[placement] : `${side[placement]}-${alignment}`,
      gap: 6,
    });
  });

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
  bind:this={anchorEl}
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
      bind:this={surfaceEl}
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
    position: absolute; top: 0; left: 0; z-index: var(--_ax-z-tooltip); width: max-content; max-width: min(var(--_ax-tooltip-max-width), calc(100vw - 2.5rem)); pointer-events: none;
    padding: 0.375rem 0.625rem; border-radius: var(--radius-element, 0.5rem);
    background: var(--color-background-popover); color: var(--color-text-primary);
    border: 1px solid var(--color-border); box-shadow: var(--shadow-low);
    font-size: var(--text-supporting-size, 0.8125rem); line-height: 1.4; overflow-wrap: anywhere;
    display: none; transition: opacity var(--duration-fast, 120ms) ease;
  }
  /* Closed takes no space, so a hidden tip near the edge cannot make the page scroll sideways. */
  .ax-tooltip__surface--open { display: block; }
  @starting-style { .ax-tooltip__surface--open { opacity: 0; } }
</style>
