<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx FormLayout (spec: FormLayout.doc.mjs). Arranges fields:
  // vertical stacks; horizontal gives each field one fractional grid
  // track; horizontal-labels is a label-beside-input grid that collapses
  // to vertical at <=480px (per spec). defaultOptionality /
  // defaultEntryErrorBehavior context propagation is not ported — set
  // isOptional/isRequired per field.
  let {
    layout = 'vertical',
    gap = 4,
    class: className = '',
    children,
  }: {
    layout?: 'vertical' | 'horizontal' | 'horizontal-labels';
    gap?: number;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<div class="ax-form ax-form--{layout} {className}" style="gap: {gap * 0.25}rem">
  {@render children?.()}
</div>

<style>
  .ax-form { display: flex; flex-direction: column; min-width: 0; max-width: 100%; font-family: var(--font-family-body); }
  .ax-form--horizontal { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; align-items: start; }
  .ax-form--horizontal-labels { display: grid; grid-template-columns: minmax(8rem, 12rem) 1fr; align-items: start; }
  @media (max-width: 480px) {
    .ax-form--horizontal { grid-auto-flow: row; grid-auto-columns: unset; }
    .ax-form--horizontal-labels { grid-template-columns: 1fr; }
  }
</style>
