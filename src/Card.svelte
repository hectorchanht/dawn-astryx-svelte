<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx Card (spec: Card.doc.mjs in @astryxdesign/core).
  // padding uses the Astryx spacing scale (1 unit = 0.25rem):
  // 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10.
  let {
    padding = 4,
    elevation = 'low',
    class: className = '',
    children,
  }: {
    padding?: number;
    elevation?: 'none' | 'low' | 'med';
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<div
  class="ax-card ax-card--{elevation} {className}"
  style="padding: {padding * 0.25}rem"
>
  {@render children?.()}
</div>

<style>
  /* Solid surface only (NO GLASS); geometry comes from tokens, content
     flows inside and never changes the card's own box (NO STRETCH). */
  .ax-card {
    min-width: 0;
    max-width: 100%;
    background: var(--color-background-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-container, 0.75rem);
    color: var(--color-text-primary);
    font-family: var(--font-family-body);
  }
  .ax-card--low {
    box-shadow: var(--shadow-low);
  }
  .ax-card--med {
    box-shadow: var(--shadow-med);
  }
  .ax-card--none {
    box-shadow: none;
  }
</style>
