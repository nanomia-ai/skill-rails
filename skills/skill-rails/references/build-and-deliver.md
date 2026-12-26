# Build and deliver

This file owns choosing a delivery route, building into the root it sets, proving the build, recording the root and route, and putting the built skill in place. Read it before building or running `check`, whenever the user wants to choose, change, or carry out a delivery route, and before claiming delivery.

The route decides what the built folder becomes part of and what is done with it afterward, so the flow runs in this order: choose the route before the first build; build into the root it sets; prove the build deterministic and current; record the root and route so the next session reuses them; then put the built skill in place by the route's own step on this machine and run `check` on the installed copy, going beyond this machine only when the user asks. Each claim covers only what was checked.

## Routes

While the route is still to be chosen, show the user all four routes below, each with its shape and trade-offs, and let them choose one or more, or define D. The guided routes A, B, and C read one shared folder, `skills/<targetId>/` under the build root: a route adds only thin files beside it, its frame, such as a plugin manifest, and never moves, edits, or rebuilds it elsewhere, because that shared folder is what `check` verifies and what the other guided routes read too. B and C can coexist on the same `skills/`, and A places copies of it.

### A. An agent's own skill folder

- Shape: a copy or link of `skills/<targetId>/` in the folder an agent reads, personal or project; some such folders are read by several agents.

  ```text
  <agent skill folder>/<name>/   ← copy or link of <build root>/skills/<targetId>/
  ```

- Fits when: one person uses it on this machine, or tries it first; nothing sits between build and use.
- Costs: placement is per agent and per machine, updates are by hand, and nothing records where a copy came from.
- On this machine: copy or link it into the chosen folder.

### B. An installer that pulls from a repository

- Shape: a tool such as `npx skills add <repository>` reads the repository's `skills/`, installs into agent folders, and tracks origin and version.

  ```text
  <repository root>/skills/<targetId>/   ← build output, committed when it is published; the installer finds it here
  ```

- Fits when: several agents or machines should get it and receive updates.
- Costs: the built folders are committed, reaching others needs a push, and the installer's third-party rules change.
- On this machine: install it with that tool from the local working tree; committing and pushing are separate steps the user asks for.

### C. A plugin, optionally through a marketplace

- Shape: a manifest at the repository root beside `skills/` names the plugin; a marketplace file lists plugins and where to fetch them; skills may sit next to commands, hooks, or servers.

  ```text
  <repository root>/skills/<targetId>/
  <repository root>/<plugin manifest>      ← one per plugin system, each in its own format
  <repository root>/<marketplace file>     ← only when the project publishes a marketplace
  ```

- Fits when: it should be versioned as a package, or carry more than skills.
- Costs: each plugin system keeps its own manifest and does not read the others'; keeping their names and versions in agreement is the project's discipline, with one of them the source the others copy, named in the project's current state.
- Also raises: whether the shared `skills/` layout stays or the project wants its own, and whether to prepare room now for more than skills or for more agents.
- On this machine: install the plugin locally; publishing is a separate step the user asks for.

### D. A way of the project's own

Hosting, a package registry, or anything the user defines. Settle these with the user and record them in the project's current state:

- Shape: where the built skill goes and what structure it needs; it may differ from `skills/<targetId>/`.
- Frame: any files around it and who reads them.
- On this machine: how it is put in place for a test.
- Beyond this machine: how it is published, when the user asks.

## Building and proving

- Root: build into the root that the project's own instructions record; otherwise the root follows the delivery route, chosen above. A guided route uses the project root as the build root and places each target in `skills/<targetId>/` under it, every target with `--out-root <project root>` or one with `--target <targetId> --out <project root>/skills/<targetId>`; route D, the project's own way, builds into the structure settled with the user. The built folder is the whole build.
- Prove it: build one target first and read its receipt and generated diff. Before reporting it built, build it twice and compare the tree hashes, then run `check` with the source to confirm the folder is intact and source-current, two separate answers. A built folder holds `SKILL.md`, its references, the tools, `files`, and record runtime it declares, and the receipt; anything else in it is a hand edit the next build refuses.
- Rebuild and claim: rebuild only the targets a change affects, and keep the records of failed checks and observations. Build and integrity checks prove only the properties they check, and source-currentness only when checked against the current source; missing behavioral or host evidence is `unproven`.

## Record

Once the route is chosen, record together, where the project keeps its current state — `docs/current.md` with the recommended maintenance documents, or wherever the project's own instructions say — the build root, the chosen route or routes, whether the shared `skills/` layout was kept, and which frame files exist, so the next session reuses them. If the project keeps none, say that the next session will have to choose again rather than starting a record of your own.

## Walls around a route

- Each shape above is the shape, not the names: file names and fields belong to the tool, so confirm its current rules as the first source before writing them, and validate the frame with that tool before claiming the route is in place; where the tool offers no validation, report the frame as unvalidated.
- A frame that declares a component the project does not have is a promise the installer fails on: add manifests and fields only for what exists, and add no frame the user has not asked for.
- A route that rewrites or drops files on the way, such as line-ending conversion or an installer's skip list, breaks the receipt and can break a tool: run `check` on the installed copy, not only on the build.
