<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx Badge (spec: Badge.doc.mjs). Semantic variants (neutral/info/
  // success/warning/error) use solid backgrounds; colour variants use
  // tinted backgrounds + coloured text. Spec's ReactNode `label` becomes
  // a string `label` prop OR the children snippet (Button precedent);
  // a string label is also set as title so truncated text stays reachable.
  export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink' | 'purple' | 'red' | 'teal' | 'yellow';
  let {
    label,
    variant = 'neutral',
    icon,
    class: className = '',
    children,
  }: {
    label?: string;
    variant?: BadgeVariant;
    icon?: Snippet;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<span class="ax-badge ax-badge--{variant} {className}" title={label}>
  {#if icon}<span class="ax-badge__icon" aria-hidden="true">{@render icon()}</span>{/if}
  <span class="ax-badge__label">{#if children}{@render children()}{:else}{label}{/if}</span>
</span>

<style>
  /* NO STRETCH: one line, as wide as its label, never fills its cell;
     an over-wide label ellipsizes inside its container. */
  .ax-badge {
    display: inline-flex; align-items: center; gap: 0.25rem; max-width: 100%;
    min-height: 1.25rem; padding: 0.125rem 0.5rem; border-radius: var(--radius-full, 999px);
    font-family: var(--font-family-body); font-size: var(--text-supporting-size, 0.8125rem);
    font-weight: var(--text-label-weight, 500); line-height: 1.2; vertical-align: middle;
  }
  .ax-badge__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ax-badge__icon { display: inline-flex; flex: none; }
  .ax-badge--neutral { background: var(--color-background-gray, var(--color-background-muted)); color: var(--color-text-primary); }
  .ax-badge--info { background: var(--color-info); color: var(--color-on-info); }
  .ax-badge--success { background: var(--color-success); color: var(--color-on-success); }
  .ax-badge--warning { background: var(--color-warning); color: var(--color-on-warning); }
  .ax-badge--error { background: var(--color-error); color: var(--color-on-error); }
  .ax-badge--blue { background: var(--color-background-blue); color: var(--color-text-blue); }
  .ax-badge--cyan { background: var(--color-background-cyan); color: var(--color-text-cyan); }
  .ax-badge--green { background: var(--color-background-green); color: var(--color-text-green); }
  .ax-badge--orange { background: var(--color-background-orange); color: var(--color-text-orange); }
  .ax-badge--pink { background: var(--color-background-pink); color: var(--color-text-pink); }
  .ax-badge--purple { background: var(--color-background-purple); color: var(--color-text-purple); }
  .ax-badge--red { background: var(--color-background-red); color: var(--color-text-red); }
  .ax-badge--teal { background: var(--color-background-teal); color: var(--color-text-teal); }
  .ax-badge--yellow { background: var(--color-background-yellow); color: var(--color-text-yellow); }
</style>
