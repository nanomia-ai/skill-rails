# Test

This file owns a target's saved test tasks, running a test of the installed skill, and the adoption or release gate. Read it before testing, before stating what behavior evidence covers, and at an adoption or release decision. A test builds the skill and puts it in place as `references/build-and-deliver.md` describes; measuring how often the skill starts is in `references/start-rate.md`.

The flow: keep test tasks with the source, their items written before any run; run them on the installed copy with a fresh AI; judge each item by its evidence and record what held; after a change, run again what it could affect; at an adoption or release decision, name the smallest test that could change it. Each step claims only what it observed.

## Test tasks

A target's test tasks are kept with its source, as a code project keeps its tests, so that each test asks the same questions and shows whether a change broke what already worked.

- Where: `tests/tasks.md` beside the target's descriptor, with the input files the tasks use in the same `tests/` folder. A task that passes through several targets, such as a handoff from one to the next, belongs to none of them alone and lives the same way beside the manifest, its Start line saying how the first target starts and its Replies what the user says to start any later one that starts in a session of its own. The build reads only what the manifest and descriptors declare, so none of it ships, but a route that commits the source commits them too, so say so when an input holds real data.
- Proposing them: when the user asks for a test, first propose the tasks it needs that are not saved yet — the task the user named, one for behavior added since the last test, or, when the target has none, one or two realistic tasks of its main use; and the start tasks below when none covers the current description — and save them once the user agrees, before any run. Change a saved task only when the requirement it checks has changed or an item fails to check it, never to make a failing run pass.
- Must hold: written before any run, so the run is judged against it rather than read into it afterward. An item names a fact about the result, or about how the work went, that the outputs or the run's record can show, or that the user judges from them where the result is a matter of taste, and it is one a wrong or careless run would fail: the total equals the amount computed from the inputs, not merely that a total was written.
- Replies: a skill that asks before it acts needs the user's answers fixed before any run, or each tester invents them, so that every run meets a different user and the tester's expectations leak into the test. Write them as what the user decides, not as turns in an order the skill may not follow.
- Start tasks: when no saved start task covers the current description, or a run showed the skill starting when it should not or staying silent when it should start, give it start tasks of its own: one or two requests that should start it without naming it, written as a user would really write them, with the detail that makes the skill worth consulting, since a host answers a bare request by itself; and one or two near-misses that share its words but need something else. A skill that starts only when named gets only the near-misses, which must not start it. A start task that checks nothing beyond whether the skill starts needs no Inputs or Must hold, since its Start line says what must hold.

Each task sits under its own `##` heading, in this shape:

```markdown
## <task name>
Request: <what the user would type>
Start: named | unnamed, should start | unnamed, must not start
Inputs: <files in tests/ given to the run, or none>
Replies: <what the user decides beyond the request, only when the run needs it>
Must hold:
- <a fact the outputs or the run's record can show, or the user judges from them>
```

## Running a test

A test runs on the copy the route put in place on this machine, with a fresh AI that has none of this conversation, working on a copy of each task's inputs so that its outputs never land among the saved ones.

- Starting it: for a named task, give a subagent or a new session of the host that skill and the request. For an unnamed task, leave the skill where the host finds it and send the request with its inputs, neither naming the skill nor handing it over, in a new session of each host the skill is delivered to, since starting is that host's own choice; read from the run's record whether it started. Give it nothing more, neither the items, the expected result, nor advice the skill does not give, since a run the tester helped no longer tests the skill. A task kept beside the manifest runs with every target it passes through in place.
- When the skill asks: answer from the task's Replies alone by continuing that run, with a message to the same subagent or a resumed host session, never by starting over with the answers folded into the request, which skips the asking the task may test. A question they do not answer gets only the reply that the user leaves that choice to the skill — the same in every run, granting no permission the task did not give — never an answer of your own invention, and is reported as a finding: either the task lacks a reply to add with the user, or the skill asked what it should not.
- Judging: judge each item with the evidence from the outputs or the run's record that decides it; an item nothing shows has not held, and an item that would also hold for a wrong result is a weak test to rewrite with the user, not a pass. Read how it worked as well as what it produced, since needless steps the skill causes, and exact work the AI did by hand that a tool could own, show only in the run; an artifact or hash check does not prove that a fresh AI understood or used it.
- The installed copy: when the test covers a target that ships tools or files, also run `check` on the installed copy and run from it the tools the test relies on, since besides what a route rewrites, some installers skip names such as `metadata.json` or `__pycache__`.
- Repeating: a task that passes as expected runs once. Before acting on a single run whose outcome turns on a judgment rather than a tool — changing the source or the description for a failure, or accepting a result that surprised you, including a failure that appeared when the host or model changed — run that task again, since one run shows that a behavior can happen, not that it holds; say how many runs a result rests on. Whether an unnamed task starts is repeated with `start-rate` (`references/start-rate.md`).
- Recording: record each run where the project keeps its evidence — the build it used, each item as `proven`, `failed`, or `unproven` with its evidence, and how many runs — so that a later test knows what held before; a project that keeps none loses it, so say so rather than starting a record of your own.
- After a change: run the saved tasks the change could affect along with any new one. The items say what must hold, so each run is judged against them and the previous version need not run again. A failed item is a failure to resolve whatever its cause; one that held before and still fails when run again points to a regression, and the previous version runs only when telling a regression from a failure the skill always had would change the fix.

## Adoption and release

When the user is deciding whether to adopt or release the skill, name the smallest realistic test of the installed skill that could change that decision. Run it only once the user asks for it or for the release, then reread the actual effect; ask only for any scope or permission still missing, and what was not observed stays `unproven`. When the decision is whether the skill or a change beats what it replaces, give the same task to a run without it, or with the previous version, and compare the effects. Scope that observation by the decision's distinct failure risks, not by target count: one observation may cover several targets, and any risk it does not actually exercise stays `unproven`. Do not grow a matrix after the decision is already bounded.
