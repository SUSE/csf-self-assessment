<script lang="ts">
  import { buttonVariants } from '@csf/platform/ui/button';
  import * as AlertDialog from '@csf/platform/ui/alert-dialog';
  import * as Tooltip from '@csf/platform/ui/tooltip';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import Download from '@lucide/svelte/icons/download';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { facilitatorState } from '@csf/platform/facilitator-storage';
  import type { Facilitator } from './facilitator/facilitator.svelte';
  import type { Load } from './load.svelte';

  type Props = {
    facilitator: Facilitator;
    load: Load;
  };
  let { facilitator, load }: Props = $props();

  const merge = $derived(facilitator.merge);
  let confirmResetOpen = $state(false);

  function resetApp(): void {
    try {
      facilitatorState.clear();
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
      {facilitator.active
        ? 'Load a returned partial or workbook-assessment to merge'
        : 'Load a workbook to prepare it, or a workbook-assessment to merge'}
    </Tooltip.Content>
  </Tooltip.Root>

  <!-- Enabled once something has landed and nothing is still under review, so a
     partially decided landing can never be exported. -->
  {#if facilitator.active && merge.workbookAssessment}
    <Tooltip.Root>
      <Tooltip.Trigger
        class={buttonVariants({ variant: 'outline', size: 'icon' })}
        aria-label="Export final assessment"
        onclick={() => merge.exportFinalized()}
        disabled={!merge.canExportFinal}
      >
        <Download class="size-4" />
      </Tooltip.Trigger>
      <Tooltip.Content>
        {merge.incoming !== null
          ? 'Land the partial under review to export'
          : merge.ledger.length === 0
            ? 'Land a partial before exporting'
            : 'Export final assessment'}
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
    <Tooltip.Content>Reset — clear facilitator data and start over</Tooltip.Content>
  </Tooltip.Root>
</Tooltip.Provider>

<AlertDialog.Root bind:open={confirmResetOpen}>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>Reset facilitator session?</AlertDialog.Title>
      <AlertDialog.Description>
        This clears all facilitator and merge data stored in this browser. You
        can't undo this; export your final assessment or workbook-assessment
        first if you want to keep them.
      </AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
      <AlertDialog.Action onclick={resetApp}>Reset facilitator</AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
