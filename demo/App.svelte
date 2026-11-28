<script lang="ts">
  import '../dist/themes/neutral.css';
  import '../dist/themes/dawn.css';
  import { Theme, Button, TextInput, Card, Dialog, Tabs, Switch } from '../src/index';

  let code = $state('');
  let entered = $state('(nothing submitted yet)');
  let notify = $state(true);
  let lyrics = $state(false);
  let dialogOpen = $state(false);
  let tab = $state('songs');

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
      <h3>Dialog</h3>
      <Button variant="primary" onclick={() => (dialogOpen = true)}>Open dialog</Button>
    </Card>
  </section>
{/snippet}

<Theme theme="dawn" mode="dark">
  <main class="page">
    <h1>@dawn-studio/astryx-svelte — tranche 1</h1>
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
