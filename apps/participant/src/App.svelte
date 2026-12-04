<script lang="ts">
  import { untrack } from 'svelte';
  import type { Viewer } from '@csf/platform';
  import { AppShell } from '@csf/platform/ui/app-shell';
  import { ErrorBanner } from '@csf/platform/ui/error-banner';
  import {
    PARTICIPANT_RULES,
    RulebookPanel,
    createHelp,
  } from '@csf/platform/ui/rulebook';
  import {
    createInspector,
    inspectorTitle,
    type InspectSubject,
  } from '@csf/platform/ui/inspector';
  import * as AlertDialog from '@csf/platform/ui/alert-dialog';
  import { persistedView } from '@csf/platform/view-history';
  import { participantState } from '@csf/platform/participant-storage';
  import { createFill } from './fill/fill.svelte';
  import FillStage from './fill/fill-stage.svelte';
  import FinalizedEstate from './fill/finalized-estate.svelte';
  import InspectorRail from './inspector-rail.svelte';
  import NothingLoaded from './nothing-loaded.svelte';
  import ShellActions from './shell-actions.svelte';
  import { createLoad } from './load.svelte';
  import { createStageRouter } from './stage-router.svelte';
  import { isParticipantStageView, type ParticipantStageView } from './stage-view';

  // Restore in-progress work: the DATA from local storage, the VIEW
  // from history.state.
  const restoredFill = participantState.load();
  const restoredView =
    restoredFill !== null
      ? persistedView<ParticipantStageView>(isParticipantStageView)
      : null;
  const restoredFillView = restoredView?.stage === 'fill' ? restoredView : null;

  // Stamped here: the pure core reads neither clock nor environment.
  const viewer: Viewer = {
    locale: navigator.language === '' ? 'en-GB' : navigator.language,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };

  const inspector = createInspector();

  const fill = createFill(restoredFill, restoredFillView);
  const router = createStageRouter({ fill });
  const load = createLoad({ fill, onApplied: () => router.baseline() });

  createHelp(PARTICIPANT_RULES);

  const railPage = $derived<InspectSubject | null>({
    kind: 'estate-reading',
    title: fill.isFinalized ? 'Estate floor' : 'Your slice',
  });
  const railSubject = $derived<InspectSubject | null>(inspector.selection ?? railPage);

  const railActive = $derived(fill.loaded);
  inspector.open = restoredFill !== null;
  let lastRailActive: boolean | null = null;
  $effect(() => {
    const active = railActive;
    untrack(() => {
      if (active !== lastRailActive) {
        inspector.open = active;
        lastRailActive = active;
      }
    });
  });
</script>

<AppShell
  title="Assessment"
  rightTitle={inspectorTitle(railSubject)}
  rightWidth={railSubject?.kind === 'question' ||
  railSubject?.kind === 'instrument-chip' ||
  railSubject?.kind === 'instrument-reading' ||
  railSubject?.kind === 'seal-ladder' ||
  railSubject?.kind === 'open-units' ||
  railSubject?.kind === 'heat-mark' ||
  railSubject?.kind === 'staircase-rung'
    ? '24rem'
    : '18rem'}
  bind:rightOpen={inspector.open}
>
  {#snippet actions()}
    <ShellActions {fill} {load} />
  {/snippet}

  {#snippet right()}
    <InspectorRail {fill} page={railPage} />
  {/snippet}

  {#snippet overlay()}
    <RulebookPanel />
  {/snippet}

  {#if fill.answering}
    <FillStage {fill} {viewer} error={load.error} />
  {:else}
    <div class="mx-auto max-w-2xl space-y-4 p-6">
      <ErrorBanner message={load.error} />
      {#if fill.workbook && fill.estate !== null}
        <FinalizedEstate {fill} workbook={fill.workbook} estate={fill.estate} />
      {:else}
        <NothingLoaded onLoad={() => load.open()} />
      {/if}
    </div>
  {/if}
</AppShell>

<AlertDialog.Root
  bind:open={() => load.gate !== null, (o) => { if (!o) load.dismiss(); }}
>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>{load.gate?.title ?? ''}</AlertDialog.Title>
      <AlertDialog.Description>{load.gate?.body ?? ''}</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
      <AlertDialog.Action onclick={() => load.confirm()}>
        {load.gate?.action ?? 'Continue'}
      </AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
