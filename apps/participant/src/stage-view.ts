// The view CODEC for the Participant application: what a screen looks like written into
// history.state, and how to tell one back out of an untrusted blob. Pure, so the guard
// and the equality are testable without mounting the app.
import { isTileId, type TileId } from '@csf/platform';
import { isAssessmentSection, type AssessmentSection } from '@csf/platform/ui/assessment-toolbar';

export type ParticipantStageView =
  | { stage: 'empty' }
  | {
      stage: 'fill';
      view: 'fill' | 'questions-index' | 'read' | 'recommendations';
      section: AssessmentSection;
      focus: string | null;
      maximised: TileId | null;
    };

export function isParticipantStageView(raw: unknown): raw is ParticipantStageView {
  if (raw === null || typeof raw !== 'object') return false;
  const v = raw as {
    stage?: unknown;
    view?: unknown;
    section?: unknown;
    focus?: unknown;
    maximised?: unknown;
  };
  if (v.stage === 'empty') return true;
  return (
    v.stage === 'fill' &&
    (v.view === 'fill' ||
      v.view === 'questions-index' ||
      v.view === 'read' ||
      v.view === 'recommendations') &&
    isAssessmentSection(v.section) &&
    (v.focus === null || typeof v.focus === 'string') &&
    (v.maximised === null || isTileId(v.maximised))
  );
}

export function sameParticipantStageView(a: ParticipantStageView, b: ParticipantStageView): boolean {
  if (a.stage !== b.stage) return false;
  if (a.stage === 'fill' && b.stage === 'fill') {
    return (
      a.view === b.view &&
      a.section === b.section &&
      a.focus === b.focus &&
      a.maximised === b.maximised
    );
  }
  return true;
}
