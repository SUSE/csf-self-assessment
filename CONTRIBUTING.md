# Contributing to Cloud Sovereignty Self-Assessment

Thank you for your interest in this project. We welcome your contributions.

## Technical Style Guidelines

This repository follows strict writing guidelines. You must follow these guidelines for all code, documentation, and commit messages:

1. **British English Spelling:** You must use the British English variant in all files (for example, use "organisation", "programme", and "behaviour").
2. **Simplified Technical English (ASD-STE100):** You must use Simplified Technical English for all user-facing text, error messages, and documentation. Use active voice, simple tenses, and short sentences. Semicolons are not permitted.

## How to Report Issues

If you find a bug, have a feature request, or want to suggest an improvement, please open an issue on GitHub. Please select and use the correct issue template when you create a new issue.

### Reporting Bugs
Use the **Bug Report** template. Please include:
- A clear description of the problem.
- Steps to reproduce the issue.
- The expected behaviour and the actual behaviour.
- Attach screenshots if they can provide a better understanding of the issue.
- Details about your environment (Node.js version, operating system, and browser).

### Suggesting Features and Improvements
Use the **Feature Request or Improvement** template. Please include:
- A clear explanation of the problem you want to solve.
- A detailed description of your proposed solution or change.
- Any alternative ideas or workarounds you have considered.
- Attach screenshots or mockups if they help explain your idea.

## Development Setup

### Prerequisites

You need these tools on your local machine:
- Node.js (version 22 or later)
- pnpm (version 12 or later)
- Python 3 (version 3.8 or later)
- pipx (to run the licence compliance tool)

### Setup Steps

1. Clone the repository:
   ```sh
   git clone https://github.com/SUSE/csf-self-assessment.git
   cd csf-self-assessment-tools
   ```
2. Install dependencies (we pin pnpm to version 12.23.0):
   ```sh
   pnpm install --frozen-lockfile
   ```
3. Run the development servers:
   ```sh
   pnpm dev
   ```

## Quality Checks

Before you submit a pull request, make sure all checks pass:

```sh
pnpm lint            # Runs ESLint across the workspace
pnpm typecheck       # Runs Svelte and TypeScript checks
pnpm test            # Runs unit tests
pnpm schema:check    # Verifies tools/csf-workbook.schema.json matches platform schema
pnpm verify          # Runs all quality checks and builds the project
pnpm verify:license  # Checks REUSE licence compliance
```

If you modify `packages/platform/src/schema/workbook.ts`, you must regenerate the exported JSON schema:

```sh
pnpm schema:export
```

To validate any sample or custom workbook JSON file against all platform schema rules and relational invariants:

```sh
pnpm validate:workbook path/to/workbook.json
```

### AI Authoring Skill and Validator Parity

This repository maintains the canonical `csf-authoring` skill package under `tools/skill/` so that AI agent authoring tools stay synchronised with application changes.

The standalone validator script in `tools/skill/scripts/validate-workbook.mjs` is the zero-dependency twin of `tools/validate-workbook.mjs`. When you modify `packages/platform/src/schema/workbook.ts` or `workbook-rules.ts`:
- Re-export the JSON schema with `pnpm schema:export`.
- Update `tools/skill/scripts/validate-workbook.mjs` if you add or modify relational rules or structural requirements.
- Run `pnpm test` to execute the automated parity test suite. The test suite verifies:
  1. Differential testing across all sample fixtures.
  2. Platform rule matrix coverage across all 22 active rules.
  3. Adversarial rule mutations verifying identical failure detection.
  4. Structural schema deformity tests.
  5. CLI process and exit-code parity.

## Commit Message Guidelines

This repository requires Conventional Commits. Your commit messages must follow the [Conventional Commits specification](https://www.conventionalcommits.org/).

Use the following format for your commit messages:

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

Approved types:
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools and libraries

## Submitting Pull Requests

1. Create a branch from `main` for your changes.
2. Make your changes and write clear commit messages using the Conventional Commits specification.
3. We do not allow merge commits. We require a linear git history. Rebase your branch on `main` before you push your changes.
4. Run `pnpm verify` and `pnpm verify:license` to make sure all checks pass.
5. Push your branch and open a pull request.

## Release Process

We publish releases automatically with GitHub Actions. The release workflow builds the standalone single-file HTML applications and attaches them to a new GitHub release.

### Tag Naming Convention

Release tags must follow semantic versioning and start with `v` (for example, `v1.0.0` or `v2.1.0`).

### How to Create a Release

1. Make sure all quality checks pass on the `main` branch:
   ```sh
   pnpm verify
   pnpm verify:license
   ```
2. Create an annotated git tag for the version on `main`:
   ```sh
   git tag -a v1.0.0 -m "Release v1.0.0"
   ```
3. Push the tag to GitHub:
   ```sh
   git push origin v1.0.0
   ```

### Automated Release Workflow

When you push a version tag, the Release workflow runs automatically. It executes these steps:
1. Validates the code quality and licences.
2. Builds the four offline applications with `pnpm build`:
   - `apps/author/dist/author.html`
   - `apps/facilitator/dist/facilitator.html`
   - `apps/participant/dist/participant.html`
   - `apps/migrator/dist/migrator.html`
3. Checks that all built files contain zero external network requests with `pnpm check:offline`.
4. Creates a new GitHub release with generated release notes from merged PRs and commit messages.
5. Attaches the four standalone HTML applications and the canonical JSON schema (`tools/csf-workbook.schema.json`) to the release.

### Manual Execution (workflow_dispatch)

You can run the release workflow manually for an existing tag:

- **Using GitHub Web UI:** Go to **Actions** > **Release** > **Run workflow**. Enter the tag name (for example, `v1.0.0`) in the input field.
- **Using GitHub CLI:**
  ```sh
  gh workflow run release.yml -f tag=v1.0.0
  ```

If the release already exists for the existing tag, it attaches or updates the release assets, otherwise it creates a release as the automated workflow described above.
