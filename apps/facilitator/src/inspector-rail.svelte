<script lang="ts">
  import { QuestionInspector } from '@csf/platform/ui/question-inspector';
  import { SealLadder } from '@csf/platform/ui/workbook-facts';
  import { inspectChip, readingInspection } from '@csf/platform/ui/instrument-wheel';
  import {
    ChipInspection,
    ContributorInspection,
    DontKnowInspection,
    EstateSpokeInspection,
    EvidenceInspection,
    HeatMarkInspection,
    InspectorHint,
    InspectorPanel,
    ObjectiveInspection,
    OpenUnitsInspection,
    ProvenanceInspection,
    ReadingInspection,
    RecommendationInspection,
    SecondLookInspection,
    StaircaseRungInspection,
    getInspector,
    type InspectSubject,
    type InspectorViews,
  } from '@csf/platform/ui/inspector';
  import { FACILITATOR_HINTS } from './facilitator/hints';
  import type { Facilitator } from './facilitator/facilitator.svelte';

  type Props = {
    facilitator: Facilitator;
    /** What this screen reads when nothing is selected.*/
    page: InspectSubject | null;
  };
  let { facilitator, page }: Props = $props();

  const inspector = getInspector();
  const selection = $derived(inspector?.selection ?? null);

  const workbook = $derived(facilitator.inspectWorkbook);
  const objective = $derived(
    workbook && selection?.kind === 'objective'
      ? (workbook.objectives.find((item) => item.id === selection.objectiveId) ?? null)
      : null,
  );
  const chip = $derived(
    workbook && selection?.kind === 'instrument-chip' ? inspectChip(workbook, selection) : null,
  );
  const reading = $derived(
    workbook && selection?.kind === 'instrument-reading'
      ? readingInspection(workbook, selection.readingId)
      : null,
  );

  const readWorkbook = $derived(facilitator.inspectWorkbook);
  const readResult = $derived(facilitator.result);
  const readParties = $derived(facilitator.estateAssessment?.parties ?? []);
  const ladderFloor = $derived(readResult?.overall.floor ?? null);
  const readAnswers = $derived(facilitator.inspectAnswers);
  const readLedger = $derived(facilitator.inspectLedger);
  const questionParties = $derived(facilitator.inspectParties);
  const question = $derived(
    readWorkbook && selection?.kind === 'question'
      ? (readWorkbook.objectives
          .flatMap((o) => o.questions)
          .find((q) => q.id === selection.questionId) ?? null)
      : null,
  );

  const openQuestion = (id: string): void => {
    facilitator.inspectQuestion(id);
  };
</script>

{#snippet questionView(subject: Extract<InspectSubject, { kind: 'question' }>)}
  {#if readWorkbook && question}
    <QuestionInspector
      workbook={readWorkbook}
      {question}
      parties={questionParties}
      answers={readAnswers}
      ledger={readLedger}
      target={subject.target}
    />
  {:else}
    <InspectorHint text={FACILITATOR_HINTS.questions} />
  {/if}
{/snippet}

{#snippet objectiveView()}
  <ObjectiveInspection
    {objective}
    roles={workbook?.roles ?? []}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet chipView()}
  <ChipInspection
    inspection={chip}
    onInspectQuestion={(id) => facilitator.inspectQuestion(id)}
  />
{/snippet}

{#snippet readingView()}
  <ReadingInspection
    inspection={reading}
    onOpenQuestion={(id) => facilitator.inspectQuestion(id)}
  />
{/snippet}

{#snippet ladderView()}
  {#if readWorkbook}
    <SealLadder sealLevels={readWorkbook.sealLevels} floor={ladderFloor} />
  {:else}
    <InspectorHint text="Load a workbook or assessment to read the instrument's SEAL scale." />
  {/if}
{/snippet}

{#snippet heatMarkView(subject: Extract<InspectSubject, { kind: 'heat-mark' }>)}
  <HeatMarkInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    axis={subject.axis}
    mark={subject.mark}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet estateSpokeView(subject: Extract<InspectSubject, { kind: 'estate-spoke' }>)}
  <EstateSpokeInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    spokeKey={subject.key}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet openUnitsView(subject: Extract<InspectSubject, { kind: 'open-units' }>)}
  <OpenUnitsInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    group={subject.group}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet dontKnowView()}
  <DontKnowInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet evidenceView(subject: Extract<InspectSubject, { kind: 'evidence' }>)}
  <EvidenceInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    objectiveId={subject.objectiveId}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet contributorView(subject: Extract<InspectSubject, { kind: 'contributor' }>)}
  <ContributorInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    name={subject.name}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet provenanceFactView(subject: Extract<InspectSubject, { kind: 'provenance-fact' }>)}
  <ProvenanceInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    fact={subject.fact}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet consistencyCheckView(subject: Extract<InspectSubject, { kind: 'consistency-check' }>)}
  <SecondLookInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    checkId={subject.checkId}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet staircaseRungView(subject: Extract<InspectSubject, { kind: 'staircase-rung' }>)}
  <StaircaseRungInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    floor={subject.floor}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet recommendationView(subject: Extract<InspectSubject, { kind: 'recommendation' }>)}
  <RecommendationInspection
    result={readResult}
    workbook={readWorkbook}
    parties={readParties}
    recommendationId={subject.recommendationId}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet estateView()}
  <!-- The facilitator's rail reads hints when nothing is selected. -->
  <InspectorHint text="Select an element to inspect." />
{/snippet}

<InspectorPanel
  {selection}
  {page}
  views={{
    question: questionView,
    objective: objectiveView,
    'instrument-chip': chipView,
    'instrument-reading': readingView,
    'seal-ladder': ladderView,
    'open-units': openUnitsView,
    'heat-mark': heatMarkView,
    'estate-spoke': estateSpokeView,
    'staircase-rung': staircaseRungView,
    'dont-know': dontKnowView,
    'consistency-check': consistencyCheckView,
    contributor: contributorView,
    'provenance-fact': provenanceFactView,
    evidence: evidenceView,
    recommendation: recommendationView,
    'estate-reading': estateView,
  } satisfies InspectorViews}
/>
