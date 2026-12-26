# Package parts

This file owns how a package is composed: which responsibilities become separate skills and what starts each — its `name`, `description`, and each host's setting for who may start it — what references, modules, and files a host reads at a fixed path are for and how they are declared, and the hand-offs between skills. Read it before deciding any of these and before adding, moving, or splitting one of these parts. Tools and `record` are in `references/tools.md`; measuring and tuning how often a skill starts is in `references/start-rate.md`.

Each part has one job: a target is one skill with its own entry; a reference is detail only that target reads, when its condition comes up; a module is detail several targets share; a `files` entry is something a program or a person reads at a fixed path; a tool is something the AI runs, with the templates and data it uses. Choose the part by who reads it and when.

## Skills and stages

Make separate skills for responsibilities that start independently — their own trigger, their own session, or a check that must be made apart from the work it checks, such as a review by a session that did not write it. Keep stages in one skill when they always run together in one sitting and none needs its own entry point or such a separate check, loading each stage's detail when that stage starts.

## What starts each skill

A host chooses which skill a request should start from what it shows of each skill it holds — on some hosts the name and description, on others the name alone — and the choice varies from run to run. So the frontmatter carries what decides that choice and the body carries the workflow, and each skill's name and description are decided with its boundary, since they must tell it apart from the skills beside it.

- What hosts show: Claude Code shows each skill's `name` and `description`, dropping the descriptions of the least used when a user holds many skills; Codex CLI from version 0.176 shows only names and paths unless the user turns its `omit_skill_descriptions` feature off. Hosts change this, so when a decision turns on it, confirm it against the host's current documentation.
- Name: say what the skill does, in words its users would use — `write-release-notes` rather than `release` — since on some hosts it is all the model sees. It equals the target's ID, which the build requires. Renaming an existing skill changes what its users and other skills call it, so that is the user's decision.
- Description: say what the skill does and which requests should start it, in users' words, with enough to tell it apart from neighboring skills, and keep the workflow out of it. It stays within the 1,024 characters hosts accept; the build refuses a longer one or a value that is not text.
- Who may start it: a skill normally starts whenever a request matches what the host shows of it; one whose run causes an effect the user should choose to cause, such as deploying, sending, deleting, or spending, starts only when the user names it. Each host keeps this setting in its own place — Claude Code in the entry's frontmatter (`disable-model-invocation: true`), Codex in `agents/openai.yaml` (`policy.allow_implicit_invocation: false`), delivered through the descriptor's `files` (*Files a host or person reads*, below) — so set it for every host the skill is delivered to, and confirm the field against the host's current documentation first, since a host ignores a misspelled setting without an error.

## References and modules

Content only this target reads and owns is a target-owned reference, listed in the descriptor's `references` and delivered as `references/<file name>`. Content other targets read, or owned outside this target, is a package module imported by ID; when a second target needs a reference, promote it to a module and repoint its readers. The build copies a module into each skill that imports it, since every installed skill must work alone, and each copy read in one conversation is paid for again, so keep the modules every consumer always reads complete but small, and move parts only some consumers need into a module they open when a step needs it.

## Files a host or person reads

Some files are read not by the AI but by another program or a person, at a path that reader fixes, such as Codex's `agents/openai.yaml` and the icons it points to, or a license beside `SKILL.md`. Declare such a file or folder in the descriptor's `files` under the path it must have in the skill folder, with its source path relative to the descriptor; the build copies it byte for byte, as it keeps the entry's frontmatter as written.

## Declaring

A manifest path is relative to the manifest, whose directory is the root every source path must stay inside; a target descriptor's paths are relative to that descriptor; a record's declared inputs and output are relative to the project. The closed schemas in `<skill-root>/scripts/skill-rails-cli/contracts/` define every field, and a build error names what to fix.

## Hand-offs between skills

A hand-off to another skill names that skill and the artifact it should find, never a path into its folder. When one target hands an artifact, decision, recovery, cleanup, or next step to another target's actor, read each one's entry and confirm that the receiver's obligation is stated in what the receiver reads — its entry, its references, or an imported module that itself states it; a hand-off those texts do not state is absent, however obvious it seems.
