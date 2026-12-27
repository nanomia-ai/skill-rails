# Trying a skill

How to see what an AI really does with a skill, and keep what was learned. Read it when the user wants a skill tried, compared with another version, or its tests kept.

Reading a skill shows what it asks for; only a run shows what an AI does with it. The way there: agree on a few tasks and what must hold, run each with an AI that knows nothing of this conversation, judge the results with the user, and turn what failed into a change.

## Tasks

One or two realistic tasks of the main use are enough to begin, plus one for whatever was just changed. Add a request that should start the skill without naming it, and a near miss that shares its words but should not; a skill only the user may start gets just the near miss. Write them as the user would type them, with real detail. Show them to the user with what must hold before any run, since criteria written or loosened afterward bend to the result.

What must hold is a fact that the result or the run's record can show and that a careless run would miss: "the total is 140,900", not "a total was written". Leave matters of taste to the user's eye. When the skill asks questions along the way, write down the user's answers beforehand, so that every run meets the same user.

Keep the tasks for the next change in `tests/<skill-name>/tasks.md` of the project, with their input files beside it, outside the skill folder so they are not delivered with it. A skill with no project around it keeps them in its own `evals/` folder.

```markdown
## <task name>
Request: <what the user would type>
Start: named | unnamed, should start | unnamed, must not start
Inputs: <files given to the run, or none>
Replies: <what the user would answer, only if the skill asks>
Must hold:
- <a fact the result or the record can show>
```

If the skill already has tests in another form, such as `evals/` case folders, use those as they are.

## Running

- **A fresh AI.** Use a subagent or a new session with none of this conversation. Give it the skill, without its `evals/`, and the request, nothing else: no hints, no criteria, no expected result. For a task marked unnamed, put the skill where the host finds it and send only the request in a new session. If the skill asks something, answer within the same run and only from the prepared replies; for anything else say that the choice is the skill's, grant no permission, and report the question.
- **A copy of the inputs**, in its own folder, so that runs do not disturb the originals or each other. Do not let a trial send, pay, publish, or delete for real.
- **The right version.** Make sure the run used the folder you mean. An installed copy with the same name may be the one the host picks.
- **With and without.** To see whether a skill earns its reading, run the same tasks once where the host cannot find it, an installed copy included. If the results are as good, tell the user before the skill grows. For a change, the criteria alone usually show whether it works; run the old version as well when you need to know whether a failure is new or which version is better.
- **How often.** Once when the outcome is clear. Run again before you act on a single surprising result, and say how many runs a claim rests on. Runs cost the user money and time, so say so before starting more than a few.

## Judging

Show the user the results themselves first, not only your verdict: they notice what no criterion covers. Then go through the criteria with the evidence for each; what nothing shows has not been met. When comparing two versions, judge the results without looking at which version made which, or give them unlabeled to another AI.

Read how the work went as well. Steps that led nowhere, files opened for nothing, and exact work redone by hand in every run point to what the skill should drop, move, or give to a script.

A failure goes back to *Change* in `SKILL.md`. These few tasks stand for many the user will bring later, so fix what the failure reveals rather than the task that revealed it. Then run again what the change could affect.

Report each criterion as held, failed, or not shown. If the project keeps change records, put the evidence there; otherwise tell the user it lives only in this conversation.

## When more is wanted

For repeated measurements, statistics, a viewer for reviewing many results, or tests in CI, use what the host offers instead of building it: on Claude Code, the `skill-creator` skill and `claude plugin eval`. Give them the same tasks and criteria.
