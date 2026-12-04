// The shell half of Participant Load: file IO, confirm gate, and applying an outcome.
import { decideParticipantLoad } from '@csf/platform';
import type { ConfirmCopy, ParticipantLoadOutcome } from '@csf/platform';
import { openJsonFile } from '@csf/platform/file-io';
import type { Fill } from './fill/fill.svelte';

export type ConfirmGate = ConfirmCopy & { run: () => void };

type Deps = {
  fill: Fill;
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
    const { fill } = this.#deps;
    const outcome = decideParticipantLoad({
      data,
      name: opened.name,
      loaded: fill.loaded,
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

  #apply(outcome: Exclude<ParticipantLoadOutcome, { kind: 'error' }>): void {
    const { fill } = this.#deps;
    this.error = null;
    switch (outcome.kind) {
      case 'fill-workbook-assessment':
        fill.enterFromWorkbookAssessment(outcome.wa);
        break;
      case 'fill-assessment':
        fill.enterFromAssessment(outcome.assessment);
        break;
    }
    this.#deps.onApplied();
  }
}

export function createLoad(deps: Deps): Load {
  return new Load(deps);
}
