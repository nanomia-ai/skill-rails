# Scripts

How to shape a script a skill ships and connect it to the prose. Read it before writing or changing one. Whether a step belongs to a script at all is decided in `SKILL.md`, *Compose*.

A script earns its place by what it removes: exact work done by hand on every run, and the slips that work invites. It costs code to keep right, a command to run, and failures the prose must handle. The case grows with the number of items, runs, and readers that depend on the result. Do not change a file format people already use just to make a script easier; that is the user's decision.

## Shape

- **Gathering** facts from many files: read only, return them in one call, and name what could not be read instead of reporting it as absent. Print what the next step needs, not everything found.
- **Checking** a file against exact rules: report every violation in one run, each with its place, the rule, and what would fix it. Report what could not be parsed instead of skipping it.
- **Writing** a file: check all inputs before touching anything, say whether it creates, replaces, or merges, and say what changed and whether running it again is safe. Where people or other tools also edit the file, change only the script's own part, stop if the file changed since it was read, and reread what was written.
- **Everywhere:** accept what the AI judged as input instead of guessing it. Prefer the standard library of a runtime the users already have. Find the script's own files from its own location, not the working directory. Never write inside the skill folder, where the next update would erase it (run Python with `-B` so it leaves no cache there). Fail with a message that says what to do next.

Values the user may change, such as prices, thresholds, or names, go in a data file beside the script rather than in its code.

Keep one small test for what would fail silently: a wrong total, a lost row, an overwritten edit. Keep it outside the skill folder when the skill has a project around it, since everything in the folder goes to every user.

## Connect

In the step that uses the script, say when to run it, give the exact command once, and say what each kind of result means for the next step. Write the path from the folder that holds `SKILL.md`, and say so, because the working directory is the user's project. Leave the arguments and the rules it enforces to the script's own `--help` and messages; a second description in prose is the one that goes stale.

The AI must see a form before it fills it. Show a short form in the prose; have the script print a long or changing one.

If a script and the prose disagree, that is a defect to fix in one of them, not a choice for the AI using the skill. Say what to do when the script cannot run: which part can still be done by hand, and that the result is then unchecked.
