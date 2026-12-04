# Cloud Sovereignty Framework Self-Assessment

[![Verify](https://github.com/SUSE/csf-self-assessment/actions/workflows/verify.yml/badge.svg)](https://github.com/SUSE/csf-self-assessment/actions/workflows/verify.yml)

An offline, workshop-oriented platform for authoring self-assessment instruments,
collecting participant answers, reconciling them, and producing a defensible
reading of an organisation's cloud sovereignty exposure.

The included Cloud Sovereignty workbook adapts the European Commission's Cloud
Sovereignty Framework<sup>1</sup> from supplier-ranking material into a
self-assessment for an estate the organisation already operates. It contains 8
objectives, 35 questions, 10 technical dimensions, 6 participant roles, and 4
party types. The EC framework is reference material and an example of good
practice here, not a certification or conformance target.

The product is broader than that one workbook: the Author app can create and
quality-check other assessment instruments using the same workbook model.

For the project's precise vocabulary—Workbook, Estate, Rung, Claim, Partial,
Landing, SEAL, and related terms—see [Overview](./docs/overview.md) and
[Assessment Flow](./docs/assessment-flow.md).

## What is included

The platform has three standalone HTML applications:

- **Author** creates and edits workbooks. Its workbench covers objectives,
  questions and ladders, dimensions and strata, roles, party types,
  recommendations, and reference test estates. Authors can preview the
  participant experience and inspect a test estate in the dashboard,
  recommendations, and printable report surfaces.
- **Assessment** serves two personas. Facilitators prepare an estate, merge
  returned participant files, inspect analytics and recommendations, and print
  reports. Participants declare the roles, dimensions, and parties they can
  speak for, answer that scope, and export their contribution.
- **Migrator** upgrades legacy v1 (`grain`) workbooks, workbook-assessments,
  and assessment files to the canonical v2 (`scope`) format completely offline
  in the browser.

There is no server, account system, database, telemetry, or runtime network
dependency. JSON files are the interchange format, and in-progress work is kept
in browser local storage until it is exported.

## Documentation

The project includes guided and technical documentation structured for different audiences:

### For Workshop Participants & Facilitators (Operational Guides)
- [What the Self-Assessment Is](./docs/guides/what-it-is/README.md) — Introduces the conceptual design of the self-assessment and explains why the toolkit exists.
- [Workshop Manual](./docs/guides/workshop-manual/README.md) — Describes how to prepare checklists, run the half-day session, and follow up on the results.

### For Authors, Developers & Auditors (Technical Reference Sheets)
- [Authoring Guide](./docs/authoring.md) — Explains the detailed mechanics of workbook schemas, answer ladders, and question design.
- [Workshop Flow Guide](./docs/assessment-flow.md) — Outlines sequential landing, merge ledgers, and conflict resolution rules.
- [Scoring Analysis](./docs/scoring.md) — Compares our scoring engine against the original European Commission reference calculator.
- [Agent & Developer Guide](./AGENTS.md) — Concise invariants, rules, and task-driven file routing for AI agents and developers.

## Workshop flow

1. **Author** — Create or import a workbook, edit the instrument, resolve its
   validation and quality issues, exercise its test estates, and export the
   workbook JSON.
2. **Prepare** — Load the workbook in Assessment, inspect it, name the estate,
   seed the concrete parties/providers involved, and export a self-contained
   workbook-assessment JSON.
3. **Fill** — Each participant loads the workbook-assessment, enters their name,
   composes one or more claims, answers only the units covered by those claims,
   and exports a partial JSON.
4. **Land** — The facilitator loads partials one at a time. First, the facilitator
   reconciles the parties. Then, the facilitator reviews answer clashes using their
   provenance and authority. Every accepted answer unit receives an append-only
   ledger record. This includes undisputed units.
5. **Read and report** — The dashboard, recommendations page, and printable
   report read the current assessment. A finalised assessment can be exported
   after at least one partial has landed and no landing remains under review.

Files are version-checked against the embedded workbook. This is a pre-1.0
project: superseded formats are rejected rather than migrated.

## Scoring model

The engine deliberately keeps two outputs separate:

- **SEAL floor (0–4)** is a gate: the minimum over answers that the workbook
  marks as gating, including dimension answers only where their dimension is
  critical. One low gating answer can set the whole floor.
- **Sovereignty Score (0–100)** is a weighted ranking measure based on authored
  rung points. Both `material` and `ranking` questions contribute. However, `ranking`
  questions never affect the SEAL floor.

Unanswered, don't-know, and not-applicable are distinct states. The floor is
never presented without its unknown count, and a floor calculated from an
incomplete assessment is an upper bound that can only fall as more answers are
landed.

The schemas in `packages/platform/src/schema/` and the evaluator in
`packages/platform/src/score-engine/` are the implementation sources of truth.
See [the authoring guide](./docs/authoring.md) for the full mechanics
and [the scoring analysis](./docs/scoring.md) for comparison with the EC
reference calculator.

## Requirements

- Node.js 26 or newer
- pnpm 12.23.0. The repository pins this version in `devEngines.packageManager`.

Use pnpm. Do not use npm, yarn, or any other package manager in this workspace.

```sh
pnpm install --frozen-lockfile
```

Normal development and the standalone HTML builds require no environment file
or external service.

## Development

Start both Vite applications:

```sh
pnpm dev
```

- Author: http://localhost:5173/
- Facilitator: http://localhost:5174/
- Participant: http://localhost:5175/
- Migrator: http://localhost:5176/

Build the four offline, single-file applications:

```sh
pnpm build
```

The outputs are:

- `apps/author/dist/author.html`
- `apps/facilitator/dist/facilitator.html`
- `apps/participant/dist/participant.html`
- `apps/migrator/dist/migrator.html`

They can be opened directly from disk or distributed on an internal share. The
build runs the offline gate, which rejects runtime URLs, remote fonts, external
scripts, and other network dependencies.

Useful checks and tools:

```sh
pnpm lint                       # ESLint across the workspace
pnpm typecheck                  # TypeScript and Svelte checks in every package
pnpm test                       # Tool and platform unit tests
pnpm check:offline              # Verify built HTML is self-contained
pnpm schema:export              # Generate tools/csf-workbook.schema.json from platform schema
pnpm schema:check               # Verify tools/csf-workbook.schema.json matches schema
node tools/validate-workbook.mjs path/to/workbook.json # Validate workbook JSON against schema and R1-R23 invariants
node tools/migrate.mjs samples/ # Batch migrate files from v1 grain to v2 scope
node tools/migrate.mjs --check  # Verify files use canonical v2 scope
pnpm verify                     # Full CI-equivalent validation and build
```

## AI-assisted workbook authoring

Creating a valid CSF workbook requires following strict structural schemas and 23 relational rules (such as objective weights that total 100, monotonic ladders, and valid role assignments). This project provides several tools to help humans and AI agents author valid instruments:

- **AI Prompt Helper in Author:** In the Author application toolbar, click the **AI prompt helper** button (sparkles icon) to generate a tailored prompt. Choose between a self-contained prompt with the JSON schema embedded, or a compact prompt with a downloadable schema file (`tools/csf-workbook.schema.json`). Copy the prompt into any AI assistant (such as ChatGPT, Claude, or Gemini), and import the resulting JSON directly into Author.
- **Agent Skill (`tools/skill/`):** The canonical source package for the `csf-authoring` agent skill. It is maintained and verified in this repository to keep it synchronized with application schema rules. To use the skill with an AI coding assistant (such as Gemini CLI, Claude Code, or Cursor), copy or install the `tools/skill/` folder into your agent's skills directory (for example `.agents/skills/csf-authoring/` or `~/.agents/skills/csf-authoring/`). It bundles:
  - `SKILL.md`: Guidance on the seven core authoring decisions and 23 relational invariants.
  - `scripts/validate-workbook.mjs`: Standalone, zero-dependency validation script.
  - `assets/starter-workbook.json`: Full starter workbook template for bootstrapping instruments.
  - `evals/evals.json`: Standardized evaluation test cases.
- **Standalone Validator CLI (`tools/validate-workbook.mjs`):** Run `node tools/validate-workbook.mjs <file.json>` to validate any workbook. It reports exact rule identifiers (such as `R1: weightsTotal100` or `R22: pointsNeverFall`) and JSON paths for fast iteration.
- **JSON Schema (`tools/csf-workbook.schema.json`):** Standard JSON Schema (Draft 7) generated directly from the platform schema. You can attach this file directly to AI conversations or reference it in automated tooling.

The standard pull-request and `main` workflow runs on Node 26 and
Ubuntu 24.04. See [verify.yml](./.github/workflows/verify.yml) for details.
Releases publish automatically when pushing a version tag. See
[release.yml](./.github/workflows/release.yml) and the
[Contributing Guide](./CONTRIBUTING.md#release-process) for details.

## Repository layout

```text
.
├── apps/
│   ├── author/              Svelte authoring application
│   ├── facilitator/         Svelte facilitator application (estate prep, merge, readout)
│   ├── participant/         Svelte participant application (claims, answers, evidence)
│   └── migrator/            Svelte standalone file migration tool (v1 grain → v2 scope)
├── packages/
│   └── platform/            Schemas, assessment/merge logic, scoring, analytics,
│                            migration engine, reports, storage utilities, and shared Svelte UI
├── samples/                 Teaching, recommendations, and EC calculator fixtures
├── docs/
│   ├── guides/              Workshop manual and conceptual guides
│   └── ...                  Scoring guide, authoring guide, and assessment flow
├── tools/                   Offline checks, migration CLI, validator, AI skill package, and schema
└── .github/workflows/       Verification and release workflows
```

Important package areas:

- `packages/platform/src/author/` — immutable workbook edits, linting, gauges,
  test-estate evaluation, and recommendation authoring
- `packages/platform/src/assessment/` — claims, answer placement,
  completeness, provenance, and participant walk order
- `packages/platform/src/merge/` — sequential landing, conflict resolution,
  party reconciliation, snapshots, history, and ledger construction
- `packages/platform/src/migrate/` — payload sniffer, schema detection, and
  pure v1-to-v2 transformation engine
- `packages/platform/src/score-engine/` and `analytics/` — evaluation and
  derived dashboard readings
- `packages/platform/src/report/` — report document and appendix generation
- `packages/platform/src/ui/` — shared components used by all applications

For a detailed task-based file routing table and architectural invariants, see [AGENTS.md](./AGENTS.md).

## Security

Do not report security vulnerabilities in public issues. If you find a security
vulnerability, please the "Report a vulnerability" button provided by Github.

## Contributing

To contribute to this project, please read our [Contributing Guide](./CONTRIBUTING.md).

## License

This work is released under Apache 2.0 and CC-BY-4.0 licenses, consult the
[licenses files](./LICENSES).

---
<sup>1</sup> European Commission documents this work adapts, reused under
CC BY 4.0 as described in [NOTICE](./NOTICE):
- [Cloud Sovereignty Framework v1.2.1, tender annex (October 2025)](https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf)
- [Implementation guidance (June 2026)](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en?filename=Cloud%20Sovereignty%20Framework%20-%20Implementation%20guidance.pdf)
- [Sovereignty assessment calculator (June 2026)](https://commission.europa.eu/document/download/3acb8fe8-8a4a-4339-ae74-f56138d913d1_en?filename=Annex%20-%20Sovereignty%20assessment%20calculator.xlsx)
- [Landing page: Sovereign cloud framework explained](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en)
