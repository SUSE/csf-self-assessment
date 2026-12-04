// The shell half of Facilitator Load: file IO, confirm gate, and applying an outcome.
import { decideFacilitatorLoad } from '@csf/platform';
import type { ConfirmCopy, FacilitatorLoadOutcome } from '@csf/platform';
import { openJsonFile } from '@csf/platform/file-io';
import { nowInstant } from './clock';
import type { Facilitator } from './facilitator/facilitator.svelte';

export type ConfirmGate = ConfirmCopy & { run: () => void };

type Deps = {
  facilitator: Facilitator;
  onApplied: () => void;
};

export class Load {
  error = $state<string | null>(null);
  gate = $state<ConfirmGate | null>(null);

  readonly #deps: Deps;

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  async open(): Promise<void> {
    const opened = await openJsonFile();
    if (!opened) return;
    let data: unknown;
    try {
      data = JSON.parse(opened.text);
    } catch {
      this.error = `“${opened.name}” is not valid JSON.`;
      return;
    }
    const { facilitator } = this.#deps;
    const outcome = decideFacilitatorLoad({
      data,
      name: opened.name,
      loaded: facilitator.active,
      merge: {
        active: facilitator.merge.workbookAssessment !== null,
        wa: facilitator.merge.workbookAssessment,
        incoming: facilitator.merge.incoming,
      },
      now: nowInstant(),
    });
    if (outcome.kind === 'error') {
      this.error = outcome.message;
      return;
    }
    if (outcome.confirm) {
      this.gate = { ...outcome.confirm, run: () => this.#apply(outcome) };
    } else {
      this.#apply(outcome);
    }
  }

  confirm(): void {
    const run = this.gate?.run;
    this.gate = null;
    run?.();
  }

  dismiss(): void {
    this.gate = null;
  }

  #apply(outcome: Exclude<FacilitatorLoadOutcome, { kind: 'error' }>): void {
    const { facilitator } = this.#deps;
    this.error = null;
    switch (outcome.kind) {
      case 'facilitator-workbook':
        facilitator.enter(outcome.workbook);
        break;
      case 'facilitator-finalized':
        facilitator.enterFinalized(outcome.assessment);
        break;
      case 'merge-start':
        facilitator.merge.start(outcome.wa, outcome.incoming);
        facilitator.section = 'merge';
        break;
      case 'merge-review':
        facilitator.merge.receive(outcome.partial);
        facilitator.section = 'merge';
        break;
    }
    this.#deps.onApplied();
  }
}

export function createLoad(deps: Deps): Load {
  return new Load(deps);
}
