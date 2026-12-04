// Browser Back/Forward: the live state read OUT as a ParticipantStageView, a popped one
// written back IN.
import { onDestroy } from 'svelte';
import { createViewHistory } from '@csf/platform/view-history';
import type { Fill } from './fill/fill.svelte';
import {
  isParticipantStageView,
  sameParticipantStageView,
  type ParticipantStageView,
} from './stage-view';

type Deps = {
  fill: Fill;
};

export class StageRouter {
  readonly #deps: Deps;
  readonly #history: ReturnType<typeof createViewHistory<ParticipantStageView>>;

  get view(): ParticipantStageView {
    const { fill } = this.#deps;
    if (fill.workbook === null) return { stage: 'empty' };
    return {
      stage: 'fill',
      view: fill.mode,
      section: fill.section,
      focus: fill.focusId,
      maximised: fill.maximisedTile,
    };
  }

  constructor(deps: Deps) {
    this.#deps = deps;
    this.#history = createViewHistory<ParticipantStageView>(
      (v) => this.#apply(v),
      sameParticipantStageView,
      isParticipantStageView,
    );
    onDestroy(() => this.#history.destroy());

    $effect(() => {
      const view = this.view;
      this.#history.reflect(view);
    });
  }

  baseline(): void {
    this.#history.baseline(this.view);
  }

  #apply(v: ParticipantStageView): void {
    const { fill } = this.#deps;
    if (v.stage === 'fill') {
      fill.mode = v.view;
      fill.section = v.section;
      fill.focusId = v.focus;
      fill.maximisedTile = v.maximised;
    }
  }
}

export function createStageRouter(deps: Deps): StageRouter {
  return new StageRouter(deps);
}
