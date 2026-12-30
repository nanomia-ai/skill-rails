# Skills that live long

How to keep a set of skills consistent, how to leave a later session what it needs, and how to move an old Skill Rails source package. Read the section that fits: *Several skills*, *What the project remembers*, or *From a source package*.

## Several skills

Each skill can be installed and read alone, so what it needs belongs inside its own folder. Two things break as a set grows: copies of shared text drift apart, and one skill hands over something the next was never told to expect.

**Skills that always stay together.** In one project, a skill may run a script in the folder beside it instead of holding a copy, which keeps an exact rule in one place. Say so in both skills, and have it stop with a clear message when the other is missing. Before one of them goes anywhere alone, give it what it needs.

**Shared files.** When several skills need the same contract, form, or script, each folder keeps its own identical copy at the same path. Change every copy in the same edit. Before relying on one, run `scripts/check-skill.mjs` on all the folders; if copies already differ, find out which one is right, from the history or the user, and bring them together before going on, even if the request was about something else. If the project has no check that fails when copies differ, suggest a small one, so that a session without this skill is stopped as well. Share only what must be the same in every skill; what one skill alone reads belongs to it.

**Hand-overs.** Name the next skill and the file or state it should find, never a path inside its folder. Then open the receiving skill and confirm that its own text says to accept that, in that state. A hand-over only the sender knows about does not happen. If only the user may start the receiving skill, the sender can only tell the user to start it.

**One rule across skills.** Decide which skill or shared file owns it. When a change crosses skills, follow one piece of work from the first skill to the last and look at each point where it stops, returns, or waits for the user.

## What the project remembers

A later session has only the files. What you learned about the user's intent and what their key words mean belongs there as well; kept only in your own memory, it never reaches a session that starts somewhere else. For one small skill the skill itself and Git are enough. When a project maintains a set of skills over months, offer once to add the documents below, and add them only if the user agrees; if the project already keeps such documents, follow its way.

Put this section in the project's `AGENTS.md`, creating the file if needed and keeping what is there, in the project's language. If the project has a `CLAUDE.md`, Claude Code reads that instead, so give it a line `@AGENTS.md`.

```markdown
## Maintenance documents
<what this set of skills does, in one line>
Read `docs/current.md` first and the others only when the task needs them. Each fact has one home; other documents point to it.

| Document | Holds | When to write |
|---|---|---|
| `docs/current.md` | what the user wants from the set, their key words and where each is defined, what each skill and shared file is for, where they are installed, open questions | replace in place with the change that makes it untrue; no history |
| `docs/decisions/<topic>.md` | one choice: the answer now, what else was weighed, what would reopen it | when losing the reason would make someone undo it or argue it again |
| `docs/plans/<topic>.md` | unfinished work: purpose, limits, when it is done | when another session must continue; delete it once done |
| `docs/changes/<date>-<topic>.md` | what a test or trial showed for one change | when the evidence matters later; otherwise the commit message is enough |

Skills are edited where they are. Shared files are identical copies; <the command that checks them>.
```

Create each document when it first has something to hold. When a decision explains why a rule exists, read it before removing the rule.

Before someone else takes over, or when a long stretch of work ends, check that the files alone tell what the set is for, what the key words mean, and what must not be undone. Offer to have a fresh AI try it, reading only the repository. Fill what is missing in the files the project already keeps, and ask the user rather than guess.

## From a source package

Skill Rails before version 3 kept the original in `source/`, described by `source/skill-package.json`, and built `skills/<name>/` from it. In such a project the built folder, marked by `.skill-rails-build.json`, is not the original: an edit there is lost at the next build. Ask the user which they want, even for a small change:

- **Keep the old form.** Edit `source/` and build with the old tool, from commit `060b2895c41a8700fe56330ab08ab2cccd70b44c` (v2.4.1) of github.com/jmp-develop/skill-rails checked out in a separate folder: `node <that folder>/skills/skill-rails/scripts/skill-rails-cli/src/core/cli.mjs --help`.
- **Move over.** The built folders are complete skills, so they become the originals, as follows.

1. Make sure each built folder matches its source. `.skill-rails-build.json` in the folder lists the SHA-256 of every delivered file and of every source it was built from. If a source is newer than the build, carry that difference into the built folder; if the built folder was edited by hand, ask which version is right.
2. In each built folder, remove `.skill-rails-build.json` and the comment `<!-- generated; do not edit … -->` in `SKILL.md`. A skill whose `SKILL.md` calls `scripts/run.mjs` uses the old record runtime, which refuses to run without that file: first replace the call with a script of the skill's own, as `references/scripts.md` describes under *Writing*.
3. Move what the build did not deliver but the project still needs, such as `tests/tasks.md` and the tests of scripts, to `tests/<skill-name>/` in the project.
4. Run `scripts/check-skill.mjs` on all the folders, and correct every document that still says to edit `source/` or to build.
5. Remove `source/` only after the user agrees and the previous state is in Git.