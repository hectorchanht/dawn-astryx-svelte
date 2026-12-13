<script lang="ts">
  import type { Snippet } from 'svelte';
  import { DEFAULT_THEME_OPTIONS, type ThemeMode, type ThemeName } from './options.js';

  // Scope element for the Astryx token CSS. The theme stylesheets
  // (@dawn-studio/astryx-svelte/themes/dawn.css | neutral.css) define every
  // semantic token under [data-astryx-theme]; `mode` drives the CSS
  // light-dark() token values via color-scheme. Dawn default: dark (§5).
  let {
    theme = DEFAULT_THEME_OPTIONS.theme,
    mode = DEFAULT_THEME_OPTIONS.mode,
    class: className = '',
    children,
  }: {
    theme?: ThemeName;
    /** `auto` leaves data-theme off so the OS preference decides. */
    mode?: ThemeMode;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<div data-astryx-theme={theme} data-theme={mode === 'auto' ? undefined : mode} class="ax-theme {className}">
  {@render children?.()}
</div>

<style>
  .ax-theme {
    color-scheme: light;
    background: var(--color-background-body);
    color: var(--color-text-primary);
    font-family: var(--font-family-body);
    font-size: var(--text-body-size);
    line-height: var(--text-body-leading);
  }
  .ax-theme[data-theme='dark'] {
    color-scheme: dark;
  }
  .ax-theme[data-theme='light'] {
    color-scheme: light;
  }
  /* mode="auto": no data-theme, so light-dark() follows the OS preference. */
  .ax-theme:not([data-theme]) {
    color-scheme: light dark;
  }
</style>
