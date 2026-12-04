<script lang="ts">
  import { Hud } from '@csf/platform/ui/hud';
  import { PartialSummary } from '@csf/platform/ui/partial-summary';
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
  import type { Fill } from './fill/fill.svelte';

  type Props = {
    fill: Fill;
    /** What this screen reads when nothing is selected.*/
    page: InspectSubject | null;
  };
  let { fill, page }: Props = $props();

  const inspector = getInspector();
  const selection = $derived(inspector?.selection ?? null);

  const workbook = $derived(fill.workbook);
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

  const readWorkbook = $derived(fill.workbook);
  const readResult = $derived(fill.result);
  const readParties = $derived(fill.allParties);
  const ladderFloor = $derived(readResult?.overall.floor ?? null);
  const readAnswers = $derived(fill.answers);
  const readLedger: [] = [];
  const questionParties = $derived(fill.allParties);
  const question = $derived(
    readWorkbook && selection?.kind === 'question'
      ? (readWorkbook.objectives
          .flatMap((o) => o.questions)
          .find((q) => q.id === selection.questionId) ?? null)
      : null,
  );

  const openQuestion = (id: string): void => {
    fill.openQuestion(id);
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
    <InspectorHint text="Select a question to inspect its details." />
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
    onInspectQuestion={openQuestion}
  />
{/snippet}

{#snippet readingView()}
  <ReadingInspection
    inspection={reading}
    onOpenQuestion={openQuestion}
  />
{/snippet}

{#snippet ladderView()}
  {#if readWorkbook}
    <SealLadder sealLevels={readWorkbook.sealLevels} floor={ladderFloor} />
  {:else}
    <InspectorHint text="Load an assessment to read the instrument's SEAL scale." />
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
  {#if fill.isFinalized}
    <Hud result={fill.result} workbook={fill.workbook} />
  {:else}
    <PartialSummary
      workbook={fill.workbook}
      parties={fill.allParties}
      answers={fill.answers}
      claims={fill.claims}
      onOpenQuestion={openQuestion}
    />
  {/if}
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
