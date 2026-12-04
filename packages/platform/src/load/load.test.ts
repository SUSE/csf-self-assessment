import { describe, expect, it } from 'vitest';
import { WorkbookSchema } from '../schema';
import type { Assessment, Party, WorkbookAssessment } from '../schema';
import { workbookAssessmentOf } from '../setup';
import { assessmentOf } from '../assessment';
import {
  decideLoad,
  decideParticipantLoad,
  decideFacilitatorLoad,
  type LoadInput,
  type FacilitatorLoadInput,
} from './index';

const wb = WorkbookSchema.parse({
  meta: { id: 'w', version: '1', title: 'W' },
  sealLevels: [
    { seal: 0, name: 'S0', description: 'd' },
    { seal: 4, name: 'S4', description: 'd' },
  ],
  dimensions: [
    { id: 'compute', name: 'Compute', critical: true },
    { id: 'storage', name: 'Storage', critical: false },
  ],
  roles: [{ id: 'LEG', name: 'Legal' }],
  parties: [
    { id: 'institution', name: 'Institution', kind: 'assessed' },
    { id: 'primary-provider', name: 'Primary provider', kind: 'third-party' },
  ],
  objectives: [
    {
      id: 'O1',
      name: 'One',
      weight: 100,
      questions: [
        { id: 'q1', scope: 'party', text: 't', why: 'w', role: 'LEG', defaultMateriality: 'material', ladder: [{ id: 'choice-1', description: 'r', points: 0, seal: 0 }] },
      ],
    },
  ],
});

const parties: Party[] = [
  { id: 'inst', name: 'Institution', type: 'institution', serves: [] },
  { id: 'primary', name: 'Primary provider', type: 'primary-provider', serves: ['compute', 'storage'] },
];

const wa: WorkbookAssessment = workbookAssessmentOf({
  workbook: wb,
  estate: 'Acme',
  parties,
  id: 'wa-1',
  createdAt: '2026-08-02T00:00:00Z',
});

const partial: Assessment = assessmentOf(wb, 'Acme', parties, [], {
  kind: 'partial',
  workbookAssessment: 'wa-1',
  participant: { name: 'Alice' },
  claims: [],
  partiesAdded: [],
});

const finalized: Assessment = assessmentOf(wb, 'Acme', parties, [], {
  kind: 'finalized',
  workbookAssessment: 'wa-1',
  ledger: [],
});

const staleWb = WorkbookSchema.parse({ ...JSON.parse(JSON.stringify(wb)), meta: { id: 'w', version: '9.9.9', title: 'W' } });
const stalePartial: Assessment = assessmentOf(staleWb, 'Acme', parties, [], {
  kind: 'partial',
  workbookAssessment: 'wa-1',
  participant: { name: 'Bob' },
  claims: [],
  partiesAdded: [],
});

const NOW = '2026-08-07T00:00:00Z';
function decide(data: unknown, mode: LoadInput['mode'], merge?: LoadInput['merge']) {
  return decideLoad({
    data,
    name: 'f.json',
    mode,
    merge: merge ?? { active: false, wa: null, incoming: null },
    now: NOW,
  });
}

describe('decideLoad — the artifact + mode choose the action', () => {
  describe('from empty (the first load sets the mode)', () => {
    it('a bare workbook enters Facilitator, no confirm', () => {
      const out = decide(wb, 'empty');
      expect(out.kind).toBe('facilitator-workbook');
      expect(out.kind === 'facilitator-workbook' && out.confirm).toBeNull();
    });

    it('a workbook-assessment enters the fill flow, no confirm', () => {
      const out = decide(wa, 'empty');
      expect(out.kind).toBe('fill-workbook-assessment');
      expect(out.kind === 'fill-workbook-assessment' && out.confirm).toBeNull();
    });

    it('a saved partial enters the fill flow, no confirm', () => {
      const out = decide(partial, 'empty');
      expect(out.kind).toBe('fill-assessment');
      expect(out.kind === 'fill-assessment' && out.confirm).toBeNull();
    });

    it('a finalized assessment enters the fill flow (to read)', () => {
      expect(decide(finalized, 'empty').kind).toBe('fill-assessment');
    });
  });

  describe('in Facilitator mode (Load feeds the merge, never switches role)', () => {
    it('a workbook-assessment starts a merge with nothing under review', () => {
      const out = decide(wa, 'facilitator');
      expect(out.kind).toBe('merge-start');
      if (out.kind !== 'merge-start') throw new Error('unreachable');
      expect(out.wa).toEqual(wa);
      expect(out.incoming).toBeNull();
      expect(out.confirm).not.toBeNull();
      expect(out.confirm?.title).toBe('Start merging?');
    });

    it('a returned partial starts a merge and goes under review', () => {
      const out = decide(partial, 'facilitator');
      expect(out.kind).toBe('merge-start');
      if (out.kind !== 'merge-start') throw new Error('unreachable');
      expect(out.wa.meta.id).toBe(partial.meta.workbookAssessment);
      expect(out.incoming).toEqual(partial);
      expect(out.confirm).not.toBeNull();
    });

    it('a second partial goes under review', () => {
      const out = decide(partial, 'facilitator', { active: true, wa, incoming: null });
      expect(out.kind).toBe('merge-review');
      if (out.kind !== 'merge-review') throw new Error('unreachable');
      expect(out.partial).toEqual(partial);
    });

    it('a partial is refused while one is under review', () => {
      const under = assessmentOf(wb, 'Acme', parties, [], {
        kind: 'partial',
        workbookAssessment: 'wa-1',
        participant: { name: 'Alex' },
        claims: [],
        partiesAdded: [],
      });
      const out = decide(partial, 'facilitator', { active: true, wa, incoming: under });
      expect(out.kind).toBe('error');
      if (out.kind !== 'error') throw new Error('unreachable');
      expect(out.message).toContain('f.json');
      expect(out.message).toContain('Alex');
    });

    it('a version mismatch still refuses', () => {
      const out = decide(stalePartial, 'facilitator', { active: true, wa, incoming: null });
      expect(out.kind).toBe('error');
      if (out.kind !== 'error') throw new Error('unreachable');
      expect(out.message).toContain('9.9.9');
      expect(out.message).toContain('@1');
    });

    it('a bare workbook replaces the instrument, behind a confirm', () => {
      const out = decide(wb, 'facilitator');
      expect(out.kind).toBe('facilitator-workbook');
      expect(out.kind === 'facilitator-workbook' && out.confirm?.title).toBe('Replace the workbook?');
    });
  });

  describe('in fill mode (Load replaces the assessment; a workbook needs a Reset)', () => {
    it('another workbook-assessment replaces, behind a confirm', () => {
      const out = decide(wa, 'fill');
      expect(out.kind).toBe('fill-workbook-assessment');
      expect(out.kind === 'fill-workbook-assessment' && out.confirm?.action).toBe('Discard & load');
    });

    it('another assessment replaces, behind a confirm', () => {
      const out = decide(partial, 'fill');
      expect(out.kind).toBe('fill-assessment');
      expect(out.kind === 'fill-assessment' && out.confirm).not.toBeNull();
    });

    it('a bare workbook is refused — Reset first to switch modes', () => {
      const out = decide(wb, 'fill');
      expect(out.kind).toBe('error');
      expect(out.kind === 'error' && out.message).toContain('Reset the app first');
    });
  });

  describe('facilitator — a finalized assessment', () => {
    it('opens as the estate of record', () => {
      const out = decide(finalized, 'facilitator');
      expect(out.kind).toBe('facilitator-finalized');
      if (out.kind !== 'facilitator-finalized') throw new Error('expected the estate of record');
      expect(out.assessment.meta.workbookAssessment).toBe('wa-1');
      expect(out.confirm?.action).toBe('Open finalized');
    });

    it('is never refused because a merge is open', () => {
      const out = decide(finalized, 'facilitator', { active: true, wa, incoming: null });
      expect(out.kind).toBe('facilitator-finalized');
    });

    it('refuses a version mismatch', () => {
      const doctored = { ...finalized, meta: { ...finalized.meta, workbookVersion: '9.9.9' } };
      const out = decide(doctored, 'facilitator');
      expect(out.kind).toBe('error');
      expect(out.kind === 'error' && out.message.endsWith('Version mismatches are not opened.')).toBe(true);
    });

    it('leaves the other routes alone', () => {
      expect(decide(finalized, 'empty').kind).toBe('fill-assessment');
      expect(decide(partial, 'facilitator').kind).toBe('merge-start');
    });
  });

  describe('integrity + junk', () => {
    it('refuses a workbook-assessment whose declared workbook id ≠ embedded', () => {
      const doctored = { ...wa, meta: { ...wa.meta, workbookId: 'nope' } };
      const out = decide(doctored, 'empty');
      expect(out.kind).toBe('error');
      expect(out.kind === 'error' && out.message).toContain('Version mismatches');
    });

    it('rejects an unrecognised object', () => {
      expect(decide({ hello: 'world' }, 'empty').kind).toBe('error');
    });

    it('warns specifically when loading a workbook draft that has authoring issues (e.g. empty questions)', () => {
      const draftWithEmptyQuestions = {
        ...JSON.parse(JSON.stringify(wb)),
        objectives: [
          {
            id: 'O1',
            name: 'One',
            weight: 100,
            questions: [],
          },
        ],
      };

      for (const mode of ['empty', 'facilitator', 'fill'] as const) {
        const out = decide(draftWithEmptyQuestions, mode);
        expect(out).toEqual({
          kind: 'error',
          message:
            '“f.json” is a workbook draft with 1 authoring issue (e.g. Add at least one question to this objective): workbooks with issues cannot be used for assessments. Open it in author.html to review and fix all issues before loading.',
        });
      }
    });

    it('reports multiple issues count when draft has several issues', () => {
      const draftWithMultipleIssues = {
        ...JSON.parse(JSON.stringify(wb)),
        objectives: [
          {
            id: 'O1',
            name: 'One',
            weight: 80, // R1: weights must sum to 100
            questions: [], // Field: at least one question
          },
        ],
      };

      const out = decide(draftWithMultipleIssues, 'empty');
      expect(out.kind).toBe('error');
      if (out.kind === 'error') {
        expect(out.message).toContain('workbook draft with 2 authoring issues');
        expect(out.message).toContain('author.html');
      }
    });

    it('warns specifically when an artifact carries an embedded workbook draft with issues', () => {
      const waWithDraftWorkbook = {
        schemaVersion: '2.0',
        meta: {
          id: 'wa-1',
          estate: 'Acme',
          workbookId: 'w',
          workbookVersion: '1',
          createdAt: '2026-08-02T00:00:00Z',
        },
        workbook: {
          ...JSON.parse(JSON.stringify(wb)),
          objectives: [
            {
              id: 'O1',
              name: 'One',
              weight: 100,
              questions: [],
            },
          ],
        },
        parties,
      };

      const out = decide(waWithDraftWorkbook, 'empty');
      expect(out.kind).toBe('error');
      if (out.kind === 'error') {
        expect(out.message).toContain('carries a workbook draft with 1 authoring issue');
        expect(out.message).toContain('author.html');
      }
    });

    it('refuses a legacy file using grain format with guidance to use migrator.html', () => {
      const legacyWb = {
        meta: { id: 'w', version: '1', title: 'W' },
        sealLevels: [{ seal: 0, name: 'S0', description: 'd' }],
        dimensions: [{ id: 'compute', name: 'Compute', critical: true }],
        roles: [{ id: 'LEG', name: 'Legal' }],
        parties: [{ id: 'institution', name: 'Institution', kind: 'assessed' }],
        objectives: [
          {
            id: 'O1',
            name: 'One',
            weight: 100,
            questions: [
              { id: 'q1', grain: 'party', text: 't', role: 'LEG', defaultMateriality: 'material', ladder: [{ id: 'c1', description: 'r', points: 0, seal: 0 }] },
            ],
          },
        ],
      };
      const out = decideLoad({
        data: legacyWb,
        name: 'legacy-workbook.json',
        mode: 'empty',
        now: '2026-08-02T00:00:00Z',
        merge: { active: false, wa: null, incoming: null },
      });
      expect(out).toEqual({
        kind: 'error',
        message: 'Refusing “legacy-workbook.json”: this file uses the legacy schema format (v1.0). Use migrator.html to upgrade it to “2.0”.',
      });
    });
  });
});

describe('decideParticipantLoad — dedicated participant decider', () => {
  it('accepts workbook-assessment without confirm when not loaded', () => {
    const out = decideParticipantLoad({ data: wa, name: 'f.json', loaded: false });
    expect(out.kind).toBe('fill-workbook-assessment');
    if (out.kind !== 'fill-workbook-assessment') throw new Error('unreachable');
    expect(out.wa).toEqual(wa);
    expect(out.confirm).toBeNull();
  });

  it('accepts workbook-assessment with confirm when already loaded', () => {
    const out = decideParticipantLoad({ data: wa, name: 'f.json', loaded: true });
    expect(out.kind).toBe('fill-workbook-assessment');
    if (out.kind !== 'fill-workbook-assessment') throw new Error('unreachable');
    expect(out.confirm).not.toBeNull();
    expect(out.confirm?.action).toBe('Discard & load');
  });

  it('accepts partial assessment without confirm when not loaded', () => {
    const out = decideParticipantLoad({ data: partial, name: 'f.json', loaded: false });
    expect(out.kind).toBe('fill-assessment');
    if (out.kind !== 'fill-assessment') throw new Error('unreachable');
    expect(out.assessment).toEqual(partial);
    expect(out.confirm).toBeNull();
  });

  it('accepts partial assessment with confirm when already loaded', () => {
    const out = decideParticipantLoad({ data: partial, name: 'f.json', loaded: true });
    expect(out.kind).toBe('fill-assessment');
    if (out.kind !== 'fill-assessment') throw new Error('unreachable');
    expect(out.confirm?.action).toBe('Discard & load');
  });

  it('accepts finalized assessment (to read)', () => {
    const out = decideParticipantLoad({ data: finalized, name: 'f.json', loaded: false });
    expect(out.kind).toBe('fill-assessment');
  });

  it('rejects a bare workbook with explicit guidance', () => {
    const out = decideParticipantLoad({ data: wb, name: 'f.json', loaded: false });
    expect(out).toEqual({
      kind: 'error',
      message: '“f.json” is a raw workbook. Participants require a workbook-assessment file configured by the facilitator.',
    });
  });

  it('refuses version mismatches', () => {
    const doctored = { ...wa, meta: { ...wa.meta, workbookId: 'nope' } };
    const out = decideParticipantLoad({ data: doctored, name: 'f.json', loaded: false });
    expect(out.kind).toBe('error');
    if (out.kind !== 'error') throw new Error('unreachable');
    expect(out.message).toContain('Version mismatches');
  });

  it('refuses legacy files', () => {
    const legacy = {
      meta: { id: 'w', version: '1', title: 'W' },
      sealLevels: [{ seal: 0, name: 'S0', description: 'd' }],
      dimensions: [{ id: 'compute', name: 'Compute', critical: true }],
      roles: [{ id: 'LEG', name: 'Legal' }],
      parties: [{ id: 'institution', name: 'Institution', kind: 'assessed' }],
      objectives: [
        {
          id: 'O1',
          name: 'One',
          weight: 100,
          questions: [
            { id: 'q1', grain: 'party', text: 't', role: 'LEG', defaultMateriality: 'material', ladder: [{ id: 'c1', description: 'r', points: 0, seal: 0 }] },
          ],
        },
      ],
    };
    const out = decideParticipantLoad({ data: legacy, name: 'legacy.json', loaded: false });
    expect(out.kind).toBe('error');
    if (out.kind !== 'error') throw new Error('unreachable');
    expect(out.message).toContain('migrator.html');
  });
});

describe('decideFacilitatorLoad — dedicated facilitator decider', () => {
  function decideFac(data: unknown, loaded = false, merge?: FacilitatorLoadInput['merge']) {
    return decideFacilitatorLoad({
      data,
      name: 'f.json',
      loaded,
      merge: merge ?? { active: false, wa: null, incoming: null },
      now: NOW,
    });
  }

  it('accepts a bare workbook without confirm when empty', () => {
    const out = decideFac(wb, false);
    expect(out.kind).toBe('facilitator-workbook');
    if (out.kind !== 'facilitator-workbook') throw new Error('unreachable');
    expect(out.workbook).toEqual(wb);
    expect(out.confirm).toBeNull();
  });

  it('accepts a bare workbook with confirm when already loaded', () => {
    const out = decideFac(wb, true);
    expect(out.kind).toBe('facilitator-workbook');
    if (out.kind !== 'facilitator-workbook') throw new Error('unreachable');
    expect(out.confirm?.title).toBe('Replace the workbook?');
  });

  it('accepts workbook-assessment to start merge without confirm when empty', () => {
    const out = decideFac(wa, false);
    expect(out.kind).toBe('merge-start');
    if (out.kind !== 'merge-start') throw new Error('unreachable');
    expect(out.wa).toEqual(wa);
    expect(out.incoming).toBeNull();
    expect(out.confirm).toBeNull();
  });

  it('accepts workbook-assessment with confirm when already loaded', () => {
    const out = decideFac(wa, true);
    expect(out.kind).toBe('merge-start');
    if (out.kind !== 'merge-start') throw new Error('unreachable');
    expect(out.confirm?.title).toBe('Start merging?');
  });

  it('starts a merge from a returned partial', () => {
    const out = decideFac(partial, false);
    expect(out.kind).toBe('merge-start');
    if (out.kind !== 'merge-start') throw new Error('unreachable');
    expect(out.wa.meta.id).toBe(partial.meta.workbookAssessment);
    expect(out.incoming).toEqual(partial);
  });

  it('adds a partial to an active merge under review', () => {
    const out = decideFac(partial, true, { active: true, wa, incoming: null });
    expect(out.kind).toBe('merge-review');
    if (out.kind !== 'merge-review') throw new Error('unreachable');
    expect(out.partial).toEqual(partial);
  });

  it('refuses a partial while one is already under review', () => {
    const under = assessmentOf(wb, 'Acme', parties, [], {
      kind: 'partial',
      workbookAssessment: 'wa-1',
      participant: { name: 'Alex' },
      claims: [],
      partiesAdded: [],
    });
    const out = decideFac(partial, true, { active: true, wa, incoming: under });
    expect(out.kind).toBe('error');
    if (out.kind !== 'error') throw new Error('unreachable');
    expect(out.message).toContain('Alex');
  });

  it('opens a finalized assessment as estate of record', () => {
    const out = decideFac(finalized, false);
    expect(out.kind).toBe('facilitator-finalized');
    if (out.kind !== 'facilitator-finalized') throw new Error('unreachable');
    expect(out.assessment).toEqual(finalized);
    expect(out.confirm).toBeNull();
  });

  it('opens a finalized assessment with confirm when already loaded', () => {
    const out = decideFac(finalized, true);
    expect(out.kind).toBe('facilitator-finalized');
    if (out.kind !== 'facilitator-finalized') throw new Error('unreachable');
    expect(out.confirm?.title).toBe('Open the finalized assessment?');
  });

  it('refuses version mismatch on finalized assessment', () => {
    const doctored = { ...finalized, meta: { ...finalized.meta, workbookVersion: '9.9.9' } };
    const out = decideFac(doctored, false);
    expect(out.kind).toBe('error');
    if (out.kind !== 'error') throw new Error('unreachable');
    expect(out.message).toContain('Version mismatches are not opened.');
  });
});
