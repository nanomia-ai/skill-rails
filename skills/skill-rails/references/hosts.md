# Names, starting, and placing

What makes a host start a skill, and where the folder goes in Claude Code and Codex. Read it before writing or changing a name, a description, or who may start a skill, and when placing or sharing one. Hosts change: when a decision rests on a detail here, confirm it in the host's current documentation (code.claude.com/docs/en/skills, learn.chatgpt.com/docs/build-skills).

A host picks a skill from its name and description before anyone reads the body. So everything that decides *when* goes in the frontmatter, and everything about *how* goes in the body.

## Name

Say what the skill does in the words its users would use: `write-release-notes`, not `release`. Use lowercase letters, digits, and hyphens, at most 64 characters, and give the folder the same name. From version 0.176, Codex CLI shows the model only names unless the user sets `omit_skill_descriptions = false` under `[features]`, so there the name does all the work. Renaming a skill breaks what users type and what other skills call, so it is the user's decision.

## Description

Say what the skill does and which requests should start it, the main use first, within 1,024 characters. AIs start skills too rarely more often than too often. So name the situations, including those where the user will not mention a skill or use its vocabulary, and add a limit only where a neighboring request would wrongly start it. Leave the workflow out: an AI that thinks it already knows the steps may not open the skill. Quote the value or use a block scalar if it contains a colon followed by a space. One broken line anywhere in the frontmatter loads the skill with no description at all; on Claude Code, `claude plugin validate <folder of skills>` finds such lines.

## Who may start it

By default the AI starts a skill when a request fits. When starting it causes something the user should choose each time, such as deploying, sending, or deleting, let only the user start it:

| Host | Setting |
|---|---|
| Claude Code | `disable-model-invocation: true` in the frontmatter |
| Codex | `policy:` with `allow_implicit_invocation: false` under it, in `agents/openai.yaml` |

Set it for every host the skill is used on, and keep an existing setting unless the user wants it changed. A misspelled field is ignored without an error.

Claude Code has further fields, such as `allowed-tools`, `context: fork`, and `paths`. claude.ai uploads refuse every field but `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools`, and Codex does not act on the Claude Code ones, so a skill meant for both must still work without them.

## Where it goes

| Use | Claude Code | Codex |
|---|---|---|
| one person, every project | `~/.claude/skills/<name>/` | `~/.agents/skills/<name>/` |
| everyone in one repository | `.claude/skills/<name>/`, committed | `.agents/skills/<name>/`, committed |

Both follow a linked folder, so one folder can serve both hosts; a real copy is the fallback where links do not work, and then the copies must be kept the same.

Cowork and cloud sessions do not read `~/.claude/skills/`. A skill meant for them goes into the user's claude.ai account, uploaded as a ZIP of the folder without its `evals/`, or into the repository.

To share a skill beyond that, keep it in a repository as `skills/<name>/`. From there an installer such as `npx skills add <owner>/<repository>` reads it, and a plugin manifest can be added beside it. Look up the current rules of the chosen way before writing its files, add only what that way requires, and compare the installed copy with the original file by file, since some installers skip or rewrite files. Everything in the folder reaches every user, so keep tests, notes, and history outside it.
