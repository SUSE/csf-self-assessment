// The view CODEC for the Facilitator application: what a screen looks like written into
// history.state, and how to tell one back out of an untrusted blob. Pure, so the guard
// and the equality are testable without mounting the app.
import { isHistoryView, sameHistoryView, type HistoryView } from '@csf/platform';
import {
  isFacilitatorOverlayKind,
  isFacilitatorSection,
  type FacilitatorOverlayKind,
  type FacilitatorSection,
} from '@csf/platform/ui/facilitator-toolbar';
import { isInspectSelection, sameSelection, type InspectSelection } from '@csf/platform/ui/inspector';

export type FacilitatorStageView =
  | { stage: 'empty' }
  | {
      stage: 'facilitator';
      section: FacilitatorSection;
      selection: InspectSelection | null;
      history: HistoryView | null;
      // The destination shown instead of the section, or null for the section itself.
      overlay: FacilitatorOverlayKind | null;
    };

export function isFacilitatorStageView(raw: unknown): raw is FacilitatorStageView {
  if (raw === null || typeof raw !== 'object') return false;
  const v = raw as {
    stage?: unknown;
    section?: unknown;
    selection?: unknown;
    history?: unknown;
    overlay?: unknown;
  };
  if (v.stage === 'empty') return true;
  if (v.stage === 'facilitator') {
    return (
      isFacilitatorSection(v.section) &&
      (v.selection === null || isInspectSelection(v.selection)) &&
      (v.history === null || isHistoryView(v.history)) &&
      (v.overlay === null || isFacilitatorOverlayKind(v.overlay))
    );
  }
  return false;
}

export function sameFacilitatorStageView(a: FacilitatorStageView, b: FacilitatorStageView): boolean {
  if (a.stage !== b.stage) return false;
  if (a.stage === 'facilitator' && b.stage === 'facilitator') {
    return (
      a.section === b.section &&
      a.overlay === b.overlay &&
      sameSelection(a.selection, b.selection) &&
      sameHistoryView(a.history, b.history)
    );
  }
  return true;
}

export function facilitatorScreenKey(
  section: FacilitatorSection,
  history: HistoryView | null,
  overlay: FacilitatorOverlayKind | null,
): string {
  if (overlay !== null) return overlay;
  if (section !== 'merge') return section;
  return history === null ? 'merge/review' : `merge/${history.landing ?? 'list'}`;
}
