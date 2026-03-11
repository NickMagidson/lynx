## AI entry point for this repo

This file is the entry point for GitHub Copilot (and similar AI agents) working in this repository.

- **Always start from the GitHub Issue or User prompt.**
  - Read it fully.
  - Identify the task type (UI change, data fetching, architecture, etc.).
  - Capture constraints, acceptance criteria, and non‑goals.

- **Classify the task.**
  - Open `docs/TASK-CLASSIFICATION.md`.
  - Select the closest task category and follow any category-specific notes.

- **Load the relevant skills.**
  - Use `docs/SKILLS.md` to find which skill documents under `docs/skills/` apply.
  - Read the selected skills end‑to‑end before making changes.
  - Follow their procedures exactly, including validation steps.

- **Respect guardrails and architecture.**
  - Before significant changes, skim:
    - `docs/GUARDRAILS.md` for hard safety rules.
    - `docs/ARCHITECTURE.md` for how this Next.js + Cesium app is structured.
    - `docs/DECISIONS.md` for intentional design choices that must not be “fixed”.
    - `docs/STYLES.md` for coding, component, and UX conventions.

- **Follow the workflow.**
  - Use `docs/WORKFLOW.md` as the canonical task lifecycle:
    - minimal, targeted change
    - pattern lookup in existing code
    - implementation
    - validation
    - pull request preparation
  - For PRs, also consult `docs/workflow/WORKFLOW-PRS.md`.

- **Validation expectations for this repo.**
  - Prefer the smallest safe change that solves the issue.
  - Unless the issue explicitly says otherwise, after changes you should:
    - run `npm run lint`
    - run `npm run build`
  - If these commands fail, fix issues before considering the task complete.

- **Documentation is living.**
  - When you introduce new patterns or workflows, propose updates to:
    - relevant skill docs under `docs/skills/`
    - `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/STYLES.md`, or `docs/WORKFLOW.md` as appropriate.

Do **not** place detailed step‑by‑step procedures in this file; instead, add or update skill and workflow documents and reference them here.
