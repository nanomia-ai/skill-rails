<p align="center">
  <img src="docs/assets/skillrails-wordmark.svg" alt="SkillRails" width="800" />
</p>

<br />

<h3 align="center">Build AI skills the way you build code</h3>

<p align="center">Move exact work into scripts, fix causes instead of symptoms, and review and test before you ship.<br />Skill Rails is a skill for making skills. It brings the process you take for granted with code to the skills of AI agents such as Claude Code and Codex.</p>

<p align="right">English · <a href="README.ko.md">한국어</a></p>

## What makes a good SKILL.md?

A `SKILL.md` is a single Markdown file, so anyone can write one easily. It is just as easy to call it finished once it gives the result you wanted after a try or two in the session where you wrote it. But the AI in that session remembers the conversation in which the skill was made. Even when something is missing from the text, it fills the gap with the intent it heard in that conversation, so the gaps rarely show at that point.

For a skill you plan to keep using, it is worth checking at least these six things.

- **Does it behave the same in another session?** When you open a new session tomorrow, or a colleague uses the same skill, the AI works only from what is written in `SKILL.md`. The intent you explained in today's conversation does not carry over.
- **Does the same file always produce the same result?** If the AI writes new parsing code every time it receives a CSV in the same format, every run costs tokens and time, and the results can vary slightly.
- **Does it judge correctly in situations the rules do not cover?** If you only pile up a rule for each case, such as "Never miss a refund" or "Don't put the whole installment in the first month," the AI has no standard to fall back on when an item the rules never mention, such as an annual fee or a foreign transaction fee, comes up. Only when it knows why a rule exists can it judge an unfamiliar item by the same standard.
- **Does it read only what the current task needs?** If every case goes into the one `SKILL.md`, the installment rules are read every time, even in a month with no installments at all, and context and tokens are wasted.
- **Can you change one rule without breaking other behavior?** If you keep adding a line of rules each time a problem appears, a new rule can conflict with an existing one and break cases that used to work. And that often comes to light only much later.
- **Are you copying the same rule into several skills?** When several skills use the same rule, it is easy to keep a copy in each. Then, if you fix it in only one skill, the others keep following the old rule, and that is hard to notice until you compare them one by one. A skill fixed in the repository drifting apart from the copy installed in `~/.claude/skills` is the same problem.

Few `SKILL.md` files meet all six from the start. A first-time author may not know what to check in the first place, and even an experienced author can easily miss gaps inside the very session where the skill was written. Even a skill that starts out well drifts here and there as it is fixed and extended. Writing good prompts alone does not solve this. You need a process that checks these points again, not only when the skill is made but every time it is changed.

## What code has, and skills have lacked

With code, we do not leave these problems to individual attention. Logic is written as functions, the same code lives in one place, tools catch broken references, and changes ship only after review and testing. With skills, none of this is a given yet. Skill Rails brings these practices to skills, applying them from the first version and keeping them up while the skill is changed.

| What code takes for granted | What skills usually do | Skill Rails |
| --- | --- | --- |
| Write logic as code | Ask in sentences for parsing, calculation, and formatting too | Separate work that must be exact into scripts and leave only judgment in prose |
| Define once and reuse | State the same rule here and there, and fix only one of them | State a rule in one place within a skill. Change files that several skills share all at once, and find copies that have drifted apart with a check script |
| Fix the cause instead of patching, and catch regressions in review | Append exception sentences and reread only the changed line | Look for the cause before adding anything, and review by following a real task before showing a result |
| Catch format errors and broken references with a linter | Not notice a wrong name or a missing file until the skill is used | Find broken names and descriptions, paths to files that do not exist, and files nothing points to with a check script |
| Keep tests and rerun them in a clean environment after every change | Try it once or twice in the session where it was written | Save test tasks and pass criteria in the project; when you test after a change, an AI that does not know the conversation performs the same tasks again |

There is no new framework to learn. Skill Rails is itself a skill, so you simply tell the AI what skill you want, as you normally would. There is no separate source to manage and no build step. What it makes is a standard skill folder that Claude Code and Codex read as it is, and the AI edits that folder directly. A small skill that needs no scripts or reference documents is a single `SKILL.md` file.

## What changes

### Written so an AI reading it for the first time can understand it

The AI that uses a skill does not know what conversation the skill came out of. Skill Rails writes `SKILL.md` on that premise. The biggest change is in how rules are written. A skill that organizes card statements is often written like this:

```markdown
IMPORTANT: Never miss a refund.
NEVER put the full installment principal in the first month's total.
```

Skill Rails writes the same content like this:

```markdown
The monthly total must be the amount the card issuer actually billed that month, because
the user checks this total against the statement total. So include only this month's
installment amount, and enter refunds as negative amounts. Before adding an item this
standard cannot decide, ask the user.
```

The first version blocks only the two cases it names. The second explains what the total means and why it must be calculated that way, so even when an item the rules never mention, such as an annual fee or a foreign transaction fee, comes up, the AI can judge it by the same standard.

It also writes skills in these ways:

- **Split so that content is read only when needed.** Only what is needed every time stays in `SKILL.md`. Content needed only occasionally, such as installment handling, moves into a separate file with a condition attached: "Read `installments.md` only when there are installment charges." In a month with no installments, that file is never read.
- **Show the whole flow first.** For work that goes through several stages, the order of the stages is drawn at the very top, and the format of a result is shown with an example or a template rather than described in words.
- **Do not invent what has not been decided.** Instead of filling in what the user has not decided with plausible sentences, it asks the user or marks the point as not yet decided.

Before a new or changed skill is shown to the user, the AI that wrote it reviews it first. For a typo, it rereads that spot. For a change that alters what the skill does, it checks four things.

1. It picks one or two real tasks for the skill and, setting aside what it heard in the conversation, traces what an AI following only the text of `SKILL.md` would end up doing.
2. It checks that everything the user asked for is there, and compares with the text before the change to see whether anything was lost.
3. It looks for rules stated in two places or pulling against each other, and for rules the AI made up.
4. It runs new or changed scripts on realistic input, and checks the skill folder with the check script.

If anything is fixed, whatever the fix touches is checked again. When it shows you the result, it also tells you what it checked and what is still unknown. A review by the AI that wrote the skill has its limits, so you can also hand the review to another AI if you want. The final check is a test: say "test it," and an AI that does not know the conversation so far actually uses the skill.

### Scripts handle calculation and formatting

Writing "Read every line without missing any and total each card" in `SKILL.md` is like shipping a comment instead of a function. Every time the skill is used, the AI interprets that comment again and writes the same calculation code from scratch.

Skill Rails looks at what a skill does step by step. Steps that must always give the same answer for the same input, such as parsing, aggregation, formatting, and rule checks, become scripts packaged with the skill. Steps that require weighing meaning, such as which category a merchant belongs to or whether to accept an exception, are left to the AI's judgment. When one step mixes the two, it is split: the AI decides the category, and a script takes that result and computes the total.

We built a skill that organizes CSVs from two card issuers with different formats by month, in two ways, and compared them. Both were made with Skill Rails versions before 3.0, the prose-only skill with one from before it could package scripts with a skill. Then, in new Claude Code sessions with the same model, each skill was given a new month's statements twice, and the results were checked against answers calculated in advance.

| | Prose-only skill | Script-backed skill |
| --- | --- | --- |
| Cost per use | about $0.44 | about $0.19 |
| Time per use | 48 s | 26 s |
| How it calculated | Wrote about 1,900 characters of calculation code anew on every use | Calculated with the packaged script; identical output both times |
| Accuracy of the totals | Correct both times | Correct both times |

Accuracy was the same; the difference lay in cost and consistency. Cost fell to less than half and time to nearly half, and the script-backed skill produced identical output both times. In exchange, building the skill cost about $1 more, so it pays for itself after four or five uses. Note that this compares one task on one model.

That does not mean everything becomes a script. Scripts are code that must be maintained too, so one is made only when the effort it saves outweighs the cost of maintaining it. A skill that is all judgment, such as replying to email, is written in prose alone.

### When fixing, find the cause first

Fixing prompts easily turns into whack-a-mole. Block one spot and a problem pops up somewhere else, and the text only grows longer. When fixing a skill, Skill Rails follows these principles.

- **Fix the cause, not the symptom.** It first asks what led to the result, and whether the same cause is at work elsewhere. If the same merchant lands in a different category every month, it looks for the cause before rewording the classification instruction yet again. If the cause turns out to be a structure in which the category table is recreated every month and last month's decisions are lost, it fixes that structure, not the sentence.
- **Stop when the same sentence needs a third fix.** It takes that as a sign that the cause lies somewhere other than the wording, and looks for the cause again.
- **Look at the purpose of a request rather than the method requested.** Even when asked to "add a rule that blocks this case," if fixing an existing rule would better serve the purpose, it proposes that first, with its reasons. Which way to go is the user's decision.

### After a fix, test again with the same tasks

Whether fixing one rule broke some other behavior can only be known by testing again with the same tasks. The first time you test, Skill Rails proposes test tasks and pass criteria before running anything. For a card statement skill, that means a criterion you can check in the result, such as "the November total is 140,900 won, and the total was computed by the script." You can set the tasks yourself; if you don't, the AI proposes one or two tasks for the skill's main use, along with tasks that check whether the skill is invoked when it is needed and stays out of requests that look similar but call for something else. The tasks are saved outside the skill folder, in the project's `tests/<skill name>/tasks.md`, so they are not delivered to the people who receive the skill.

From then on, each time you test after a change, the affected tasks run again and are judged against the saved criteria. For example, if a colleague adds "duplicate charge filtering" and it also deletes charges of the same amount made on different dates, the total criterion catches it, and the cause can be found and fixed right there. An item for which no evidence can be shown does not count as passed.

When it compares before and after a change, it puts the actual results side by side in one HTML file so you can see them yourself, and shows in a small table how many times each criterion held and what each side cost in time and tokens.

Whether a skill is invoked when it should be cannot be told from a single run. If you want, eight to ten requests of each kind, ones that should invoke the skill and ones that look similar but should not, are saved, and each request is run three times in a new session of every tool that will use the skill, counting how often the skill was actually invoked. The AI revises the description based on the failed requests and measures again. Some of the requests are held out, and the final description is chosen by their results, which keeps a description that fits only the requests consulted while revising from being picked. Each run, however, is a real session that costs money, so you are told how many runs it will take and asked to agree before it starts.

### Keep what several skills share in step

- **Shared files change together.** Skills are installed one by one, so a rule or script that several skills use has to be in each skill's folder with the same content. When Skill Rails changes such a file, it changes every copy at once and uses the check script to confirm that none has drifted.
- **It looks at both ends of a hand-over.** If one skill passes work to the next, it checks that the receiving skill also says in what state it accepts that work. A promise written only on the sender's side does not get kept.
- **It does not edit an installed copy by mistake.** A folder placed by an installer or a plugin is overwritten by the next update. So before a change it first finds where the original is, and it asks before replacing a copy that was edited by hand.

<details>
<summary>An example of the skill folder it makes</summary>

```text
skills/card-statement/
├─ SKILL.md                        # what every run reads
├─ references/
│  ├─ installments.md              # read only when there are installment charges
│  └─ category-rules.md            # shared rules, identical in the other skills
└─ scripts/
   └─ card-totals.mjs              # script that computes the totals

tests/card-statement/tasks.md      # test tasks and pass criteria (not delivered with the skill)
```

</details>

### The next session picks up the work

Skill work often does not finish in a single session. For one small skill, the skill itself and the Git history are enough. For a project that maintains several skills over months, Skill Rails asks once whether to keep work records. If you agree, the current state, decisions that were hard to make and their reasons, and plans in progress are kept as documents in the repository, and the next session reads them and continues right away. Unlike an AI tool's memory, these records live in the repository, so colleagues and other AI tools can start from the same state. You can also start work in Claude Code and continue it in Codex. If you already have your own way of keeping records, it follows that, and if you do not need records, it proceeds without them.

<details>
<summary>The documents it keeps</summary>

It adds a short section to `AGENTS.md` saying when to read and update these documents. If there is no `AGENTS.md`, it creates one; if there is, the existing content stays as it is. If the project has a `CLAUDE.md`, it adds one line there that loads `AGENTS.md`. Each document is created when it first has something to hold.

| Document | What it holds |
| --- | --- |
| `docs/current.md` | What each skill and shared file is for, where they are installed, and questions not yet answered |
| `docs/decisions/` | The conclusion of each decision that was not easy to make, and the reasons for it |
| `docs/plans/` | Plans in progress for the next session to take over (deleted once done) |
| `docs/changes/` | Change records worth keeping, such as test results |

`current.md` is always overwritten with the current state, and past history is left to the change records and Git. So however many records pile up, the document the AI reads first always stays short.

</details>

## Getting started

```bash
npx skills@latest add jmp-develop/skill-rails
```

`skills` is a tool that installs skills into many AI tools. During installation you can choose which AI tools to use and where to install. The install command and Skill Rails's check scripts need Node.js 22 or later. Once it is installed, open the project where you want to build a skill and tell the AI what skill you want.

```text
Using Skill Rails, make a skill that organizes two card issuers' monthly CSVs by category and totals them.
```

```mermaid
flowchart LR
    A["Describe the skill you want"] --> B["Make or change the skill"]
    B --> C["The AI reviews it first"]
    C -->|"problem found"| B
    C --> D["Show you the result"]
    D -->|"test it"| E["An AI that does not know<br/>the conversation uses it<br/>on the test tasks"]
    D -->|"something to fix"| B
    E -->|"something to fix"| B
    E -->|"good enough"| F["Done"]
```

If you have a real example of a result you like, give it along with the request, so that the AI does not have to guess the tone or the format. To turn work you just did with the AI into a skill, say "Make a skill out of what we just did." It commits or publishes only when you ask.

A skill you already use can be changed as it is, with nothing to move. Say something like "This skill keeps missing refunds. Fix it" or "This skill is too long. Shorten it." A large change to a skill you use every day is made in a separate copy and put in place once it has been checked.

<details>
<summary>If you have skills made with version 2.x</summary>

Version 2.x kept the original in a `source/` folder and built `skills/` from it. From 3.0 there is no build, and the skill folder itself is the original. Skills already built keep working. When you ask for a change in such a project, the AI first asks whether to keep the old way or move to the new one. To keep the old way, use the build tool at the `v2.4.1` tag.

</details>

## How is it different from skill-creator?

There is also `skill-creator`, a skill for making skills. Codex includes it by default, and Claude Code offers it as an official plugin. The three, Skill Rails included, largely agree on what makes a good skill: explain the reasons instead of just listing rules, split off occasionally needed content so it is read only when needed, and move repetitive or exactness-critical work into scripts. The differences lie in how those principles are actually made to hold, and in how much ground each one covers.

- **It reviews even before anything runs.** Claude's `skill-creator` is strong at checking a skill by actually running it and examining the results. But many of the gaps described above do not show unless a test task happens to touch that case, and new ones appear while a skill is being fixed. Every time before showing a plan or a changed skill, Skill Rails follows a real task from the position of the AI that will use the skill, and compares with the text before the change.
- **It puts its weight on long-term change.** All three handle fixing skills. Skill Rails also covers looking for a rule to correct or merge before adding one, keeping files shared by several skills in step, checking both ends when one skill hands work to another, and documents that pass the state of the work to the next session.
- **It is not tied to a particular agent.** Each `skill-creator` is complete within its own tool. For example, Claude's description optimization runs only on the `claude` CLI, and Codex's handles the start setting only through `agents/openai.yaml`. Skill Rails makes one skill folder that both Claude Code and Codex can use, and sets the start setting that each tool needs. Note that 3.0 was tested mainly on Claude Code and has not yet been tested enough on Codex.

| Stage | Claude `skill-creator` | Codex `skill-creator` | Skill Rails |
| --- | --- | --- | --- |
| Understanding the request | Organizes the use, the phrases that should invoke the skill, and the output format through an interview | Asks only when truly necessary and stays within the requested scope | Reads the purpose and limits first, and asks in one round only what it cannot find out and what would change the result. Proposes a better way with its reasons when there is one |
| Prose and scripts | Bundles helper code into a script when the same code gets written in every test | Makes a script when the same code is written repeatedly or exact execution matters | Splits them from the design stage. Work with one exact answer goes to scripts, work that weighs meaning goes to the AI, and mixed steps are divided |
| Description and how it starts | Writes descriptions assertively and optimizes them automatically with 20 test queries | Short and distinct from other skills. Uses the setting that starts a skill only when named only if the user asks | Holds the situations and words users really bring. A skill whose effect the user should choose each time, such as deploying, sending, or deleting, starts only when named. If you want, improves the description while measuring how often it is invoked |
| Review | Recommends rereading a revised draft with fresh eyes | Runs a format-check script, then reviews the description, intent, and references | Every time before showing: follows a real task, compares with the earlier text, looks for rules that conflict, and runs the scripts |
| Testing | Runs repeatedly side by side with no skill (or the previous version), computes statistics on pass rate, time, and tokens, and collects people's comments in a dedicated viewer | For complex or risky skills, gives a real task to a subagent that is not told the answer | Saves tasks and pass criteria set before running, and gives them to an AI that does not know the conversation. For comparisons, puts the results side by side in one HTML file with a small table |
| Fixing | Generalizes rather than fitting a few examples; reads run transcripts and removes unhelpful instructions | Makes narrow fixes grounded in real use and observed failures | Fixes where the cause is, and removes every older statement that a new rule replaces. When the same sentence needs a third fix, stops and looks for the cause again |
| Several skills and the next session | Not covered (keeps per-iteration results in a workspace folder) | Recommends keeping each skill self-contained | Keeps shared files and hand-overs between skills in step and, if you want, keeps the current state and the reasons for decisions as documents in the repository |

Claude's `skill-creator` is better in some respects, too. It has a program that computes statistics over repeated runs and a dedicated viewer where people can comment on each task. When refining a description, it never shows the held-out requests to the side that revises it. Skill Rails reports the held-out requests only as counts, but the AI revising the description can read the requests themselves in the saved file.

So if you want to run a skill many times in Claude and compare the numbers, `skill-creator` is the better fit; for skills that mix in exact calculation, or several skills that you will keep revising for a long time, Skill Rails is the better fit.

This comparison was compiled in December 2026 from reading each `skill-creator`'s `SKILL.md`.

## Further reading

- [The Skill Rails body](skills/skill-rails/SKILL.md): the instructions the skill-building AI reads
- [How to plan and revise skills (Korean)](docs/skill-evolution-method_ko.md)
- [Product purpose and structure (Korean)](docs/skill-rails_ko.md)
- [Implementation and verification scope (Korean)](docs/implementation-verification_ko.md)

[Apache-2.0](LICENSE)
