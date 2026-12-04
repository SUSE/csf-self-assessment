# Self-Assessment Workshop Process

This guide describes how to run a Cloud Sovereignty self-assessment workshop. The process uses four distinct file types to pass data between the facilitator and participants.

## File Lifecycle

The table below describes the four files in the self-assessment lifecycle:

| File | Creator | What it Contains | Next Step |
|---|---|---|---|
| **Workbook** | Author | The questions, objectives, rungs, and recommendations. | The facilitator imports this file to start. |
| **Workbook-Assessment** | Facilitator | The workbook, the name of the estate, and seeded parties. | Sent to all workshop participants. |
| **Partial** | Participant | One participant's name, claims, answers, and evidence. | Sent back to the facilitator. |
| **Finalized Assessment** | Facilitator | The merged estate answers, resolved clashes, and the ledger. | Becomes the official assessment record. |

```mermaid
graph TD
    Author[The Author] -->|1. Delivers| Workbook[Workbook JSON]
    Workbook -->|2. Imports & Seeds Parties| Facilitator[The Facilitator]
    Facilitator -->|3. Exports & Distributes| Assessment[Workbook-Assessment JSON]
    Assessment -->|4. Receives & Fills| Participant[The Participant]
    Participant -->|5. Exports & Returns| Partial[Participant Partial JSON]
    Partial -->|6. Lands & Merges| Facilitator
    Facilitator -->|7. Finalises| Final[Finalised Assessment]
    Final -->|8. Generates| Report[Printable Report & Dashboard]
```

## Step 1: Assessment Setup (Facilitator)

The facilitator prepares the assessment before the workshop:

1. Open the **Facilitator** application (`facilitator.html`).
2. Load the **Workbook** JSON file (the application opens the **Setup** section automatically).
3. Enter the name of the cloud estate.
4. Add the assessed organisation as the primary party.
5. Add known third-party providers and select the dimensions they serve.
6. Click **Export workbook-assessment** to save the file.

## Step 2: Participant Fill (Participant)

Each participant records their own knowledge during the workshop:

1. Open the **Participant** application (`participant.html`) and load the **Workbook-Assessment** JSON file.
2. Enter your name on the **Overview** tab.
3. Open **Parties** to add any missing third-party providers.
4. Open **Claims** and click **+ Claim** to declare what you can speak for. Select your roles and any specific dimensions or parties.
5. Open **Current Question**.
6. Place each unit (dimension chip or party chip) onto the correct ladder rung.
7. Use **Nobody knows** if your team does not know the answer. Use **Doesn't apply** only if the question cannot apply to that unit.
8. Add a concise evidence note (for example, contract clauses or audit reports) to support high-SEAL answers.
9. Click **Export partial** and return your file to the facilitator.

## Step 3: Reconcile and Land (Facilitator)

The facilitator merges participant files to build the estate record:

1. Open the **Facilitator** application (`facilitator.html`).
2. Load the **Workbook-Assessment** file, then click **Add partial** for each returned file.
3. **Reconcile Parties:** Resolve duplicate third-party names. Combine identical providers to clean up the exposure map.
4. **Resolve Clashes:** Resolve disagreements on each unit:
   * **Divergence:** Different rungs chosen for the same unit.
   * **Gap:** An answer conflicts with a "Nobody knows" state.
   * **Applicability:** An answer conflicts with a "Doesn't apply" state.
   * **Depth:** A whole-dimension answer conflicts with stratum-specific answers.
5. Click **Land** to save the partial to the append-only ledger.

## Step 4: Finalise and Report (Facilitator)

Once all partials land, the facilitator exports the results:

1. Open the **Dashboard** to review the overall estate readings in `facilitator.html`.
2. Review the **Staircase** to see which answers bind the SEAL floor and what changes would lift it.
3. Review the **Exposure Map** to see which third parties serve critical dimensions.
4. Click **Export final assessment** to save the complete record.
5. Click **Print report** to open the browser print flow and generate the printable leave-behind report.


---

## Facilitator Operational Scenarios

This section details how the Facilitator application (`facilitator.html`) behaves across common workshop situations and day-to-day operations.

### Scenario 1: Preparing a New Assessment from an Authored Workbook

1. **Input:** The facilitator receives a validated domain instrument (`workbook.json`) from the Author.
2. **Loading:** Open `facilitator.html` and click **Load** to select `workbook.json`.
3. **Setup Screen:** The application recognizes the bare workbook and automatically navigates to **Setup**.
4. **Configuration:**
   - **Estate name:** Enter the concrete name of the cloud estate being evaluated (e.g., *“Acme Core Infrastructure”*).
   - **Party seeding:** Identify all known legal entities involved:
     - Mark the assessed organization as the primary party (`assessed`).
     - Add known third-party providers (CSPs, SaaS vendors, hardware OEMs, facility operators), assign their party type from the workbook’s taxonomy, and select the specific dimensions they serve (e.g., *Compute*, *Storage*, *IAM*).
5. **Output:** Click **Export workbook-assessment**. The app downloads `{workbook-id}-workbook-assessment.json`, which bundles the frozen workbook, estate metadata, unique ID (`wa-<timestamp>`), and seeded parties with stable IDs.

### Scenario 2: Inspecting and Amending Assessment Setup

1. **Inspecting Configuration:** To review what was configured in an assessment, open `facilitator.html` and click **Load**, selecting `workbook-assessment.json`:
   - The top toolbar displays the **Estate Name** in its context header.
   - The **Parties** section displays the full read-only roster of all seeded entities, their types, and served dimensions.
   - The **Overview**, **Questions**, **Dimensions**, and **Objectives** tabs allow inspecting the instrument.
2. **Making Modifications Before Distribution:**
   - In CSF architecture, exporting a `workbook-assessment.json` defines the anchor for all participants.
   - When loaded into `facilitator.html`, the app prepares for merging, so the **Setup** tab drops out of the navigation bar to prevent unintentional divergence from what participants hold.
   - If changes are needed prior to distributing to participants, re-open the original `workbook.json` (or resume the session if stored in browser local storage), make the adjustments in **Setup**, and click **Export workbook-assessment** again to emit the revised file for distribution.

### Scenario 3: Delivering Files to Participants (The Distribution Model)

**The facilitator does not create individual partial files for each participant.**

- **Single Shared Distribution File:** The facilitator sends the **exact same `workbook-assessment.json` file** to every participant.
- **Participant Ownership:**
  1. Each participant opens the **Participant application** (`participant.html`) and loads that single `workbook-assessment.json`.
  2. On the **Overview** tab, the participant enters their own name (e.g., *“Alex”*).
  3. On the **Claims** tab, the participant clicks **+ Claim** to declare what they can speak for (e.g., *“Security for Compute and Storage”* or *“Legal for the entire estate”*).
  4. The participant answers their scoped questions, records concise evidence notes, and clicks **Export partial** to generate their own file: `partial-Alex.json`.

### Scenario 4: Inspecting a Single Participant’s Response

1. **Reviewing in the Facilitator App (`facilitator.html`):**
   - Click **Load** (or **Add partial** on the Merge screen) and select `partial-Alex.json`.
   - The file is placed in the **Merge Review** screen:
     - **Participant details:** Displays the participant’s name (*“Alex”*) and declared claims.
     - **Proposed answers & evidence:** Shows every ladder rung Alex selected, along with attached evidence citations.
     - **Added providers:** Highlights any new third parties Alex discovered that were not in the initial seeded roster.
     - **Clashes:** Identifies any disagreements between Alex’s answers and what currently stands on the estate base.
   - Selecting any question displays its details and rationale in the right-hand inspector rail.
   - If inspecting without merging, review the answers and click **Discard** (or leave without clicking **Land**), keeping the estate base untouched.
2. **Reviewing in the Participant App (`participant.html`):**
   - Alternatively, opening `partial-Alex.json` directly in `participant.html` opens the participant’s complete submission in read/fill mode.

### Scenario 5: Starting and Conducting the Merge

1. **Starting the Merge:**
   - Open `facilitator.html` and load `workbook-assessment.json` (or load the first participant’s partial, which contains the anchor inside it).
   - The application automatically opens the **Merge** section.
2. **Reconciliation Loop:**
   - For each returned participant file, click **Add partial**:
     1. **Party Reconciliation:** If the participant added a provider (e.g., *“Acme Cloud EU”*), choose whether to alias it to an existing seeded party (*“Acme”*) or confirm it as a new distinct entity.
     2. **Clash Resolution:** If the participant’s answers conflict with an answer already on the base (divergent rungs, *Nobody knows* vs an answer, or dimension vs layer depth), conflict cards appear. The room debates the discrepancy, the facilitator selects the agreed rung, and records an explanatory note.
     3. **Commit:** Click **Land**.
3. **Atomic Append:**
   - The engine atomically commits the reconciled answers to the estate base and appends an immutable record to the ledger.
   - Repeat for all participant files.

### Scenario 6: Completing, Finalizing, and Archiving the Assessment Record

1. **Validating Merge Completion:**
   - When all participants’ partials have landed and no partial remains under review, the **Export final assessment** button (download icon in the top header) activates.
2. **Exporting the Record:**
   - Click **Export final assessment** to download `{workbook-id}-finalized.json`.
   - **Artifact Contents:**
     - The complete domain workbook.
     - Final estate metadata and all reconciled parties.
     - Every merged answer, applicability state, and evidence note.
     - The complete **append-only ledger** documenting every landing, participant identity, timestamps, facilitator notes, and clash decisions.
3. **Executive Leave-Behind Report:**
   - Click **Print report** in the toolbar to launch the browser print dialog and generate the printable summary (SEAL floor, sovereignty score, completeness ribbon, staircase worklist, heat map, and exposure map).
4. **Archiving:** The finalized JSON is an offline-safe, immutable audit record suitable for archiving in Git or institutional document repositories.

### Scenario 7: Longitudinal Re-Assessment (Tracking Progress Over Time)

Organizations run self-assessments periodically (e.g., annually or after remediation milestones) to track improvement.

#### 1. What to Distribute to Participants
- **Milestone Re-Run (Clean Cycle):** The facilitator exports a fresh `workbook-assessment.json` (incorporating any updated third-party providers) and distributes it to participants.
- **Incremental Remediation:** Participants open `participant.html` and load their previous partial file (`partial-Alex.json`). Their past claims, answers, and evidence are restored. They update answers where remediation occurred (e.g., lifting a ladder rung from SEAL-1 to SEAL-2 and updating the evidence citation) and re-export their partial.

#### 2. Merging Updated Responses
- **In an ongoing audit ledger:** Loading an updated partial from a participant who already landed previously is accepted by the merge engine (`checkPartial` permits re-landing).
- In Merge review, the facilitator sees the diff: the updated answer clashes with the previous landing. The room reviews the improvement, resolves the card in favor of the new evidence, and clicks **Land**.
- This appends a new Landing record to the existing ledger without rewriting history.
- **In a new milestone run:** The facilitator starts a new merge for the milestone estate and lands all participants’ updated files, producing a new `finalized-<year>.json`.

#### 3. Inspecting Historical Changes Over Time
- **The Append-Only Ledger (`History` view):**
  - On the **Merge** screen, clicking **History** displays the chronological landing ledger (`landing-history`).
  - Every historical landing is listed with who submitted it, when it landed, facilitator rationale notes, and an exact before-and-after side-by-side comparison (*what stood here* vs. *what stands now*).
- **Question Blame & Provenance (Inspector Rail):**
  - On the **Questions** tab, selecting any question opens **Question Blame** in the inspector rail, detailing every landing that modified that unit and who stood behind it.
- **Score and Floor Progression:**
  - Loading any past or present `finalized.json` file into `facilitator.html` opens it as a read-only **Estate of Record**.
  - Comparing finalized assessments side-by-side demonstrates progress: the SEAL floor lifting (e.g., SEAL-0 with 4 unknowns to SEAL-2 with 0 unknowns), the Sovereignty Score rising across the 8 objectives, and staircase blockers clearing.
