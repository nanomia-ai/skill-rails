---
name: skill-rails
description: Create, change, and maintain AI agent skills (SKILL.md folders) for Claude Code and Codex. Decides what becomes a script and what stays prose, what every run reads and what waits in a reference, and how to change a skill without losing rules or piling up patches. Use whenever a skill is created, made from a conversation or notes, edited, fixed after a bad run, split, merged, shortened, reviewed, tested, or made to start more reliably, including several skills that share files or hand work to one another.
license: Apache-2.0
---

# Skill Rails

A skill is a working tool made of text, with scripts for the exact parts. The user decides what it is for. The AI that uses it comes later: it sees the skill and one task, and nothing of the conversation that shaped them. Judge every choice by what it leads that AI to understand, decide, and do, not by how it reads to you, who already know what was meant.

A good skill does its job on the fiftieth run and is still clear after the tenth change. The first comes from giving each part of the work to what does it best and from text the next AI can reason from. The second comes from changing what caused a problem instead of adding a rule beside it. Both fail quietly, because an AI writing a skill fills gaps with guesses, answers each incident with one more rule, and believes the draft says what it meant. The check before you present is there to catch that. Avoid overreach: your plan, judgment, review, and tests, as much as the text, stay in proportion to the problem. Dropping something needed in the name of restraint is the same mistake.

The skill folder is the original. Edit it directly; there is no build and no second copy to keep in step.

## The work

```text
UNDERSTAND  what should be different for the user                        § Understand
   ├─ a new skill ───────→ COMPOSE, then WRITE                          § Compose, § Write
   └─ an existing skill ─→ CHANGE                                       § Change
   ▼
CHECK       read it as the AI that will use it                          § Check
   ├─ a finding ─→ fix it where it began, then CHECK again
   ▼
PRESENT     what it now does, what you checked, what is still unknown   § Present
   ├─ the user wants to see it work ─→ references/test.md
   └─ feedback or a failed run ─→ CHANGE
```

Join where the user is, and open these only when their moment comes:

| When | Open |
|---|---|
| before writing or changing a script | `references/scripts.md` |
| before writing or changing a name, a description, or who may start the skill, and when placing or sharing it | `references/hosts.md` |
| the work involves more than one skill or a project that maintains them over time, or it holds a `.skill-rails-build.json` or `skill-package.json` from an older Skill Rails | `references/long-term.md` |
| the user wants the skill tried, compared, or its tests kept | `references/test.md` |
| the user wants to know or improve how reliably the skill starts | `references/start-rate.md` |

## Understand

Start from what is already there. When the user wants a conversation or notes turned into a skill, take the steps, the inputs and results, and above all the corrections they made, since those show where an AI goes wrong on its own. If nothing shows what a good result looks like, ask for one real example.

Read the request for the outcome and the limits the user set. A method they name is one way to get there unless they made it a limit; if you have grounds for a better one, say so. Ask only what you cannot find out and what would change the skill, in one round, with the answer you would choose. Decide the rest yourself and tell them what you decided. The purpose and scope stay theirs.

Then settle what the skill has to add. A capable AI already knows how to work; what it lacks is this user's rules, forms, facts, and the traps they have met. Write those. Where the user wants the work to go a certain way, say so in a few words even if an AI usually goes that way unasked, since the next run or another model may not; leave out how to do what it already knows. Look up outside facts, such as how an API behaves, instead of recalling them. Some needs belong elsewhere: a fact every session needs goes in the project's `CLAUDE.md` or `AGENTS.md`, and an action that must happen every time without exception goes in a hook, because a skill is read and judged, not enforced.

A skill does what its description says and nothing the user would be surprised by. Keep secrets out of it, and have it ask before an effect the user has not chosen, such as sending, paying, publishing, or deleting.

## Compose

**Script or prose.** Give a step to a script when its result follows exactly from its inputs and a slip would change what gets written or done next: totals, dates, IDs, fixed file forms, checking many files against fixed rules. Decide this while designing, not after runs have shown the slips. Keep in prose what needs meaning: which case applies, whether something is good enough, whether an action is safe. When one step needs both, split it: the AI judges and passes its judgment in, and the script does the exact rest. A script that only makes the AI restate its judgment earns nothing.

**One home per fact.** A price, a form, or a rule is stated in one place, and everywhere else points there. When a script or data file holds it, the prose does not repeat it. Two statements of one rule look harmless on the day they are written; a later change updates one of them, and the next AI follows whichever it read last.

**Entry or reference.** `SKILL.md` is read on every run, so it holds what every run needs: what the skill is for and why, a map of the work, the rules every task uses, and for each other file the condition for opening it, one the reader can decide from the task in hand. Move a block into `references/` when the usual task can tell it does not need it, such as one variant among several, a later stage, or a rare case. Keep together what one judgment needs, however long. A split saves nothing if the usual task ends up opening the piece anyway, so follow that task and count what it opens. When it opens a long file for a few facts, a script that prints just those facts often saves more than another split.

Keep `SKILL.md` under about 20,000 characters with the most important rules early: after a long session is compacted, Claude Code brings back only about the first 5,000 tokens of a skill and the few files read last.

**One skill or several.** Separate what starts on its own, in its own session or at its own request, or what must be judged by someone who did not do the work. Stages that always run together stay in one skill.

## Write

**Show the whole first.** Open the skill, and every file in it, with what it is for and how its parts fit, before any detail. A reader who has the whole places each detail as it comes; one who does not builds its own whole from the details, and each reader builds a different one. Where stages follow, return, or hand over, draw a short map as above, with the check as a stage of its own and with where a failure leads; an order spread through paragraphs loses its last step first. The sections then follow the map's order and names, and a long reference lists its sections at the top.

**Let intent carry the judgment.** Give the goal, why it matters, and the limits, and leave the route open. Be exact only where the result needs exactly that: a fixed form, a closed set of values, an order that changes the outcome, an approval. A list of cases gives the reader nothing for the case it left out, and every extra instruction makes the others easier to drop. "Follow the signs, and if a door is locked go back to the signs" survives a building that "left, then the second door on the right" does not.

**Put a wall where the work goes wrong.** Where a result can drift from what was asked, end that work with a check against the criteria: a script where the rule is exact, a reread of the result where it is not. One wall at the right place beats a warning in every section.

**Give content the form it asks for.** Prose for reasons and judgment, a table for things compared on the same points, a numbered list only where order matters. Readers copy what they see more faithfully than what they are told, so show a form that repeats: the exact template when it must match, one example marked as an example when it needs judgment.

**Use the exact word.** When a word its readers know already holds the whole idea, such as *regression*, *root cause*, or *idempotent*, write that word. A description or a set of questions in its place reaches only the cases it mentions: *overreach* explained as "leave out what can be left out" no longer covers a plan or a judgment that goes too far. The words the user keeps coming back to are often of this kind. Find their meaning in how the user has used them, and ask if that leaves it open. Keep those words, and define one once where its readers may not know it or could read it another way. Do not coin a term where the readers already have one, in whatever language the skill is written. Where a sentence is vague, such as "handle it properly", name the thing it means, since an AI cannot tell either; a word that is exact but new to the user stays, and you explain it to them. Call each thing by one name throughout, and leave none that only your conversation with the user explains.

## Change

Make sure you have the original. A folder placed by an installer, a plugin, or claude.ai sync is a copy that its next update overwrites, so find where it comes from, and ask before replacing one that was edited by hand. If Git does not hold the current version, keep a copy to compare with and return to, outside any folder a host reads skills from. Make a large change to a skill in daily use in such a copy too, and put it in place once it is checked, so that nobody runs it half changed.

Read the whole skill before editing it, along with any skill it shares files or hands work to. Place anything new by *Compose* and *Write*, as if it had been there from the start, and correct what it makes untrue. For a fault, ask first what let it happen, and whether the same cause is at work elsewhere. The cause may be a missing condition, a sentence that invited the mistake, two rules that pull apart, exact work left to prose, or nothing in the skill at all. What the user reports is evidence of the cause, not the wording of the rule. Their key words (*Write*), and any exact limit, form, or approval they set, carry over as they are.

Make the smallest change that does it:

- If a rule already covers the area, change that rule. If two reports share a cause, one rule replaces both. If an existing sentence invited the mistake, correct or remove it. Add only what none of these can do.
- Before giving a rule another exception, or a list of examples another entry, look for the criterion that sorts them all, the new case included, and state that. Exceptions that pile up soon need exceptions of their own, and the reader searches for a matching entry instead of judging. Exact limits, closed sets, and approvals stay as they are, and so does an exception the criterion would get wrong.
- When a new rule takes over an area, the older statements of it go, wherever they are. A rule left in a second file is the usual leftover.
- When a value, a name, a file, a behavior, or the place of a text changes, find every place that states it, relies on it, or points to it by name: entry, references, scripts, templates, tests, other skills. Leave no old version behind.
- When the same sentence needs a third fix, stop rewording. Say in one sentence what the problem is, and look for a missing condition or criterion, a wrong home, work that belongs to a script, or a purpose the user has not settled.

Before you shorten, merge, or reword rules, or change a term, list what the affected text makes the reader do, conditions and exceptions included, and afterward show where each one lives; rules get lost in edits that seem to touch only the wording. When shortening, what can go is repetition, explanations of what a capable AI knows how to do, and cases an intent already covers; a direction the user wants stays, in a few words. A rule whose reason you do not know is not yet shown to be useless; look for the reason or ask.

## Check

Do this yourself before you present a new skill, a change, or a plan for one, sized to what could go wrong; a typo needs one reread in place. Check against the files as they are now, not your memory of them.

1. **Follow a real task.** Take the usual one, and one that touches what you changed. Start at `SKILL.md` with only what the using AI would have, and credit only what a line says. Note what it opens, runs, skips, and has to guess. A file opened for nothing, a guess that changes the result, or a step nothing leads to is a finding.
2. **Compare with what it answers and replaces.** Everything the user asked for or gave in notes is there. For a change, look for regressions too: go through the old text, and everything it made the reader do is still done, or you can say why it is no longer needed.
3. **Look across.** Find two places that state the same rule, or that pull one step in different directions, a pointer to something moved or renamed, and rules you made up. Remove what you made up, or tell the user it is your suggestion.
4. **Run what runs.** Run each new or changed script on realistic input, including an awkward one, in a new temporary folder and without really sending, paying, or deleting anything. Then run `node <this skill's folder>/scripts/check-skill.mjs <skill folder>...` with every folder you changed and those that share its files. It reports a broken name or description, paths that lead nowhere, files nothing mentions, and files at the same path that differ between skills; without Node.js, look for these yourself.

A finding names the place and what goes wrong because of it. "It could confuse" without such a scene is not one, and finding nothing is a valid result. Fix each at its cause, check again what the fix touched, and stop when a pass finds nothing left to fix. After several changes, now or in the skill's recent history, end by reading the whole from the top against what it is for: edits that are each right can still add up to a patchwork. If your changes made one, rewrite that part as one piece and compare it with the old text again; if it was there before, tell the user and offer the rewrite.

You see in your own text what you meant to write. After rewriting much of a skill, or a merge or change of term that touches many of its rules, have a fresh AI compare the old text with the new for what was lost or changed its meaning, or say that you could not. If a wrong change would be costly, or your fixes keep failing on the same assumption, suggest a full review by another AI; run one when the user asks. Give either one the purpose, the user's limits, and the files, but not the answer you expect. Weigh each finding against the text yourself: another AI's opinion is material, not a verdict.

## Present

Tell the user, in their language and in words that need no knowledge of this skill, what the skill now does or does differently, what you decided for them, what you checked and found, and what is still unknown, including an installed copy that still holds the old version. Reading a skill does not show that an AI follows it, and one good run does not show that it always will, so say which of these you have. When only use can settle an open point, offer the smallest trial that would (`references/test.md`).

Commit, publish, or install for others only when the user asks, and check the whole skill before it goes out.
