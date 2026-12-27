#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, posix, resolve } from "node:path";
import { readSkillFrontmatter } from "./lib/frontmatter.mjs";

const HELP = `Check finished skill folders for what a script can decide exactly. Reads only.

Usage: node check-skill.mjs <skill-folder> [<skill-folder> ...]

ERROR  a host would refuse or misread the skill: fix it
LOOK   may be intended, so judge it:
         a path the text names but the folder lacks
         a file no text or script in the folder names
         SKILL.md too long to survive a compacted session
         files at the same path in several of the given skills that differ: a shared file that drifted,
         or two files that only share a name

Exit code: 1 with any ERROR, 0 otherwise. A clean result says nothing about whether the skill works.
`;
const BODY_LIMIT = 20000;
// Read by hosts, people, or test runners rather than by the skill's text.
const HOST_FILES = /^(?:LICENSE|NOTICE|THIRD_PARTY|agents\/openai\.yaml|evals\/)/u;
const SKIP = new Set([".git", "node_modules", "__pycache__", ".DS_Store"]);

function listFiles(root, inside = "") {
  return readdirSync(join(root, inside), { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = posix.join(inside, entry.name);
    return statSync(join(root, path)).isDirectory() ? listFiles(root, path) : [path];
  });
}

const readText = (path) => {
  const bytes = readFileSync(path);
  return bytes.includes(0) ? null : bytes.toString("utf8").replace(/^\uFEFF/u, "").replace(/\r\n/gu, "\n");
};

function checkSkill(folder) {
  const found = [];
  const say = (level, text) => found.push({ level, text });
  const root = resolve(folder);
  const entry = join(root, "SKILL.md");
  if (!existsSync(entry)) return { root, files: [], found: [{ level: "ERROR", text: "no SKILL.md in this folder" }] };
  const text = readText(entry) ?? "";
  try {
    const { end } = readSkillFrontmatter(text, "SKILL.md", basename(root));
    const body = [...text.slice(end + 5)].length;
    if (body > BODY_LIMIT) say("LOOK", `SKILL.md body has ${body} characters; past about ${BODY_LIMIT}, the end is lost when Claude Code compacts a long session`);
  } catch (error) {
    if (!error.nextAction) throw error;
    say("ERROR", `${error.message} ${error.nextAction}`);
  }
  const files = listFiles(root);
  const texts = new Map(files.map((path) => [path, readText(join(root, path))]));
  for (const [path, content] of texts) {
    if (content === null || !path.endsWith(".md")) continue;
    const paths = [...content.matchAll(/(?:(?<![\w./<>-])|(?<=[>}]\/))(?:\.\/)?((?:references|scripts|assets|agents)\/[\w./-]*\w)/gu), ...content.matchAll(/\]\((?!\/|\w+:)(?:\.\/)?([\w./-]*\w)(?:#[^)]*)?\)/gu)];
    const named = new Set(paths.map((match) => match[1]));
    for (const target of named) {
      if (!existsSync(join(root, target)) && !existsSync(join(root, dirname(path), target))) say("LOOK", `${path} names ${target}, which is not in the folder`);
    }
  }
  for (const path of files) {
    if (path === "SKILL.md" || HOST_FILES.test(path)) continue;
    const parts = path.split("/");
    // A file counts as named when some other file gives its name, or names the folder that holds it.
    // Code may import it without its extension; in prose that would match an ordinary word.
    const bare = basename(path).replace(/\.\w+$/u, "");
    const names = [basename(path), ...parts.slice(1, -1).map((_, at) => `${parts.slice(0, at + 2).join("/")}`)];
    if (![...texts].some(([other, content]) => other !== path && content !== null && (names.some((name) => content.includes(name)) || (!other.endsWith(".md") && content.includes(bare))))) say("LOOK", `${path} is named nowhere in the skill`);
  }
  return { root, files, texts, found };
}

function compareShared(skills) {
  const names = skills.map(({ root }) => basename(root));
  const label = (root) => (names.filter((name) => name === basename(root)).length > 1 ? root : basename(root));
  const byPath = new Map();
  for (const skill of skills) for (const path of skill.files) {
    // Each skill has its own entry and host files; two copies of one skill must agree on those too.
    const own = path === "SKILL.md" || HOST_FILES.test(path);
    const key = own ? `${basename(skill.root)}/${path}` : path;
    if (!byPath.has(key)) byPath.set(key, { path, holders: [] });
    byPath.get(key).holders.push(skill);
  }
  const found = [];
  let same = 0;
  for (const [, { path, holders }] of [...byPath].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (holders.length < 2) continue;
    const groups = new Map();
    for (const { root } of holders) {
      const hash = createHash("sha256").update(readFileSync(join(root, path))).digest("hex");
      groups.set(hash, [...(groups.get(hash) ?? []), root]);
    }
    if (groups.size === 1) { same += 1; continue; }
    found.push(`${path} differs: ${[...groups.values()].map((roots) => roots.map(label).join(" = ")).join("  |  ")}`);
  }
  return { same, found };
}

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  process.stdout.write(HELP);
  process.exit(args.length ? 0 : 1);
}
const skills = [...new Set(args.map((path) => resolve(path)))].map(checkSkill);
let errors = 0;
for (const { root, files, found } of skills) {
  errors += found.filter(({ level }) => level === "ERROR").length;
  console.log(`${basename(root)}: ${files.length} files, ${found.length ? `${found.length} to see` : "nothing found"}`);
  for (const { level, text } of found) console.log(`  ${level}  ${text}`);
}
if (skills.length > 1) {
  const { same, found } = compareShared(skills);
  console.log(`shared files: ${same} identical, ${found.length} that differ`);
  for (const text of found) console.log(`  LOOK  ${text}`);
}
process.exitCode = errors ? 1 : 0;
