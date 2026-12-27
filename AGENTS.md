# Skill Rails project instructions

These instructions apply to every change in this repository. The user's current explicit direction has higher priority.

## Product boundary

Skill Rails is one small standalone skill, `skills/skill-rails/`, that helps an AI create, change, and maintain other skills. Claude Code comes first and Codex second; other hosts come later, when the user decides. The skills it makes should reduce the total work an AI must read, reinterpret, copy, format, and recover while leaving genuine meaning judgments with the AI or user.

- `skills/skill-rails/` is the original and what users install. Edit it directly. The source package, build, manifest, and receipts of version 2 were removed by user decision (E-058) and are recoverable from tag `v2.4.1`; do not bring back a build step or a second copy without user direction.
- Treat `docs/plan/initial-ai-first-skill-system-concept_ko.md` and `docs/plan/implementation-ready-development-plan_ko.md` as frozen user-approved sources. Never edit, move, rename, or replace them.
- Record implementation discoveries and plan deviations in `docs/plan/implementation-evolution-plan_ko.md`; do not rewrite a frozen plan to match later code.
- Never use the archived Skill Rails or Devflow implementation (recoverable from Git tags such as `v0.4.3`; the v0.4.3 capsule and the v1 milestone results stay at their old paths under tag `v2.0.8`) as an architecture baseline, compatibility layer, import, runtime fallback, fixture answer key, or generated source. It may support only a concrete later counterexample or recovery audit.
- Keep one canonical owner for each purpose, observation, judgment, deterministic calculation, renderer, state coordinate, effect, and evidence claim.
- Mechanize only rules that reliably remove repeated prose, calculation, formatting, currentness, or recovery cost. Do not add machinery merely because it is expressible.
- Structural checks prove structure. They do not prove fresh-AI behavior or real host effects. Missing evidence is `unproven`.
- The skill, and every skill it makes, is standalone: it must not depend at runtime on this repository, a sibling skill, or a global Skill Rails installation.
- Stop for user direction if a choice changes the product purpose, allowed cost, authority boundary, publishing/cutover identity, or an irreversible action.

## Maintainer entry

1. Read `docs/maintenance-status_ko.md` to recover the current milestone and exact next action.
2. Read the first document that owns the task:
   - stable product and architecture boundary: `docs/skill-rails_ko.md`
   - implementation scope, evidence, and `unproven` claims: `docs/implementation-verification_ko.md`
   - implementation changes from the frozen plan: `docs/plan/implementation-evolution-plan_ko.md`
   - frozen requirement or decision trace: the two files in `docs/plan/`
3. For judgment depth, start at §§0–0.1 of `docs/skill-evolution-method_ko.md` and read only the sections that can change the current decision.
4. Read the current text or code and whatever relies on it before editing. If `.codegraph/` exists, use CodeGraph before text search to locate or understand code.

Do not preload every document. Open another owner when the task crosses its boundary.

After a handoff, resume, or context compaction/reconstruction, reopen this file from disk and repeat Maintainer entry steps 1–3 before acting. A coordinator continuing through that boundary must pass the refreshed current milestone, one pending decision, evidence boundary, and exact next action to any active worker; inherited conversation context is not a substitute.

## Document lifecycle

`AGENTS.md` is the only maintainer router; do not create another documentation index.

- The two frozen files in `docs/plan/` preserve the user-approved v1 intent and execution plan. Their planning-time names and paths are historical coordinates, not current naming authorities.
- `docs/plan/implementation-evolution-plan_ko.md` is the durable implementation decision and deviation ledger despite its established filename. Add only material discoveries that change a frozen decision, contract, milestone, or reopening condition; keep routine chronology in Git.
- `docs/skill-rails_ko.md` owns the current stable product and architecture boundary. Update it when that boundary changes rather than appending a parallel design document.
- `docs/implementation-verification_ko.md` owns current evidence, failures, and `unproven` scope. Preserve unique evidence, but replace superseded current claims instead of turning it into a daily log.
- `docs/maintenance-status_ko.md` is a replaceable handoff snapshot. Refresh it only at a coherent milestone or handoff.
- `docs/reviews/v<version>_ko.md` records the acceptance judgment for one completed version. It summarizes and links to owners; it does not become a new source of implementation truth. Create a new review for a later version instead of rewriting the old judgment.
- `docs/plan/v<version>-<scope>-plan_ko.md` owns the purpose, bounded scope, non-goals, and acceptance gates of a version that has not yet been accepted or released. Keep its implementation evidence in the verification owner; create the matching review only after final acceptance.
- `docs/skill-evolution-method_ko.md` is the selective reasoning method for planning, implementation, verification, and recovery. It is for maintainers and is not part of the installed skill. It is neither a product plan nor a mandatory end-to-end workflow.

## Change and verification discipline

- Preserve user changes. README files are not implementation authorities and must not be updated unless the user explicitly asks.
- Keep writes inside this repository except for an explicitly authorized standard installation or external behavior test.
- After changing the skill, run `npm test` and `node skills/skill-rails/scripts/check-skill.mjs skills/skill-rails`. Its saved test tasks are in `tests/skill-rails/tasks.md`.
- Keep one active implementation at the paths `docs/skill-rails_ko.md` names; do not create an incubator or a second active implementation. The frozen plan's paths are historical coordinates.
- Keep code-near comments to one non-obvious why, invariant, or risk plus the most stable test/contract pointer. Do not duplicate exact behavior in prose.
- Run checks proportional to the change. Record meaning, delivery, fresh behavior, and effect evidence separately.
- Before an evaluation gate has changed a product decision, a second revision or additional evaluator-only protocol, schema, harness, matrix, agent path, or verification workflow serving that same decision is a proliferation signal, regardless of its filename or label. Stop that expansion, record the drift in `docs/plan/implementation-evolution-plan_ko.md`, and obtain user direction before continuing; leaving the claim `unproven` is preferable to building a validator for the validator.
- Do not commit, publish, push, install globally, or deploy unless the user has explicitly authorized that action. Published identity and `latest` cutover always require a separate decision.
- Before removing or overwriting material, resolve exact paths, verify recovery evidence, and respect the approval boundary recorded in the frozen plan and Evolution document.
