<script lang="ts">
  import type { Snippet } from 'svelte';

  // Astryx TabList/Tab (spec: TabList.doc.mjs in @astryxdesign/core),
  // WAI-ARIA tabs pattern: roving tabindex, automatic activation,
  // ArrowLeft/ArrowRight/Home/End keyboard navigation.
  export interface TabItem {
    value: string;
    label: string;
    disabled?: boolean;
  }

  let {
    tabs,
    value = $bindable(''),
    onChange,
    class: className = '',
    panel,
  }: {
    tabs: TabItem[];
    value?: string;
    onChange?: (value: string) => void;
    class?: string;
    panel?: Snippet<[{ value: string }]>;
  } = $props();

  const uid = $props.id();
  let focusedValue = $state('');
  const activeValue = $derived(tabs.some((t) => t.value === value) ? value : (tabs[0]?.value ?? ''));
  const rovingValue = $derived(focusedValue || activeValue);

  let tabEls = $state<HTMLButtonElement[]>([]);

  function select(next: string, focus = false) {
    const tab = tabs.find((t) => t.value === next);
    if (!tab || tab.disabled) return;
    focusedValue = next;
    if (value !== next) {
      value = next;
      onChange?.(next);
    }
    if (focus) {
      const idx = tabs.findIndex((t) => t.value === next);
      tabEls[idx]?.focus();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    const enabled = tabs.filter((t) => !t.disabled);
    if (enabled.length === 0) return;
    const currentIdx = enabled.findIndex((t) => t.value === rovingValue);
    let next: TabItem | undefined;
    switch (e.key) {
      case 'ArrowRight':
        next = enabled[(currentIdx + 1) % enabled.length];
        break;
      case 'ArrowLeft':
        next = enabled[(currentIdx - 1 + enabled.length) % enabled.length];
        break;
      case 'Home':
        next = enabled[0];
        break;
      case 'End':
        next = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    e.preventDefault();
    if (next) select(next.value, true);
  }
</script>

<div class="ax-tabs {className}">
  <div class="ax-tabs__list" role="tablist" onkeydown={handleKeydown}>
    {#each tabs as tab, i (tab.value)}
      <button
        bind:this={tabEls[i]}
        type="button"
        role="tab"
        id="{uid}-tab-{tab.value}"
        class="ax-tabs__tab"
        class:ax-tabs__tab--active={tab.value === activeValue}
        aria-selected={tab.value === activeValue}
        aria-controls="{uid}-panel-{tab.value}"
        tabindex={tab.value === rovingValue && !tab.disabled ? 0 : -1}
        disabled={tab.disabled}
        onclick={() => select(tab.value)}
        onfocus={() => (focusedValue = tab.value)}
      >
        <span class="ax-tabs__label">{tab.label}</span>
      </button>
    {/each}
  </div>
  {#if panel}
    <div
      role="tabpanel"
      id="{uid}-panel-{activeValue}"
      aria-labelledby="{uid}-tab-{activeValue}"
      tabindex="0"
      class="ax-tabs__panel"
    >
      {@render panel({ value: activeValue })}
    </div>
  {/if}
</div>

<style>
  /* NO STRETCH: the strip is a fixed-height row; labels clamp with
     ellipsis inside min-width:0 tabs instead of widening the strip. */
  .ax-tabs {
    min-width: 0;
    font-family: var(--font-family-body);
  }
  .ax-tabs__list {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid var(--color-border);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .ax-tabs__tab {
    flex: none;
    min-width: 0;
    max-width: 12rem;
    height: 2.75rem;
    padding-inline: 1rem;
    border: none;
    background: transparent;
    color: var(--color-text-secondary);
    font: inherit;
    font-size: var(--text-label-size, 0.875rem);
    font-weight: var(--text-label-weight, 500);
    cursor: pointer;
    box-shadow: inset 0 -2px 0 transparent;
  }
  .ax-tabs__tab:hover:not(:disabled) {
    color: var(--color-text-primary);
    background: var(--color-overlay-hover);
  }
  .ax-tabs__tab--active {
    color: var(--color-text-primary);
    box-shadow: inset 0 -2px 0 var(--color-accent);
  }
  .ax-tabs__tab:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: -2px;
  }
  .ax-tabs__tab:disabled {
    color: var(--color-text-disabled);
    cursor: not-allowed;
  }
  .ax-tabs__label {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ax-tabs__panel {
    padding-top: 1rem;
    min-width: 0;
  }
  .ax-tabs__panel:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }
</style>
