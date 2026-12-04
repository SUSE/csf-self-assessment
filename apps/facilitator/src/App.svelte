<script lang="ts">
  import { untrack } from 'svelte';
  import type { Viewer } from '@csf/platform';
  import { AppShell } from '@csf/platform/ui/app-shell';
  import { ErrorBanner } from '@csf/platform/ui/error-banner';
  import {
    FACILITATOR_RULES,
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
  import { facilitatorState } from '@csf/platform/facilitator-storage';
  import { createFacilitator } from './facilitator/facilitator.svelte';
  import { FACILITATOR_HINTS } from './facilitator/hints';
  import FacilitatorStage from './facilitator/facilitator-stage.svelte';
  import InspectorRail from './inspector-rail.svelte';
  import NothingLoaded from './nothing-loaded.svelte';
  import ShellActions from './shell-actions.svelte';
  import { createLoad } from './load.svelte';
  import { createStageRouter } from './stage-router.svelte';
  import { isFacilitatorStageView, type FacilitatorStageView } from './stage-view';

  // Restore in-progress work: the DATA from local storage, the VIEW
  // from history.state.
  const restoredFacilitator = facilitatorState.load();
  const restoredView =
    restoredFacilitator !== null
      ? persistedView<FacilitatorStageView>(isFacilitatorStageView)
      : null;
  const restoredFacilitatorView = restoredView?.stage === 'facilitator' ? restoredView : null;

  // Stamped here: the pure core reads neither clock nor environment.
  const viewer: Viewer = {
    locale: navigator.language === '' ? 'en-GB' : navigator.language,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };

  // What the right rail is showing, wherever it was selected from.
  const inspector = createInspector();
  inspector.selection = restoredFacilitatorView?.selection ?? null;

  const facilitator = createFacilitator(
    restoredFacilitator,
    restoredFacilitatorView?.section ?? restoredFacilitator?.section,
    inspector,
  );
  const router = createStageRouter({ facilitator, inspector });
  const load = createLoad({ facilitator, onApplied: () => router.baseline() });

  createHelp(FACILITATOR_RULES);

  const railPage = $derived<InspectSubject | null>({
    kind: 'hint',
    title: 'Inspector',
    text: FACILITATOR_HINTS[facilitator.section],
  });
  const railSubject = $derived<InspectSubject | null>(inspector.selection ?? railPage);

  const railActive = $derived(facilitator.active);
  inspector.open = restoredFacilitator !== null;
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
  title="Facilitator"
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
    <ShellActions {facilitator} {load} />
  {/snippet}

  {#snippet right()}
    <InspectorRail {facilitator} page={railPage} />
  {/snippet}

  {#snippet overlay()}
    <RulebookPanel />
  {/snippet}

  {#if facilitator.active}
    <FacilitatorStage
      {facilitator}
      {viewer}
      error={load.error}
      onAddPartial={() => load.open()}
      onOpenLanding={(id, scroll) => router.openLanding(id, scroll)}
      onOpenQuestion={(questionId, target) => router.inspectFromLanding(questionId, target)}
    />
  {:else}
    <div class="mx-auto max-w-2xl space-y-4 p-6">
      <ErrorBanner message={load.error} />
      <NothingLoaded onLoad={() => load.open()} />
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
