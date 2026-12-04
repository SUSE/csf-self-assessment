// Browser Back/Forward: the live state read OUT as a FacilitatorStageView, a popped one
// written back IN.
import { onDestroy } from 'svelte';
import { NO_HISTORY_VIEW } from '@csf/platform';
import type { Target } from '@csf/platform';
import { createViewHistory } from '@csf/platform/view-history';
import type { InspectorSession } from '@csf/platform/ui/inspector';
import type { Facilitator } from './facilitator/facilitator.svelte';
import {
  facilitatorScreenKey,
  isFacilitatorStageView,
  sameFacilitatorStageView,
  type FacilitatorStageView,
} from './stage-view';

type Deps = {
  facilitator: Facilitator;
  inspector: InspectorSession;
};

export class StageRouter {
  readonly #deps: Deps;
  readonly #history: ReturnType<typeof createViewHistory<FacilitatorStageView>>;
  #lastScreen: string | null = null;

  // Snapshotted, not the raw proxy: history.state is structured-cloned, and a
  // `$state` proxy throws DataCloneError there.
  get view(): FacilitatorStageView {
    const { facilitator, inspector } = this.#deps;
    if (facilitator.active) {
      return {
        stage: 'facilitator',
        section: facilitator.section,
        selection: $state.snapshot(inspector.selection),
        history: facilitator.merge.historySnapshot(),
        overlay: facilitator.overlay?.kind ?? null,
      };
    }
    return { stage: 'empty' };
  }

  constructor(deps: Deps) {
    this.#deps = deps;
    this.#history = createViewHistory<FacilitatorStageView>(
      (v) => this.#apply(v),
      sameFacilitatorStageView,
      isFacilitatorStageView,
    );
    onDestroy(() => this.#history.destroy());

    $effect(() => {
      const view = this.view;
      if (view.stage !== 'facilitator') {
        this.#history.reflect(view);
        return;
      }
      const screen = facilitatorScreenKey(view.section, view.history, view.overlay);
      if (screen === this.#lastScreen) {
        this.#history.baseline(view);
        return;
      }
      this.#lastScreen = screen;
      this.#history.reflect(view);
    });
  }

  baseline(): void {
    this.#history.baseline(this.view);
  }

  openLanding(id: string, scroll: number): void {
    const { facilitator } = this.#deps;
    const base = facilitator.merge.historySnapshot() ?? NO_HISTORY_VIEW;
    this.#history.baseline({
      stage: 'facilitator',
      section: 'merge',
      selection: null,
      history: { ...base, landing: null, scroll, record: null },
      overlay: null,
    });
    facilitator.merge.history = { ...base, landing: id, scroll, record: null };
  }

  inspectFromLanding(questionId: string, target: Target): void {
    const { facilitator, inspector } = this.#deps;
    const unitTarget: Target = $state.snapshot(target);
    const anchored = {
      ...(facilitator.merge.historySnapshot() ?? NO_HISTORY_VIEW),
      record: { kind: 'answer' as const, questionId, target: unitTarget },
    };
    facilitator.merge.history = anchored;
    this.#history.baseline({
      stage: 'facilitator',
      section: 'merge',
      selection: null,
      history: anchored,
      overlay: null,
    });
    inspector.show({ kind: 'question', questionId, target: unitTarget });
    facilitator.section = 'questions';
  }

  #apply(v: FacilitatorStageView): void {
    const { facilitator, inspector } = this.#deps;
    if (v.stage === 'facilitator') {
      facilitator.section = v.section;
      if (v.overlay === 'recommendations') facilitator.openRecommendations();
      else facilitator.overlay = null;
      inspector.selection = v.selection;
      facilitator.merge.history = v.history;
    }
  }
}

export function createStageRouter(deps: Deps): StageRouter {
  return new StageRouter(deps);
}
