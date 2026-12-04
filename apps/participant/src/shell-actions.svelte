<script lang="ts">
  import { buttonVariants } from '@csf/platform/ui/button';
  import * as AlertDialog from '@csf/platform/ui/alert-dialog';
  import * as Tooltip from '@csf/platform/ui/tooltip';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import Download from '@lucide/svelte/icons/download';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { participantState } from '@csf/platform/participant-storage';
  import type { Fill } from './fill/fill.svelte';
  import type { Load } from './load.svelte';

  type Props = {
    fill: Fill;
    load: Load;
  };
  let { fill, load }: Props = $props();

  let confirmResetOpen = $state(false);

  function resetApp(): void {
    try {
      participantState.clear();
      history.replaceState(null, '');
    } catch {
      // Best-effort — if storage is unavailable there was nothing to clear.
    }
    location.reload();
  }
</script>

<Tooltip.Provider delayDuration={300}>
  <Tooltip.Root>
    <Tooltip.Trigger
      class={buttonVariants({ variant: 'outline', size: 'icon' })}
      aria-label="Load"
      onclick={() => load.open()}
    >
      <BookOpen class="size-4" />
    </Tooltip.Trigger>
    <Tooltip.Content>
      {fill.loaded
        ? 'Load another workbook-assessment or saved assessment'
        : 'Load a workbook-assessment to begin your assessment'}
    </Tooltip.Content>
  </Tooltip.Root>

  <!-- Export the partial — while still filling. -->
  {#if fill.answering}
    <Tooltip.Root>
      <Tooltip.Trigger
        class={buttonVariants({ variant: 'outline', size: 'icon' })}
        aria-label="Export partial"
        onclick={() => fill.exportPartial()}
        disabled={fill.needsName}
      >
        <Download class="size-4" />
      </Tooltip.Trigger>
      <Tooltip.Content>
        {fill.needsName ? 'Enter your name on Overview to export' : 'Export partial'}
      </Tooltip.Content>
    </Tooltip.Root>
  {/if}

  <Tooltip.Root>
    <Tooltip.Trigger
      class={buttonVariants({ variant: 'outline', size: 'icon' })}
      aria-label="Reset"
      onclick={() => (confirmResetOpen = true)}
    >
      <RotateCcw class="size-4" />
    </Tooltip.Trigger>
    <Tooltip.Content>Reset — clear assessment data and start over</Tooltip.Content>
  </Tooltip.Root>
</Tooltip.Provider>

<AlertDialog.Root bind:open={confirmResetOpen}>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>Reset your assessment?</AlertDialog.Title>
      <AlertDialog.Description>
        This clears your in-progress answers and assessment data stored in this browser.
        You can't undo this; export your partial first if you want to keep your answers.
      </AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
      <AlertDialog.Action onclick={resetApp}>Reset assessment</AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
