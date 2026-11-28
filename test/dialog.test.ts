import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRawSnippet } from 'svelte';
import Dialog from '../src/Dialog.svelte';

// jsdom's <dialog> support is partial; stub the modal methods the component
// feature-detects so the open/close state machine is what gets tested.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

const body = () => createRawSnippet(() => ({ render: () => '<p>Dialog body</p>' }));

describe('Dialog', () => {
  it('opens via showModal when open=true and renders title + body', async () => {
    const { container, getByText } = render(Dialog, {
      props: { open: true, title: 'Delete song?', children: body() },
    });
    const dlg = container.querySelector('dialog') as HTMLDialogElement;
    // $effect runs after mount; wait a tick
    await new Promise((r) => setTimeout(r, 0));
    expect(dlg.hasAttribute('open')).toBe(true);
    expect(getByText('Delete song?')).toBeTruthy();
    expect(getByText('Dialog body')).toBeTruthy();
  });

  it('close button reports onOpenChange(false)', async () => {
    const onOpenChange = vi.fn();
    const { getByRole } = render(Dialog, {
      props: { open: true, title: 'Hi', onOpenChange, children: body() },
    });
    await fireEvent.click(getByRole('button', { name: 'Close dialog' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('native close event (Esc path) syncs open state out', async () => {
    const onOpenChange = vi.fn();
    const { container } = render(Dialog, {
      props: { open: true, title: 'Hi', onOpenChange, children: body() },
    });
    const dlg = container.querySelector('dialog') as HTMLDialogElement;
    dlg.dispatchEvent(new Event('close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
