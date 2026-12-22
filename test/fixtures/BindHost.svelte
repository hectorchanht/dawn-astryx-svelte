<script lang="ts">
  // A consumer page using every bindable prop, inside one real <form>.
  import { Dialog, Tabs, Switch, CheckboxInput, RadioList, Selector, TextInput, TextArea, Toast } from '../../src/index';

  let text = $state('');
  let area = $state('');
  let on = $state(false);
  let agree = $state(false);
  let quality = $state('sd');
  let lang = $state<string | null>(null);
  let tab = $state('a');
  let dialogOpen = $state(true);
  let toastOpen = $state(true);

  const snapshot = $derived({ text, area, on, agree, quality, lang, tab, dialogOpen, toastOpen });
</script>

<form>
  <TextInput label="Text" name="text" bind:value={text} />
  <TextArea label="Area" name="area" bind:value={area} />
  <Switch label="Notify" name="notify" bind:checked={on} />
  <CheckboxInput label="Agree" name="agree" bind:checked={agree} />
  <RadioList label="Quality" name="quality" bind:value={quality} options={[{ value: 'sd', label: 'SD' }, { value: 'hd', label: 'HD' }]} />
  <Selector label="Language" name="lang" bind:value={lang} options={['en', 'ja']} hasClear />
</form>
<Tabs bind:value={tab} tabs={[{ value: 'a', label: 'Tab A' }, { value: 'b', label: 'Tab B' }]} />
<Dialog bind:open={dialogOpen} title="Hi" />
<Toast bind:open={toastOpen} body="Saved" isAutoHide={false} />
<output>{JSON.stringify(snapshot)}</output>
