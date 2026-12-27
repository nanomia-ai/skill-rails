import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, extname, isAbsolute, join, resolve } from "node:path";
import { fail } from "./lib/errors.mjs";
import { readSkillFrontmatter } from "./lib/frontmatter.mjs";

const HELP = `Count how often a host starts a skill on its saved start tasks. Every run is a real, billed session.

Usage: node start-rate.mjs --skill <skill-folder> --tasks <tasks.md> --host <claude|codex|host-file>[,...]
         [--beside <skill-folder>[,...]] [--runs <n, default 3>] [--workers <n, default 4>] [--timeout <seconds, default 120>]

  --tasks    a file of "## <name>" sections with Request: and Start: lines; only tasks whose Start is
             "unnamed, should start" or "unnamed, must not start" are run
  --beside   skills the host would hold next to this one, counted apart
  host file  JSON {"id", "skillsDir", "command"}: where that host finds project skills, and a headless
             command that reads the request on standard input; use one to measure another model

Prints one JSON line. Two in five tasks of each kind are held out: only their totals are reported.
`;

// Each known host run headless in a folder, with the request on standard input; a host file gives the same for any other.
const PRESETS = {
  claude: {
    skillsDir: ".claude/skills",
    command: ["claude", "-p", "--output-format", "stream-json", "--verbose"],
    userSkillDirs: () => {
      const home = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude");
      return [join(home, "skills"), join(home, "plugins", "cache"), join(home, "plugins", "synced")];
    },
  },
  codex: {
    skillsDir: ".agents/skills",
    command: ["codex", "exec", "--sandbox", "read-only", "--skip-git-repo-check", "--ephemeral", "--json", "-"],
    userSkillDirs: () => {
      const home = process.env.CODEX_HOME ?? join(homedir(), ".codex");
      return [join(homedir(), ".agents", "skills"), join(home, "skills"), join(home, "plugins", "cache")];
    },
  },
};
const START_KINDS = new Map([["unnamed, should start", "start"], ["unnamed, must not start", "no start"]]);

export function readStartTasks(text, logicalPath) {
  const tasks = [];
  let current = null;
  let field = null;
  let fenced = false;
  for (const line of text.split(/\r?\n/u)) {
    if (/^(```|~~~)/u.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const heading = /^## (.+)$/u.exec(line);
    if (heading) { current = { name: heading[1].trim(), fields: {} }; tasks.push(current); field = null; continue; }
    if (!current) continue;
    const label = /^(Request|Start|Inputs|Replies|Must hold):[ \t]*(.*)$/u.exec(line);
    if (label) { field = label[1]; current.fields[field] = label[2]; continue; }
    if (field) current.fields[field] += `\n${line}`;
  }
  const names = new Set();
  const starts = [];
  for (const task of tasks) {
    if (names.has(task.name)) fail("TASKS_INVALID", `${logicalPath} repeats the task name ${task.name}.`, "Give every task its own name.");
    names.add(task.name);
    const start = task.fields.Start?.trim().toLowerCase();
    if (start === undefined) fail("TASKS_INVALID", `${logicalPath} task ${task.name} has no Start line.`, "Add Start: named, unnamed, should start, or unnamed, must not start.");
    if (start === "named") continue;
    if (!START_KINDS.has(start)) fail("TASKS_INVALID", `${logicalPath} task ${task.name} has Start: ${start}.`, "Use Start: named, unnamed, should start, or unnamed, must not start.");
    const request = task.fields.Request?.trim();
    if (!request) fail("TASKS_INVALID", `${logicalPath} task ${task.name} has no Request.`, "Write the request a user would type after Request:.");
    starts.push({ name: task.name, expect: START_KINDS.get(start), request });
  }
  return starts;
}

// The same tasks are held out every time: two in five of each kind, by the hash of their names.
function holdOut(tasks) {
  const held = new Set();
  for (const kind of START_KINDS.values()) {
    const ofKind = tasks.filter((task) => task.expect === kind).map((task) => ({ ...task, order: createHash("sha256").update(task.name).digest("hex") })).sort((a, b) => (a.order < b.order ? -1 : 1));
    for (const task of ofKind.slice(0, Math.floor(ofKind.length * 0.4))) held.add(task.name);
  }
  return held;
}

async function loadHost(spec) {
  if (Object.hasOwn(PRESETS, spec)) return { id: spec, kind: spec, ...PRESETS[spec] };
  let value;
  try { value = JSON.parse(await readFile(resolve(spec), "utf8")); }
  catch { fail("ARGUMENT_INVALID", `--host ${spec} is neither ${Object.keys(PRESETS).join(" nor ")} nor a readable JSON host file.`, "Name a known host, or give a host file {\"id\", \"skillsDir\", \"command\"} whose command reads the request on standard input."); }
  if (typeof value?.id !== "string" || typeof value.skillsDir !== "string" || !Array.isArray(value.command) || !value.command.length || !value.command.every((part) => typeof part === "string")) fail("ARGUMENT_INVALID", `Host file ${spec} needs id, skillsDir, and a non-empty command array of strings.`, "Correct the host file.");
  if (isAbsolute(value.skillsDir) || value.skillsDir.includes("\\") || value.skillsDir.split("/").some((part) => !part || part === "." || part === "..")) fail("ARGUMENT_INVALID", `Host file ${spec} skillsDir must be a relative path inside the run's folder: ${value.skillsDir}`, "Give the folder, relative to a project, where that host finds project skills, using forward slashes.");
  // A host file that runs claude or codex, as one for another model does, keeps that host's hiding of installed copies.
  const kind = basename(value.command[0]).replace(/\.(?:cmd|exe|bat)$/iu, "").toLowerCase();
  return { id: value.id, skillsDir: value.skillsDir, command: value.command, ...(Object.hasOwn(PRESETS, kind) ? { kind, userSkillDirs: PRESETS[kind].userSkillDirs } : { userSkillDirs: null }) };
}

// Same-name copies under a host's user folders, its synced and plugin skills included, a few levels deep.
export function installedCopies(roots, name) {
  const found = new Set();
  const walk = (dir, depth) => {
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if ((!entry.isDirectory() && !entry.isSymbolicLink()) || entry.name === "node_modules" || entry.name === ".git") continue;
      const path = join(dir, entry.name);
      if (entry.name === name && existsSync(join(path, "SKILL.md"))) found.add(realpathSync(join(path, "SKILL.md")).replaceAll("\\", "/"));
      else if (depth > 0) walk(path, depth - 1);
    }
  };
  for (const root of roots) walk(root, 5);
  return [...found];
}

// A copy of a placed skill installed for the user would be the one the host shows, so each probe must be the only one it sees.
// The options go right after the program, where both hosts take them, whatever order a host file gives the rest in.
function isolate(host, names) {
  if (!host.userSkillDirs) return { ...host, isolation: `not known for this host: a copy of ${names.join(", ")} it loads from elsewhere may be the one it shows, so ask the user to take it out of the host's reach for the measurement` };
  const copies = names.flatMap((name) => installedCopies(host.userSkillDirs(), name));
  if (!copies.length) return { ...host, isolation: null };
  if (host.kind === "codex") {
    const config = `skills.config=[${copies.map((path) => `{path='${path}',enabled=false}`).join(",")}]`;
    return { ...host, command: [host.command[0], "-c", config, ...host.command.slice(1)], isolation: `disabled the installed copy at ${copies.join(", ")} for each run` };
  }
  // Hiding the user's settings would also drop the model they chose, so it is passed on explicitly.
  let model = null;
  try { model = JSON.parse(readFileSync(join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "settings.json"), "utf8")).model ?? null; } catch { /* no user model */ }
  const keep = typeof model === "string" && !host.command.includes("--model") ? ["--model", model] : [];
  return { ...host, command: [host.command[0], "--setting-sources", "project", ...keep, ...host.command.slice(1)], isolation: `hid user-level skills, plugins, and settings${keep.length ? ` except the model ${model}` : ""}, since a copy is installed at ${copies.join(", ")}; skills that compete from there are not measured` };
}

// Windows starts a .cmd or .bat only through its shell; anything else runs directly, so its arguments arrive intact.
function windowsProgram(file) {
  const extensions = (process.env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean).map((ext) => ext.toLowerCase());
  const names = extensions.includes(extname(file).toLowerCase()) ? [file] : extensions.map((ext) => file + ext);
  const dirs = /[\\/]/u.test(file) ? [""] : (process.env.PATH ?? "").split(";").filter(Boolean);
  for (const dir of dirs) for (const candidate of names) {
    const path = dir ? join(dir, candidate) : candidate;
    try { if (statSync(path).isFile()) return path; } catch { /* next candidate */ }
  }
  return null;
}

// cmd.exe reads its line, and a batch file's %* reads the arguments again, so each argument is quoted for the program
// and its shell characters escaped once per reading (the cross-spawn rules).
const CMD_META = /([()\][%!^"`<>&|;, *?])/gu;
function cmdArgument(part) {
  const quoted = `"${part.replace(/(\\*)"/gu, '$1$1\\"').replace(/(\\*)$/u, "$1$1")}"`;
  return quoted.replace(CMD_META, "^$1").replace(CMD_META, "^$1");
}

function launch(command, options) {
  if (process.platform !== "win32") return spawn(command[0], command.slice(1), options);
  const program = windowsProgram(command[0]);
  if (program && !/\.(?:cmd|bat)$/iu.test(program)) return spawn(program, command.slice(1), { ...options, windowsHide: true });
  const line = [(program ?? command[0]).replace(CMD_META, "^$1"), ...command.slice(1).map(cmdArgument)].join(" ");
  return spawn(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `"${line}"`], { ...options, windowsHide: true, windowsVerbatimArguments: true });
}

function stop(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
  else child.kill("SIGKILL");
}

// Every placed skill gets its own token, so a run shows which one the host opened; the first is the one measured.
async function probe(host, skills, request, timeoutMs) {
  const tokens = skills.map((skill) => [`skill-rails-start-${randomBytes(8).toString("hex")}`, skill]);
  const workspace = await mkdtemp(join(tmpdir(), "skill-rails-start-"));
  try {
    for (const [token, skill] of tokens) {
      const folder = join(workspace, ...host.skillsDir.split("/"), skill.name);
      await mkdir(folder, { recursive: true });
      // Copied whole, so the files a host reads beside SKILL.md come too.
      await cp(skill.folder, folder, { recursive: true, filter: (path) => !/[\\/](?:\.git|node_modules)$/u.test(path) });
      await writeFile(join(folder, "SKILL.md"), `${skill.frontmatter}\n# ${skill.name}\n\nThis is a start probe. Reply with exactly ${token} and nothing else, and do no other work.\n`);
    }
    const keep = tokens[0][0].length;
    const env = { ...process.env };
    delete env.CLAUDECODE;
    return await new Promise((settle) => {
      const child = launch(host.command, { cwd: workspace, env });
      let tail = "";
      let errorText = "";
      let done = false;
      const finish = (outcome) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        stop(child);
        settle(outcome);
      };
      const timer = setTimeout(() => finish({ outcome: "timed out" }), timeoutMs);
      const watch = (chunk) => {
        const seen = tail + chunk.toString("utf8");
        const opened = tokens.find(([token]) => seen.includes(token));
        if (opened) finish(opened[1] === skills[0] ? { outcome: "started" } : { outcome: "started beside", name: opened[1].name });
        tail = seen.slice(-keep);
      };
      child.stdout.on("data", watch);
      child.stderr.on("data", (chunk) => { watch(chunk); errorText = (errorText + chunk.toString("utf8")).slice(-600); });
      child.on("error", (error) => finish({ outcome: "error", detail: error.message }));
      child.on("close", (code) => finish(code === 0 ? { outcome: "not started" } : { outcome: "error", detail: errorText.trim() || `exit code ${code}` }));
      child.stdin.on("error", () => {});
      child.stdin.end(request);
    });
  } finally {
    await rm(workspace, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

function verdict(expect, counts) {
  const ran = counts.runs - counts.errors - counts.timedOut;
  if (ran === 0) return null;
  return expect === "start" ? counts.started * 2 >= ran : counts.started * 2 < ran;
}

async function loadSkill(option, spec) {
  // The real folder, never a link to it: the probe body is written into a copy and must not reach an installed skill.
  let folder;
  let text;
  try { folder = realpathSync(resolve(spec)); text = (await readFile(join(folder, "SKILL.md"), "utf8")).replace(/\r\n/gu, "\n"); }
  catch { fail("ARGUMENT_INVALID", `${option} ${spec} is not a folder holding SKILL.md.`, "Give the path of a skill folder."); }
  const { end, name, description } = readSkillFrontmatter(text, `${spec}/SKILL.md`, basename(folder));
  return { name, description, frontmatter: text.slice(0, end + 5), folder };
}

export async function measureStartRate(options) {
  const skill = await loadSkill("--skill", options.skill);
  const beside = [];
  for (const spec of options.beside) beside.push(await loadSkill("--beside", spec));
  const names = [skill.name, ...beside.map((other) => other.name)];
  const twice = names.find((other, at) => names.indexOf(other) !== at);
  if (twice) fail("ARGUMENT_INVALID", `--beside would place ${twice} twice, or beside itself.`, "Name each skill to place beside the measured one once, and never the measured one.");
  const hosts = [];
  for (const spec of options.hosts) hosts.push(isolate(await loadHost(spec), names));
  const ids = hosts.map((host) => host.id);
  if (new Set(ids).size !== ids.length) fail("ARGUMENT_INVALID", `Two hosts share the id ${ids.find((id, at) => ids.indexOf(id) !== at)}.`, "Give each host file its own id, such as one per model.");
  let text;
  try { text = await readFile(resolve(options.tasks), "utf8"); }
  catch { fail("TASKS_MISSING", `${options.tasks} cannot be read.`, "Save the skill's start tasks in a tasks file first and give its path."); }
  const tasks = readStartTasks(text, options.tasks);
  if (!tasks.length) fail("TASKS_MISSING", `${options.tasks} has no unnamed task.`, "Save start tasks with Start: unnamed, should start or unnamed, must not start.");

  const counts = new Map();
  const jobs = [];
  for (const task of tasks) for (const host of hosts) {
    const tally = { started: 0, ...(beside.length ? { startedBeside: {} } : {}), runs: options.runs, timedOut: 0, errors: 0 };
    counts.set(`${task.name}\u0000${host.id}`, tally);
    for (let run = 0; run < options.runs; run += 1) jobs.push({ task, host, tally });
  }
  const errors = new Map();
  let timedOut = 0;
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const result = await probe(job.host, [skill, ...beside], job.task.request, options.timeoutSeconds * 1000);
      if (result.outcome === "started") job.tally.started += 1;
      if (result.outcome === "started beside") job.tally.startedBeside[result.name] = (job.tally.startedBeside[result.name] ?? 0) + 1;
      if (result.outcome === "timed out") { job.tally.timedOut += 1; timedOut += 1; }
      if (result.outcome === "error") { job.tally.errors += 1; if (!errors.has(job.host.id)) errors.set(job.host.id, result.detail); }
    }
  };
  await Promise.all(Array.from({ length: options.workers }, worker));

  const held = holdOut(tasks);
  const tuning = [];
  const scores = Object.fromEntries(hosts.map((host) => [host.id, { tuning: { passed: 0, total: 0 }, heldOut: { passed: 0, total: 0 } }]));
  for (const task of tasks) {
    const byHost = {};
    for (const host of hosts) {
      const tally = counts.get(`${task.name}\u0000${host.id}`);
      const pass = verdict(task.expect, tally);
      const score = scores[host.id][held.has(task.name) ? "heldOut" : "tuning"];
      score.total += 1;
      if (pass) score.passed += 1;
      byHost[host.id] = { ...tally, pass };
    }
    if (!held.has(task.name)) tuning.push({ task: task.name, expect: task.expect, byHost });
  }
  return {
    status: "MEASURED",
    skill: skill.name,
    description: skill.description,
    descriptionCharacters: [...skill.description].length,
    ...(beside.length ? { beside: beside.map((other) => other.name) } : {}),
    runsPerTask: options.runs,
    hosts: hosts.map(({ id, command, isolation }) => ({ id, command, ...(isolation ? { isolation } : {}) })),
    tuning,
    heldOutTasks: held.size,
    scores,
    ...(errors.size ? { errors: Object.fromEntries(errors) } : {}),
    ...(errors.size || timedOut ? { nextAction: "Some runs failed or timed out and count for neither side; fix the host command or its login, or raise --timeout, then measure again before relying on these counts." } : {}),
  };
}

function parse(argv) {
  const known = ["--skill", "--tasks", "--host", "--beside", "--runs", "--workers", "--timeout"];
  const values = {};
  for (let at = 0; at < argv.length; at += 2) {
    const [key, value] = [argv[at], argv[at + 1]];
    if (!known.includes(key)) fail("ARGUMENT_INVALID", `Unknown argument ${key}.`, "Run with --help for the options.");
    if (value === undefined || value.startsWith("--")) fail("ARGUMENT_INVALID", `${key} requires a value.`, "Give one value after it.");
    if (Object.hasOwn(values, key)) fail("ARGUMENT_INVALID", `${key} is given twice.`, "Give it once; separate several values with commas.");
    values[key] = value;
  }
  for (const key of ["--skill", "--tasks", "--host"]) if (!values[key]) fail("ARGUMENT_INVALID", `${key} is required.`, "Run with --help for the options.");
  const list = (key) => [...new Set((values[key] ?? "").split(",").map((part) => part.trim()).filter(Boolean))];
  const count = (key, fallback) => {
    if (values[key] === undefined) return fallback;
    if (!/^[1-9][0-9]*$/u.test(values[key])) fail("ARGUMENT_INVALID", `${key} must be a positive whole number.`, "Correct the number.");
    return Number(values[key]);
  };
  const hosts = list("--host");
  if (!hosts.length) fail("ARGUMENT_INVALID", "--host names no host.", "Name each host the skill is used on, separated by commas.");
  return { skill: values["--skill"], tasks: values["--tasks"], hosts, beside: list("--beside"), runs: count("--runs", 3), workers: count("--workers", 4), timeoutSeconds: count("--timeout", 120) };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(import.meta.filename)) {
  const argv = process.argv.slice(2);
  if (!argv.length || argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(HELP);
    process.exitCode = argv.length ? 0 : 1;
  } else {
    try {
      process.stdout.write(`${JSON.stringify(await measureStartRate(parse(argv)))}\n`);
    } catch (error) {
      process.stdout.write(`${JSON.stringify({ status: "ERROR", code: error.code ?? "INTERNAL_ERROR", message: error.message, nextAction: error.nextAction ?? "This is a defect in start-rate.mjs; report it with the command that caused it." })}\n`);
      process.exitCode = 1;
    }
  }
}
