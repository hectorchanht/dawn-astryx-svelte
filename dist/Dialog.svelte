<script lang="ts">
  import type { Snippet } from 'svelte';
  import { DEFAULT_DIALOG_OPTIONS, cssInput } from './options.js';

  // Astryx Dialog (spec: Dialog.doc.mjs in @astryxdesign/core), built on the
  // native <dialog> element per Modern Web Guidance: showModal() gives focus
  // containment, Esc handling, ::backdrop and focus return for free.
  // `open` mirrors Astryx's isOpen/onOpenChange pair as a bindable prop.
  let {
    open = $bindable(false),
    title,
    closeOnBackdrop = DEFAULT_DIALOG_OPTIONS.closeOnBackdrop,
    width,
    onOpenChange,
    class: className = '',
    children,
    footer,
  }: {
    open?: boolean;
    title?: string;
    /** Close on a backdrop click. Esc and the close button always close. */
    closeOnBackdrop?: boolean;
    /** Box width (CSS length); overrides the `--ax-dialog-width` CSS input. */
    width?: string;
    onOpenChange?: (open: boolean) => void;
    class?: string;
    children?: Snippet;
    footer?: Snippet;
  } = $props();

  let dialogEl: HTMLDialogElement | undefined = $state();

  function setOpen(next: boolean) {
    if (open === next) return;
    open = next;
    onOpenChange?.(next);
  }

  $effect(() => {
    const dlg = dialogEl;
    if (!dlg) return;
    if (open && !dlg.open) {
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    } else if (!open && dlg.open) {
      dlg.close();
    }
  });

  function handleClose() {
    setOpen(false);
  }

  // Backdrop click: clicks landing on the <dialog> element itself (outside
  // the padded content box) close the dialog.
  function handleClick(e: MouseEvent) {
    const dlg = dialogEl;
    if (!closeOnBackdrop || !dlg || e.target !== dlg) return;
    const rect = dlg.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inside) setOpen(false);
  }
</script>

<dialog
  bind:this={dialogEl}
  class="ax-dialog {className}"
  aria-label={title}
  style:--_ax-dialog-width={cssInput('--ax-dialog-width', DEFAULT_DIALOG_OPTIONS.width, width)}
  onclose={handleClose}
  onclick={handleClick}
>
  <div class="ax-dialog__panel">
    {#if title}
      <div class="ax-dialog__header">
        <h2 class="ax-dialog__title">{title}</h2>
        <button type="button" class="ax-dialog__close" aria-label="Close dialog" onclick={() => setOpen(false)}>
          ×
        </button>
      </div>
    {/if}
    <div class="ax-dialog__body">
      {@render children?.()}
    </div>
    {#if footer}
      <div class="ax-dialog__footer">
        {@render footer()}
      </div>
    {/if}
  </div>
</dialog>

<style>
  /* NO STRETCH: the dialog box is capped by a fixed max-width and the
     viewport; content scrolls inside the body, never widening the dialog. */
  .ax-dialog {
    border: 1px solid var(--color-border);
    background: var(--color-background-popover);
    color: var(--color-text-primary);
    border-radius: var(--radius-container, 0.75rem);
    box-shadow: var(--shadow-high);
    padding: 0;
    width: var(--_ax-dialog-width);
    max-width: calc(100vw - 2rem);
    max-height: calc(100dvh - 2rem);
    font-family: var(--font-family-body);
  }
  .ax-dialog::backdrop {
    background: var(--color-overlay);
  }
  .ax-dialog[open] {
    animation: ax-dialog-in var(--duration-medium, 200ms) ease;
  }
  @starting-style {
    .ax-dialog[open] {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }
  @keyframes ax-dialog-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ax-dialog[open] {
      animation: none;
    }
  }
  .ax-dialog__panel {
    display: flex;
    flex-direction: column;
    max-height: inherit;
    min-width: 0;
  }
  .ax-dialog__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem 1.5rem 0;
  }
  .ax-dialog__title {
    margin: 0;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--text-heading-3-size, 1.0625rem);
    font-weight: var(--text-heading-3-weight, 700);
    line-height: var(--text-heading-3-leading, 1.4118);
  }
  .ax-dialog__close {
    flex: none;
    width: 2.25rem;
    height: 2.25rem;
    border: none;
    border-radius: var(--radius-full, 999px);
    background: transparent;
    color: var(--color-icon-secondary);
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }
  .ax-dialog__close:hover {
    background: var(--color-overlay-hover);
  }
  .ax-dialog__close:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
  .ax-dialog__body {
    padding: 1rem 1.5rem 1.5rem;
    overflow-y: auto;
    min-width: 0;
  }
  .ax-dialog__footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 0 1.5rem 1.5rem;
  }
</style>
