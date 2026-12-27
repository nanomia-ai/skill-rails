import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { runNode, temporary } from "./helpers.mjs";

const check = (...folders) => runNode(["skills/skill-rails/scripts/check-skill.mjs", ...folders]);

async function skill(root, name, files = {}, description = "Total receipts.") {
  const all = { "SKILL.md": `---\nname: ${name}\ndescription: ${description}\n---\n# ${name}\nOpen \`references/form.md\` first.\n`, "references/form.md": "# Form\n", ...files };
  for (const [path, text] of Object.entries(all)) {
    if (text === null) continue;
    await mkdir(dirname(join(root, name, path)), { recursive: true });
    await writeFile(join(root, name, path), text);
  }
  return join(root, name);
}

test("a sound skill passes, and what a host would refuse fails", async (t) => {
  const root = await temporary(t, "check");
  const sound = check(await skill(root, "sound"));
  assert.equal(sound.status, 0, sound.stdout);
  assert.match(sound.stdout, /sound: 2 files, nothing found/u);

  const colon = check(await skill(root, "colon", {}, "Use for: receipts"));
  assert.equal(colon.status, 1);
  assert.match(colon.stdout, /ERROR .*not a text value/u);
  const long = check(await skill(root, "long", {}, "a".repeat(1025)));
  assert.match(long.stdout, /ERROR .*1025 characters/u);
  const renamed = await skill(root, "renamed", { "SKILL.md": "---\nname: other\ndescription: Text.\n---\nreferences/form.md\n" });
  assert.match(check(renamed).stdout, /ERROR .*its folder is renamed/u);
  assert.match(check(join(root, "nowhere")).stdout, /ERROR .*no SKILL\.md/u);
});

test("missing and unmentioned files are pointed out without failing", async (t) => {
  const root = await temporary(t, "check-paths");
  const result = check(await skill(root, "demo", { "references/form.md": null, "scripts/total.mjs": "", "agents/openai.yaml": "" }));
  assert.equal(result.status, 0);
  assert.match(result.stdout, /LOOK {2}SKILL\.md names references\/form\.md, which is not in the folder/u);
  assert.match(result.stdout, /LOOK {2}scripts\/total\.mjs is named nowhere/u);
  assert.doesNotMatch(result.stdout, /openai/u);

  // A command that starts at a placeholder still names a file, and an ordinary word does not.
  const hidden = check(await skill(root, "hidden", {
    "SKILL.md": "---\nname: hidden\ndescription: Text.\n---\nHandle refunds with care.\nRun `python <skill-root>/scripts/gone.py`, then `node ${CLAUDE_SKILL_DIR}/scripts/total.mjs`.\nreferences/form.md\n",
    "references/refunds.md": "# Refunds\n", "scripts/total.mjs": 'import "./csv.mjs";\n', "scripts/csv.mjs": "",
  }));
  assert.match(hidden.stdout, /hidden: 5 files, 2 to see/u);
  assert.match(hidden.stdout, /SKILL\.md names scripts\/gone\.py/u);
  assert.match(hidden.stdout, /references\/refunds\.md is named nowhere/u);
});

test("copies at the same path that differ are found, short ones included", async (t) => {
  const root = await temporary(t, "check-shared");
  const prices = (value) => JSON.stringify({ base: value });
  const body = ["The first shared rule of this contract.", "The second shared rule of this contract.", "The third shared rule of this contract."];
  const text = (lines) => `${lines.join("\n")}\n`;
  const one = await skill(root, "one", { "references/form.md": text(body), "data/prices.json": prices(10000) });
  const two = await skill(root, "two", { "references/form.md": text(body), "data/prices.json": prices(12000) });
  assert.match(check(one, two).stdout, /shared files: 1 identical, 1 that differ\n {2}LOOK {2}data\/prices\.json differs/u);
  await writeFile(join(two, "references", "form.md"), text([...body.slice(0, 2), "The third rule, changed by hand in one copy."]));
  assert.match(check(one, two).stdout, /LOOK {2}references\/form\.md differs: one {2}\| {2}two/u);

  // Two copies of one skill are compared with their entry, which different skills never share.
  const installed = await skill(join(root, "installed"), "one", { "references/form.md": text(body), "data/prices.json": prices(10000) });
  assert.match(check(one, installed).stdout, /shared files: 3 identical, 0 that differ/u);
  await writeFile(join(installed, "SKILL.md"), "---\nname: one\ndescription: Total receipts.\n---\nreferences/form.md data/prices.json\n");
  assert.match(check(one, installed).stdout, /LOOK {2}SKILL\.md differs: .*one {2}\| {2}.*installed/u);
});
