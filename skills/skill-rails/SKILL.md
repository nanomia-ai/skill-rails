---
name: skill-rails
description: Design, build, and maintain standalone AI skills from a canonical source package, with prose for judgment and declared tools for exact work, built deterministically into skill folders. Use when creating, changing, splitting, testing, or delivering an AI skill as a source package (`skill-package.json`), including starting a project's first one or bringing an existing skill folder under source, or when a built skill's delivery or evidence is in question.
license: Apache-2.0
---
<!-- generated; do not edit; source: targets/skill-rails/SKILL.source.md; receipt: .skill-rails-build.json -->

# Skill Rails

Skill Rails designs one standalone AI skill as a small canonical source package and builds it into a skill folder when the user asks. A skill is a working tool made of text, with scripts for exact work. The user decides what it is for; the AI that uses it reads and carries it out later, from the skill and its task's inputs alone, without the conversation that shaped it. Judge every choice by what it leads that AI to understand, decide, and do, not by how it reads to you and the user. Prose carries what needs meaning and stays with the AI or user; tools you declare carry what can be decided exactly.

Write for that AI the way this skill is written: the whole first — what it is for, how its parts flow, the direction and why — so its thinking enters each detail knowing where it fits; the route left to its judgment, with specifics only where the result needs exactly that step; and walls where the work can go wrong (*Write prose another AI can act on*).

## The work cycle

```text
start or resume
 ├─ new package, or an existing skill brought under source ──→ references/new-package.md
 └─ existing package ──→ read the project's recorded state
        │
        ▼
SOURCE  design and refine with the user, over as many passes as needed; nothing is built      § Author or change one target
        │  a plan or change is ready to present, or the user asks to build or test
        ▼
REVIEW  read it yourself as the AI that uses it would, hold it to this skill, check for regressions; before a build, the whole target as it will ship      § Review before you present or build
        │  a finding ──→ fix at the owner, then REVIEW again from the entry
        │  nothing left to fix ──→ present the result with how it was reviewed and what that found
        │  nothing left to fix, and a build or test was asked                § Build, test, and deliver when the user asks
        ▼
ROUTE   recorded? ── no ──→ references/build-and-deliver.md: user chooses among routes A–D ──→ record it
        │
        ▼
BUILD   source ──→ the standalone skill folder the route needs      references/build-and-deliver.md
        │  build or check returns ERROR ──→ stop and follow its nextAction
        │  when a test was asked
        ▼
TEST    put it in place on this machine by the route ──→ a fresh AI uses it on the target's saved test tasks      references/test.md
        │  the run falls short ──→ keep what it showed and resolve the cause at its owner; a source fix returns to SOURCE
        ▼
back to SOURCE: a later change is a source change; built and installed copies stay behind until rebuilt and put in place again
```

Join the cycle where the user is. When the user chooses or later asks for the recommended maintenance documents, set them up with `references/maintenance-docs.md`. Before an authoring or maintenance judgment, read §§0–0.1 of `references/skill-evolution-method.md` (the method), choose any further sections from its routing table by the decision at hand, and set how deep to go with its §2; its `.index.json` only locates byte ranges and defines no meaning or task list.

## Work from canonical source

- Change the file that owns the behavior — manifest, target descriptor, entry, module, reference, tool, or record file — never generated output or runtime state; a folder carrying `.skill-rails-build.json` is generated and never hand-edited.
- Declare only the modules, references, tools, `files`, and record files a target actually uses; the build refuses anything undeclared, unknown, outside the package root, or colliding.
- Use exact IDs and paths, and infer no requirement, check, effect, or causal relationship the source does not declare.
- Before you rely on an earlier reading of the source, or on a check or output made from it, or on a reference read earlier, for a later decision or a final report, reread what it rested on, unless those files have not changed since and you can still quote what you rely on.

## Author or change one target

1. Inspect before editing: when the package exists, query it or the target by exact ID with the CLI's `inspect` (*Repository operations*), then the owner you will change and its consumers. If a target actually reads, runs, or writes something it does not declare, add the declaration at its canonical owner.
2. Read the request for what the user wants — the outcome and the constraints they set — rather than its words alone: a way they name to reach the outcome is one option to weigh against it, unless they made it a constraint. With grounds for a better way, propose it; ask when an unclear purpose would change the work; changes of purpose or scope stay the user's decision (method §§1, 5). Then state the user burden to remove, the meaning that must remain with the AI or user, the observable result, and what stays out of scope.
3. Choose the smallest form that delivers it and write it with *Decide what a tool should own*, *Split the work*, and *Write prose another AI can act on*, giving every purpose, rule, declaration, tool, and evidence claim one canonical owner.
4. Before you present the plan or the change, review it with *Review before you present or build*.

## Decide what a tool should own

A tool is a script you write into the source; the build ships it in the skill's `scripts/` folder, and the AI runs it rather than reading it. Give a step to a tool when its result can be decided exactly from inputs the tool can read or be given — files, git state, values the AI already holds — and getting it wrong would change what gets written, which step comes next, or whether the work is accepted. Keep in prose whatever needs meaning: purpose, which case applies, whether something is complete or good enough, whether an action is safe or permitted, trade-offs. When one step needs both, split it there: the AI makes the judgment and passes it to the tool, which does the exact remainder — totaling what the AI categorized, writing the status the AI decided. A tool is consistent, not infallible: it settles only what it checks.

When a step meets that test, or a judged result must land in a file others also edit without losing their changes (the target's core `record` may fit), open `references/tools.md` to weigh whether a tool earns its cost, and again before writing or changing a tool, a `record`, or the step that calls it.

## Split the work

The entry is read on every run; every other file is read only when its condition comes up. Keep the entry the smallest complete always-read contract: the background and intent needed to interpret every branch; the purpose, use trigger, and operating boundary; rules every branch uses, or unconditional pointers to their canonical owners; current inputs; completion evidence; and, for each other file, the exact condition for opening it, decidable from the current task before opening it — a next action, a confirmed state, or a question asked, in the entry's own words. Keep it within about 20,000 characters: after Claude Code compacts a long conversation it re-attaches only about the first 5,000 tokens of each skill it had started and only the last few files read or edited, so what lies past them drops out just when the work has run longest, and a reference read earlier must be reopened rather than recalled.

Move a block into its own file when a run can tell from its current task or stage that it does not need the block yet — a stage's detail before that stage starts, the handling of a rare case — and the reading saved exceeds the navigation and rereading cost. Never put apart things that must be judged together, whatever their length.

A host decides from the frontmatter's `name` and `description` whether to start a skill, some hosts from the name alone, and each host keeps its own setting for who may start it. Before deciding how many skills the work needs, before writing or changing any of these, before adding, moving, or splitting a reference, module, target, or file a host reads at a fixed path, and before writing or changing either side of a hand-off between skills, open `references/package-parts.md`; when the user wants to know or improve how reliably a skill starts, open `references/start-rate.md`.

## Write prose another AI can act on

The text is the skill's interface: what it says decides what the AI does, and its order decides what the AI understands first. Design it as you would a tool — precise, and no longer than its job.

### Show the whole first

Open every file, and every section whose parts make one whole, with what it is for and how its parts fit — purpose, flow or structure, direction and why — before any detail. A reader takes a file in from the top, sometimes from its first screen alone, and keeps the order it sees: given the whole first, its thinking follows each detail into place; given details first, it must read to the end and infer the whole, and each reader infers a different one. A file opened on a condition begins with one line saying what it owns and when it is read, and a long one lists its sections at the top.

Where the parts make one flow — stages that follow, return, or resume in a later session, skills that hand work to one another, the steps of one procedure, parts that depend on each other — that opening is a short map, as this skill's work cycle is: each part with the section or file that holds its rules, every check the work must pass as a part of its own, and each transition, a failed check's included, saying in words where it starts, what triggers it, and where it leads, since a reader takes a drawing one line at a time. The sections then follow the map's order under its names, so the map indexes them instead of summarizing beside them: each transition points to the section that owns its details and exceptions and never directs a move those conditions forbid, and a rule several parts share sits once, before them or where they point to it. A whole that fits in one short list needs no other map. An order spread through paragraphs is rebuilt differently by each reader, and its last step, usually the check, is the first one dropped.

### Let intent carry the judgment

Give the reader the destination, why it matters, and the criteria and boundaries for choosing its own route, and what must not happen, by its nature and why, not as a closed list. Be specific only where the result needs exactly that step — an exact form, a closed set of values or required items, a procedure, or an order, state, external effect, or approval that changes the result — or where the intent would not lead the reader to it, and there use the form most likely to be followed, below. Text past that costs: each listed step reads as a duty, some drop under load, among many instructions only the most surface-level get followed, an unlisted case has nothing to reason from, and the reader stops using the judgment that could have found a better route than the writer foresaw. For instance, "open the door, read the sign, take the left corridor, and if the second door is locked…" fails at the first turn it did not foresee; "follow the signs to the restroom, and if a door is locked or wrong, go back to the signs instead of trying doors" gives the destination, how to choose, and the dead end.

Keep what one judgment needs — its purpose, criterion, boundary, and any example — together where that judgment is made, call each thing by one name throughout, say what a word such as *this* or *as needed* points to, and use no name that only your conversation with the user defined. A reader cannot reliably assemble an intent from scattered mentions, reads two names as two things, fills a vague word with its own guess, and knows nothing that was said while the skill was written.

Apply §5 and §9 of `references/skill-evolution-method.md` before adding a rule, exception, or tool to patch a failure.

### Put a wall where the work can go wrong

A wall is what a wrong turn hits and what lets someone trust the work was understood and done: a tool's check, a saved test's item, or a boundary a reviewer can test. Where a skill's own result can drift from its criteria — a document, a plan, a review — end its work by checking that result against those criteria before presenting it, and by saying what the check found: with a tool where *Decide what a tool should own* gives one, by a reread against the criteria for the rest. The wall belongs where the drift happens.

### Give each block the form its content asks

Prose for reasons and judgment, a table for things compared on the same attributes, a code block for a map, a template, or an exact form; but a numbered list only where the order must hold, since a reader takes numbering as an order to follow, and, for a long procedure whose place the reader must not lose, a checklist it copies into its own work and ticks off. One section holds one stage or one judgment, under a heading that says what it decides or does in the words the text uses elsewhere. Keep one convention for headings, labels, and emphasis across the package, since the reader learns the layout from the first file it opens, and save emphasis for what changes behavior when missed, since emphasis on everything marks nothing. A document the skill writes for a later reader takes its form the same way, given in the skill through the shapes below.

A reader copies what it sees more faithfully than what it is told, so wherever a shape repeats, show it, and mark an example as one, since an unmarked example is read as the whole:

```text
parallel kinds of one thing  → a block per kind, the same fields in each      none gets merged or dropped
a result that needs judgment → one example, with what in it is fixed marked   a small template
a result that must match     → the form itself, its fields and order fixed    a large template, or the tool that prints it
```

## Review before you present or build

A draft drifts toward what was easiest to write, and its author reads it with intentions the next AI will not have. Review is the wall that stops that drift before it leaves your hands, and each result goes to the user with how you reviewed it and what that found.

- When: before you present a plan or a source change to the user as the outcome of their request, and right before a build, over the whole target as it will ship, since changes reviewed one at a time can still pull against each other. A question or a progress note while you work is not such a result. Size the review to what could drift: an edit that changes no meaning needs a reread of it in context; a plan or change that can alter what the AI using the target skill decides or does needs all three checks below: read as the AI that uses it, hold it to this skill, and check for regressions.
- Read as the AI that uses it — the reading test — and do this read yourself: from the target's canonical entry, following its declared reading conditions with only the inputs that AI would have, trace one or two realistic tasks through what the change touches — a saved one from `tests/tasks.md` beside the target's descriptor or the manifest where one fits — noting what the source tells that AI to do, skip, and leave unknown, crediting only what a line actually says, not what you meant; for a plan, trace what the plan would have the source say. This read needs no build or install, and it is not the test of the installed skill. Where the traced behavior departs from the intent, the source is missing a condition, a reason, or an owner.
- Hold it to this skill: check the result against *Decide what a tool should own*, *Split the work*, *Write prose another AI can act on*, and the reference that owns what the change touched, and across them for what no single section owns: two places that pull the same step different ways, or a sentence that stops what another requires. Check against their text, not your memory of it: reread any part you can no longer quote, since a criterion recalled late in a long session is where drift hides.
- Check for regressions: when the result replaces existing text or behavior, compare it with what it replaces. A regression is the loss or narrowing of anything the user's current requirements still need — a purpose, a constraint, or what a rule covered. Keep a removal only when you can show that what it did is no longer needed or is still done elsewhere; restore any other loss at its owner.
- A finding names its place, the misreading or failure it leads to, and why; "it could confuse" without a scene is not a finding, and finding nothing is a valid result.
- Fix at the owner, not where the symptom showed: a missing condition goes to the step that needs it, a fact the reader got wrong may belong to a tool, and removing or clarifying beats adding a rule. After a fix, review again from the entry as above, because a fix can break text it did not touch, and stop when a pass finds nothing left to fix; when the same sentence needs a third fix, decide with method §9.2 what is missing instead of rewording it.
- Another reviewer: only when the user asks, also give the review to another agent, briefed and weighed as method §10 describes; when a wrong change would be costly, or fixes keep failing on the same premise, recommend one in your report instead of starting it unasked.
- Build validation and a tool's development tests are the walls for the exact parts; this review covers how the AI uses them, and neither replaces the test of the installed skill.

## Build, test, and deliver when the user asks

A source package with no built folder is a complete result of authoring, and a request to change what the skill does is a source change, even when a built folder or installed copy exists. Building, and the testing and delivery that depend on it, start only when the user asks, never to finish a change; a build request covers the work requested with it and does not carry over to a later change unless the user made it a standing instruction. Until then every built or installed copy stays behind the source, so say so when a change makes it so, and what a build would prove stays `unproven`. A test uses the delivered skill, so a request to test settles the route first when none is recorded, then builds, carries that route out on this machine, and tests; measuring how often the skill starts is not such a test, since it reads the source and needs no build.

Open `references/build-and-deliver.md` before building or running `check`, whenever the user wants to choose, change, or carry out a delivery route, and before claiming delivery. Open `references/test.md` before testing, before stating what behavior evidence covers, and at an adoption or release decision.

## Repository operations

The installed skill carries one closed authoring CLI. Set `<skill-root>` to the directory containing this `SKILL.md`, keep the working directory at the project root that holds the source package (the folder containing `source/` for a package started with this skill), and run `node "<skill-root>/scripts/skill-rails-cli/src/core/cli.mjs"` with no arguments, `help`, or `--help` to recover the current forms of inspect, overview, build, check, and start-rate. Use overview only to answer a person's question about the whole package, and do not save its output as another source of truth.