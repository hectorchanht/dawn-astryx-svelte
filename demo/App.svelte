<script lang="ts">
  import '../dist/themes/neutral.css';
  import '../dist/themes/dawn.css';
  import { Theme, Button, IconButton, TextInput, TextArea, Card, Dialog, Tabs, Switch, CheckboxInput, RadioList, Selector, Badge, Toast, Tooltip, Field, FormLayout } from '../src/index';

  let code = $state('');
  let entered = $state('(nothing submitted yet)');
  let notify = $state(true);
  let lyrics = $state(false);
  let dialogOpen = $state(false);
  let tab = $state('songs');
  let agree = $state(false);
  let quality = $state('hd');
  let lang = $state<string | null>(null);
  let notes = $state('');
  let toastOpen = $state(false);

  const tabs = [
    { value: 'songs', label: 'Songs' },
    { value: 'albums', label: 'Albums' },
    { value: 'artists', label: 'Artists', disabled: true },
    { value: 'about', label: 'About' },
  ];
</script>

{#snippet showcase(mode: 'dark' | 'light')}
  <section class="showcase">
    <h2>Dawn theme — {mode}</h2>

    <Card>
      <h3>Buttons</h3>
      <div class="row">
        <Button variant="primary">Save changes</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="primary" isLoading>Saving</Button>
        <Button variant="primary" size="sm">Small</Button>
        <Button variant="primary" size="lg">Large</Button>
        <Button disabled>Disabled</Button>
      </div>
    </Card>

    <Card>
      <h3>Sign-in code (TextInput + IME-safe Enter)</h3>
      <TextInput
        label="6-digit code"
        description="Type the code from your email, then press Enter."
        placeholder="123456"
        bind:value={code}
        hasClear
        onEnter={() => (entered = `submitted: ${code}`)}
      />
      <p class="hint">{entered}</p>
    </Card>

    <Card>
      <h3>Switches</h3>
      <div class="col">
        <Switch label="Notifications" description="Email me about new steals" bind:checked={notify} />
        <Switch label="Show lyrics" bind:checked={lyrics} />
        <Switch label="Locked setting" isDisabled />
      </div>
    </Card>

    <Card>
      <h3>Tabs</h3>
      <Tabs {tabs} bind:value={tab}>
        {#snippet panel({ value })}
          <p>Panel content for: <strong>{value}</strong></p>
        {/snippet}
      </Tabs>
    </Card>

    <Card>
      <h3>Tranche 2 — fields, selector, badge, tooltip, toast</h3>
      <FormLayout gap={4}>
        <Selector label="Language" bind:value={lang} hasClear hasSearch placeholder="Pick a language"
          options={[{ value: 'en', label: 'English' }, { value: 'zh', label: '繁體中文' }, { value: 'ja', label: '日本語' }]} />
        <RadioList label="Quality" bind:value={quality}
          options={[{ value: 'sd', label: 'SD' }, { value: 'hd', label: 'HD', description: '1080p' }, { value: '4k', label: '4K', disabled: true }]} />
        <CheckboxInput label="Accept terms" description="Required to continue" bind:checked={agree} />
        <TextArea label="Notes" bind:value={notes} maxLength={50} placeholder="Short notes" />
        <Field label="Custom control" inputId="demo-custom" description="Field wraps any control">
          <input id="demo-custom" type="text" aria-describedby="demo-custom-desc" />
        </Field>
      </FormLayout>
      <div class="row" style="margin-top:1rem">
        <Badge label="New" variant="success" />
        <Badge label="Music" variant="teal" />
        <Tooltip content="Add to library"><IconButton label="Add to library">+</IconButton></Tooltip>
        <Button href="/signin" variant="primary">Sign in free</Button>
        <Button variant="secondary" onclick={() => (toastOpen = true)}>Show toast</Button>
      </div>
      {#if toastOpen}<div style="margin-top:1rem"><Toast body="Changes saved" bind:open={toastOpen} /></div>{/if}
    </Card>

    <Card>
      <h3>Tooltip placement (Floating UI)</h3>
      <div class="row edges">
        {#each ['above', 'below', 'start', 'end'] as const as placement}
          <Tooltip {placement} content="Opens {placement}, or on another side when there is no room for it">
            <Button variant="secondary" size="sm">{placement}</Button>
          </Tooltip>
        {/each}
      </div>
    </Card>

    <Card>
      <h3>Dialog</h3>
      <Button variant="primary" onclick={() => (dialogOpen = true)}>Open dialog</Button>
    </Card>
  </section>
{/snippet}

<Theme theme="dawn" mode="dark">
  <main class="page">
    <h1>@dawn-studio/astryx-svelte — tranche 2 (0.2.0)</h1>
    {@render showcase('dark')}
  </main>
  <Dialog bind:open={dialogOpen} title="Delete this song?">
    <p>This removes the song from your library. This cannot be undone.</p>
    {#snippet footer()}
      <Button variant="ghost" onclick={() => (dialogOpen = false)}>Cancel</Button>
      <Button variant="destructive" onclick={() => (dialogOpen = false)}>Delete</Button>
    {/snippet}
  </Dialog>
</Theme>
<Theme theme="dawn" mode="light">
  <main class="page">
    {@render showcase('light')}
  </main>
</Theme>
<Theme theme="neutral" mode="dark">
  <main class="page">
    <h2>Neutral theme (upstream, unmodified) — dark</h2>
    <Card>
      <div class="row">
        <Button variant="primary">Neutral primary</Button>
        <Button>Neutral secondary</Button>
      </div>
    </Card>
  </main>
</Theme>

<style>
  :global(body) {
    margin: 0;
  }
  .page {
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    max-width: 56rem;
    margin-inline: auto;
  }
  .showcase {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }
  .edges {
    justify-content: space-between;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .hint {
    color: var(--color-text-secondary);
    font-size: var(--text-supporting-size);
  }
  h1 {
    font-size: var(--text-heading-1-size);
  }
  h3 {
    margin-top: 0;
  }
</style>
