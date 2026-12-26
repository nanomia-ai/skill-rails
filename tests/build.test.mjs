import test from "node:test";
import assert from "node:assert/strict";
import { appendFile, cp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { canonicalText, sha256 } from "../src/core/canonicalize.mjs";
import { coreCli, fileMap, repositoryRoot, runNode, temporary } from "./helpers.mjs";

const pilotSource = "tests/fixtures/natural-language-pilot/skill-package.json";
const embeddedCoreFiles = [
  "contracts/build-receipt.schema.json",
  "contracts/record-exchange.schema.json",
  "contracts/source-package.schema.json",
  "contracts/target.schema.json",
  "package.json",
  "src/core/build.mjs",
  "src/core/canonicalize.mjs",
  "src/core/check.mjs",
  "src/core/cli.mjs",
  "src/core/errors.mjs",
  "src/core/frontmatter.mjs",
  "src/core/heading-index.mjs",
  "src/core/human-overview.mjs",
  "src/core/inspect.mjs",
  "src/core/paths.mjs",
  "src/core/start-rate.mjs",
  "src/core/validate.mjs",
  "src/runtime/common.mjs",
  "src/runtime/exchange.mjs",
  "src/runtime/initialize-record.mjs",
  "src/runtime/integrity.mjs",
  "src/runtime/record.mjs",
  "src/runtime/run-record.mjs",
];

test("same source builds byte-identical standalone target trees", async (t) => {
  const root = await temporary(t, "double-build");
  const left = coreCli("build", "--source", pilotSource, "--out-root", join(root, "left"));
  const right = coreCli("build", "--source", pilotSource, "--out-root", join(root, "right"));
  assert.equal(left.status, 0, left.stderr || left.stdout);
  assert.equal(right.status, 0, right.stderr || right.stdout);
  const identity = ({ targetId, treeSha256 }) => ({ targetId, treeSha256 });
  assert.deepEqual(left.json.outputs.map(identity), right.json.outputs.map(identity));
  const leftFiles = await fileMap(join(root, "left", "skills", "natural-language-pilot-verify-next"));
  const rightFiles = await fileMap(join(root, "right", "skills", "natural-language-pilot-verify-next"));
  assert.deepEqual([...leftFiles.keys()], [...rightFiles.keys()]);
  for (const [path, bytes] of leftFiles) assert.deepEqual(bytes, rightFiles.get(path), path);
});

test("Product target builds standalone and is source-current", async (t) => {
  const root = await temporary(t, "product-target");
  const target = join(root, "natural-language-pilot-product-next");
  const built = coreCli("build", "--source", pilotSource, "--target", "natural-language-pilot-product-next", "--out", target);
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const checked = coreCli("check", "--source", pilotSource, "--target", "natural-language-pilot-product-next", "--out", target);
  assert.equal(checked.status, 0, checked.stderr || checked.stdout);
  assert.equal(checked.json.artifactIntact, true);
  assert.equal(checked.json.sourceCurrent, true);
  assert.equal(checked.json.packageId, "natural-language-pilot");
  assert.equal(checked.json.packageVersion, "0.0.1");
  assert.equal(checked.json.coreVersion, "2.4.1");
});

test("a Verify-only source change leaves the actual Product target current", async (t) => {
  const root = await temporary(t, "product-verify-currentness");
  const source = join(root, "source");
  await cp(resolve(repositoryRoot, "tests/fixtures/natural-language-pilot"), source, { recursive: true });
  const manifest = join(source, "skill-package.json");
  const product = join(root, "product");
  const verify = join(root, "verify");
  assert.equal(coreCli("build", "--source", manifest, "--target", "natural-language-pilot-product-next", "--out", product).status, 0);
  assert.equal(coreCli("build", "--source", manifest, "--target", "natural-language-pilot-verify-next", "--out", verify).status, 0);

  await appendFile(join(source, "targets", "verify", "entry.md"), "\nChanged Verify-only source.\n");
  const productCheck = coreCli("check", "--source", manifest, "--target", "natural-language-pilot-product-next", "--out", product);
  const verifyCheck = coreCli("check", "--source", manifest, "--target", "natural-language-pilot-verify-next", "--out", verify);
  assert.equal(productCheck.status, 0, productCheck.stderr || productCheck.stdout);
  assert.equal(productCheck.json.sourceCurrent, true);
  assert.equal(verifyCheck.status, 0, verifyCheck.stderr || verifyCheck.stdout);
  assert.equal(verifyCheck.json.sourceCurrent, false);
});

test("authoring target materializes the skill evolution method and a semantic-free deterministic heading index", async (t) => {
  const root = await temporary(t, "evolution-method-index");
  const left = join(root, "left");
  const right = join(root, "right");
  assert.equal(coreCli("build", "--source", "source/skill-package.json", "--target", "skill-rails", "--out", left).status, 0);
  assert.equal(coreCli("build", "--source", "source/skill-package.json", "--target", "skill-rails", "--out", right).status, 0);
  const original = await readFile(resolve(repositoryRoot, "source/modules/skill-evolution-method_ko.md"));
  assert.deepEqual(await readFile(join(left, "references", "skill-evolution-method.md")), original);
  const entry = await readFile(join(left, "SKILL.md"), "utf8");
  assert.match(entry, /smallest complete always-read contract/u);
  assert.match(entry, /does not need the block yet/u);
  assert.match(entry, /Never put apart things that must be judged together/u);
  assert.match(entry, /## Decide what a tool should own/u);
  assert.match(entry, /## Review before you present or build/u);
  assert.match(entry, /actually reads, runs, or writes something it does not declare/u);
  assert.match(entry, /references\/package-parts\.md/u);
  const packageParts = await readFile(join(left, "references", "package-parts.md"), "utf8");
  assert.equal(packageParts, await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/package-parts.md"), "utf8"));
  assert.match(packageParts, /a hand-off those texts do not state is absent/u);
  assert.match(entry, /references\/start-rate\.md/u);
  assert.equal(await readFile(join(left, "references", "start-rate.md"), "utf8"), await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/start-rate.md"), "utf8"));
  // After compaction Claude Code re-attaches an invoked skill's body (frontmatter excluded) under a one-line base-directory header and cuts it past 5,000 tokens, estimated as characters / 4, about 19,900 characters once its truncation notice is counted; 19,600 leaves room for that header.
  const entryBody = entry.slice(entry.indexOf("\n---", 3) + 4);
  assert.ok(entryBody.length <= 19600, `SKILL.md body is ${entryBody.length} characters`);
  assert.match(entry, /references\/tools\.md/u);
  assert.deepEqual(await readFile(join(left, "references", "tools.md")), await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/tools.md")));
  assert.match(entry, /rely on an earlier reading of the source, or on a check or output made from it/u);
  assert.match(entry, /references\/new-package\.md/u);
  assert.match(entry, /references\/build-and-deliver\.md/u);
  assert.deepEqual(await readFile(join(left, "references", "build-and-deliver.md")), await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/build-and-deliver.md")));
  assert.match(await readFile(join(left, "references", "build-and-deliver.md"), "utf8"), /Build and integrity checks prove only the properties they check/u);
  assert.match(entry, /references\/test\.md/u);
  assert.deepEqual(await readFile(join(left, "references", "test.md")), await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/test.md")));
  // start-rate parses tests/tasks.md by these exact fields, so the shape the AI copies must show them.
  assert.match(await readFile(join(left, "references", "test.md"), "utf8"), /Start: named \| unnamed, should start \| unnamed, must not start/u);
  assert.match(entry, /references\/maintenance-docs\.md/u);
  assert.deepEqual(await readFile(join(left, "references", "maintenance-docs.md")), await readFile(resolve(repositoryRoot, "source/targets/skill-rails/references/maintenance-docs.md")));
  assert.deepEqual(await readFile(join(left, "references", "skill-evolution-method.index.json")), await readFile(join(right, "references", "skill-evolution-method.index.json")));
  const index = JSON.parse(await readFile(join(left, "references", "skill-evolution-method.index.json"), "utf8"));
  assert.equal(index.source.sha256, sha256(original));
  assert.equal(index.source.byteLength, original.length);
  assert.deepEqual(index.sections.slice(0, 3).map(({ sectionId, level, parent }) => ({ sectionId, level, parent })), [
    { sectionId: "preamble", level: 1, parent: null },
    { sectionId: "0", level: 2, parent: "preamble" },
    { sectionId: "0.1", level: 3, parent: "0" },
  ]);
  for (const section of index.sections) {
    assert.equal(section.sha256, sha256(original.subarray(section.startByte, section.endByte)));
  }
  const delivered = [...(await fileMap(left)).keys()];
  assert.deepEqual(delivered.filter((path) => !path.startsWith("references/") && !path.startsWith("scripts/skill-rails-cli/")), [".skill-rails-build.json", "SKILL.md"]);

  const embeddedRoot = join(left, "scripts", "skill-rails-cli");
  const embedded = await fileMap(embeddedRoot);
  assert.deepEqual([...embedded.keys()].sort(), embeddedCoreFiles);
  const receipt = JSON.parse(await readFile(join(left, ".skill-rails-build.json"), "utf8"));
  for (const path of embeddedCoreFiles) {
    const canonical = await readFile(resolve(repositoryRoot, path));
    assert.deepEqual(embedded.get(path), canonical, path);
    assert.equal(receipt.artifacts.find((row) => row.path === `scripts/skill-rails-cli/${path}`)?.sha256, sha256(canonical), path);
    assert.equal(receipt.sources.find((row) => row.id === `embedded-core-tooling:scripts/skill-rails-cli/${path}`)?.sha256, sha256(canonical), path);
  }
});

test("generated authoring CLI operates from a separate source project", async (t) => {
  const root = await temporary(t, "embedded-authoring-cli");
  const authoring = join(root, "installed-skill");
  assert.equal(coreCli("build", "--source", "source/skill-package.json", "--target", "skill-rails", "--out", authoring).status, 0);
  const cli = join(authoring, "scripts", "skill-rails-cli", "src", "core", "cli.mjs");
  const helpOutputs = [runNode([cli]), runNode([cli, "help"]), runNode([cli, "--help"])];
  for (const help of helpOutputs) {
    assert.equal(help.status, 0, help.stderr || help.stdout);
    assert.match(help.stdout, /Usage:\s+node <cli\.mjs> <command> \[options\]/u);
    assert.match(help.stdout, /build\s+--source <manifest> --target <target-id> --out <target-dir>/u);
    assert.match(help.stdout, /check\s+--out <target-dir>/u);
    assert.match(help.stdout, /inspect\s+--source <manifest>/u);
    assert.match(help.stdout, /overview --source <manifest>/u);
    assert.match(help.stdout, /task-specific nextAction/u);
  }
  assert.equal(new Set(helpOutputs.map((help) => help.stdout)).size, 1);
  const project = join(root, "ordinary-project");
  await mkdir(join(project, "targets", "tiny"), { recursive: true });
  await writeFile(join(project, "skill-package.json"), JSON.stringify({ schemaVersion: 2, packageId: "tiny-portable-proof", packageVersion: "0.0.1", modules: {}, targets: { tiny: "targets/tiny/target.json" } }));
  await writeFile(join(project, "targets", "tiny", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "tiny-proof", entry: "entry.md", imports: [] }));
  await writeFile(join(project, "targets", "tiny", "entry.md"), "---\nname: tiny-proof\ndescription: Exercise one separate-project build.\n---\n\n# Tiny proof\n");

  const inspected = runNode([cli, "inspect", "--source", "skill-package.json", "--id", "tiny-proof", "--json"], { cwd: project });
  assert.equal(inspected.status, 0, inspected.stderr || inspected.stdout);
  assert.equal(inspected.json.focus.id, "tiny-proof");
  const overview = runNode([cli, "overview", "--source", "skill-package.json"], { cwd: project });
  assert.equal(overview.status, 0, overview.stderr || overview.stdout);
  assert.match(overview.stdout, /# Source graph overview/u);
  const left = runNode([cli, "build", "--source", "skill-package.json", "--target", "tiny-proof", "--out", join(root, "left")], { cwd: project });
  const right = runNode([cli, "build", "--source", "skill-package.json", "--target", "tiny-proof", "--out", join(root, "right")], { cwd: project });
  assert.equal(left.status, 0, left.stderr || left.stdout);
  assert.equal(right.status, 0, right.stderr || right.stdout);
  assert.equal(left.json.outputs[0].treeSha256, right.json.outputs[0].treeSha256);
  const checked = runNode([cli, "check", "--source", "skill-package.json", "--target", "tiny-proof", "--out", join(root, "left")], { cwd: project });
  assert.equal(checked.status, 0, checked.stderr || checked.stdout);
  assert.equal(checked.json.artifactIntact, true);
  assert.equal(checked.json.sourceCurrent, true);
  assert.deepEqual([...(await fileMap(join(root, "left"))).keys()], [".skill-rails-build.json", "SKILL.md"]);
});

test("copied target checks integrity without repository or sibling skill access", async (t) => {
  const root = await temporary(t, "standalone");
  const built = coreCli("build", "--source", pilotSource, "--out-root", join(root, "dist"));
  assert.equal(built.status, 0, built.stdout);
  const sourceTarget = join(root, "dist", "skills", "natural-language-pilot-verify-next");
  const installed = join(root, "install", "natural-language-pilot-verify-next");
  await cp(sourceTarget, installed, { recursive: true });
  const checked = runNode([join(installed, "scripts", "run.mjs"), "check"], { cwd: root });
  assert.equal(checked.status, 0, checked.stdout);
  assert.equal(checked.json.status, "ARTIFACT_INTACT");
  assert.equal(checked.json.packageId, "natural-language-pilot");
  assert.equal(checked.json.packageVersion, "0.0.1");
  assert.equal(checked.json.coreVersion, "2.4.1");
  assert.equal(checked.json.sourceCurrent, null);
  assert.equal(checked.json.remoteLatest, null);
});

test("a record target materializes only its public runtime commands", async (t) => {
  const root = await temporary(t, "record-only-runtime");
  const built = coreCli("build", "--source", pilotSource, "--out-root", root);
  assert.equal(built.status, 0, built.stdout);
  const target = join(root, "skills", "natural-language-pilot-verify-next");
  const files = await fileMap(target);
  assert.equal(files.has("scripts/runtime/initialize-record.mjs"), true);
  assert.equal(files.has("scripts/runtime/record.mjs"), true);
  assert.equal(files.has("scripts/runtime/prepare.mjs"), false);
  assert.equal(files.has("scripts/domain/observer.mjs"), false);
  assert.equal(files.has("config/packet.json"), false);
  assert.equal(files.has("references/fallback.md"), false);
  const result = runNode([join(target, "scripts", "run.mjs"), "prepare", "--project", root]);
  assert.notEqual(result.status, 0);
  assert.equal(result.json.code, "ARGUMENT_INVALID");
  assert.match(result.json.nextAction, /check, initialize, or record/u);
  await rm(join(target, "scripts", "runtime", "initialize-record.mjs"));
  const missingRuntime = runNode([join(target, "scripts", "run.mjs"), "check"]);
  assert.notEqual(missingRuntime.status, 0);
  assert.equal(missingRuntime.json.code, "ARTIFACT_INTEGRITY_FAILED");
});

test("authoring check and installed check distinguish a hand-edited artifact", async (t) => {
  const root = await temporary(t, "modified");
  const built = coreCli("build", "--source", pilotSource, "--out-root", root);
  assert.equal(built.status, 0, built.stdout);
  const target = join(root, "skills", "natural-language-pilot-verify-next");
  await appendFile(join(target, "SKILL.md"), "edited\n");
  const authoring = coreCli("check", "--out", target);
  assert.notEqual(authoring.status, 0);
  assert.equal(authoring.json.code, "GENERATED_ARTIFACT_MODIFIED");
  const installed = runNode([join(target, "scripts", "run.mjs"), "check"]);
  assert.notEqual(installed.status, 0);
  assert.equal(installed.json.code, "ARTIFACT_INTEGRITY_FAILED");
});

test("source freshness is separate from intact installed bytes", async (t) => {
  const root = await temporary(t, "freshness");
  const source = join(root, "source");
  await cp(resolve(repositoryRoot, "tests/fixtures/natural-language-pilot"), source, { recursive: true });
  const manifest = join(source, "skill-package.json");
  const target = join(root, "target");
  assert.equal(coreCli("build", "--source", manifest, "--target", "natural-language-pilot-verify-next", "--out", target).status, 0);
  await appendFile(join(source, "targets", "verify", "entry.md"), "\nChanged canonical source.\n");
  const checked = coreCli("check", "--source", manifest, "--target", "natural-language-pilot-verify-next", "--out", target);
  assert.equal(checked.status, 0, checked.stdout);
  assert.equal(checked.json.artifactIntact, true);
  assert.equal(checked.json.sourceCurrent, false);
  assert.equal(checked.json.remoteLatest, null);
});

test("schema, import, duplicate key, case collision and path escape fail closed", async (t) => {
  const sandbox = await temporary(t, "negative");
  const root = join(sandbox, "package");
  await mkdir(join(root, "modules"), { recursive: true });
  await mkdir(join(root, "targets", "one"), { recursive: true });
  await writeFile(join(root, "modules", "a.md"), "A\n");
  await writeFile(join(root, "targets", "one", "entry.md"), "---\nname: one\ndescription: one target\n---\nBody\n");
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: ["missing"] }));
  const manifest = join(root, "skill-package.json");
  await writeFile(manifest, '{"schemaVersion":2,"packageId":"p","packageVersion":"1","modules":{"A":"modules/a.md","a":"modules/a.md"},"targets":{"one":"targets/one/target.json"}}');
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "CASE_COLLISION");
  await writeFile(manifest, '{"schemaVersion":2,"packageId":"p","packageVersion":"1","modules":{"a":"modules/a.md","a":"modules/a.md"},"targets":{"one":"targets/one/target.json"}}');
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "JSON_KEY_COLLISION");
  await writeFile(manifest, JSON.stringify({ schemaVersion: 1, packageId: "p", packageVersion: "1", modules: {}, targets: { one: "targets/one/target.json" } }));
  const oldSource = coreCli("inspect", "--source", manifest, "--id", "p", "--json").json;
  assert.equal(oldSource.code, "UNSUPPORTED_VERSION");
  assert.match(oldSource.nextAction, /schemaVersion 2.*delete each target's mode.*one record object/u);
  await writeFile(manifest, JSON.stringify({ schemaVersion: 2, packageId: "p", packageVersion: "1", modules: { a: "modules/a.md" }, targets: { one: "targets/one/target.json" } }));
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "IMPORT_MISSING");
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: [], headingIndex: "a" }));
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "HEADING_INDEX_UNDECLARED");
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: [], embeddedCoreTooling: "other-cli" }));
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "SCHEMA_INVALID");
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: "a" }));
  assert.ok(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.details.includes("$.imports must be array"));
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "../../../outside.md", imports: [] }));
  await writeFile(join(sandbox, "outside.md"), "outside\n");
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "PATH_OUTSIDE_ROOT");
});

test("the build refuses a frontmatter name or description that hosts would skip or reject", async (t) => {
  const root = await temporary(t, "frontmatter");
  await mkdir(join(root, "targets", "one"), { recursive: true });
  await writeFile(join(root, "skill-package.json"), JSON.stringify({ schemaVersion: 2, packageId: "p", packageVersion: "1", modules: {}, targets: { one: "targets/one/target.json" } }));
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: [] }));
  const build = async (frontmatter) => {
    await writeFile(join(root, "targets", "one", "entry.md"), `---\n${frontmatter}\n---\nBody\n`);
    return coreCli("build", "--source", join(root, "skill-package.json"), "--target", "one", "--out", join(root, "out")).json;
  };
  for (const [frontmatter, message] of [
    ["name: other\ndescription: d", /name is "other", but its target is one/u],
    ["description: d", /name is missing/u],
    ["name: one", /no description/u],
    [`name: one\ndescription: ${"x".repeat(1025)}`, /1025 characters; hosts accept at most 1024/u],
    ["name: one\ndescription: \"unclosed", /not a text value/u],
    ["name: one\ndescription: \"ok\" garbage", /not a text value/u],
    ["name: one\ndescription: false", /not a text value/u],
    ["name: one\ndescription: [a, b]", /not a text value/u],
    ["name: one\ndescription:\n  - item", /not a text value/u],
    ["name: one\ndescription: Use when: asked", /not a text value/u],
    ["name: one\ndescription: \"\\q\"", /not a text value/u],
    ["name: one\ndescription: okay\n'description': false", /not a text value/u],
    ["name: one\ndescription: alpha # note\n  beta", /not a text value/u],
    [`name: one\ndescription: "${"a".repeat(1022)}\n\n\n  b"`, /1025 characters/u],
    ["name: one\ndescription: \"  \"", /no description/u],
    [`name: one\ndescription: | # long\n  ${"x".repeat(1030)}`, /1030 characters/u],
  ]) {
    const result = await build(frontmatter);
    assert.equal(result.code, "ENTRY_INVALID", frontmatter);
    assert.match(result.message, message);
  }
  assert.equal((await build(`name: 'one'\ndescription: >-\n  ${"x".repeat(600)}\n  ${"y".repeat(400)}\nlicense: MIT`)).status, "BUILT");
  assert.equal((await build("name: one\ndescription: Files > 10 MB, compared with a < b # note")).status, "BUILT");
  assert.equal((await build("name: one\ndescription: Use for \"make a deck about <file>\" requests")).status, "BUILT");
  assert.equal((await build("name: one\ndescription: 2026-11-10 report builder")).status, "BUILT");
  assert.equal((await build("name: one\ndescription:\n  \"Solve problems with\n  adversarial checks\"")).status, "BUILT");
});

test("a target-owned reference is delivered beside imported modules and keeps one owner", async (t) => {
  const root = await temporary(t, "target-reference");
  await mkdir(join(root, "modules"), { recursive: true });
  await mkdir(join(root, "targets", "one"), { recursive: true });
  await mkdir(join(root, "targets", "two"), { recursive: true });
  await writeFile(join(root, "modules", "shared.md"), "Shared\n");
  await writeFile(join(root, "targets", "one", "closure.md"), "Closure detail\n");
  await writeFile(join(root, "targets", "one", "notes.txt"), "not prose\n");
  for (const id of ["one", "two"]) await writeFile(join(root, "targets", id, "entry.md"), `---\nname: ${id}\ndescription: ${id} target\n---\nBody\n`);
  const manifest = join(root, "skill-package.json");
  await writeFile(manifest, JSON.stringify({ schemaVersion: 2, packageId: "p", packageVersion: "1", modules: { shared: "modules/shared.md" }, targets: { one: "targets/one/target.json", two: "targets/two/target.json" } }));
  const setTargets = async (one, two = {}) => {
    await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "entry.md", imports: ["shared"], ...one }));
    await writeFile(join(root, "targets", "two", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "two", entry: "entry.md", imports: ["shared"], ...two }));
  };

  await setTargets({ references: ["closure.md"] });
  const out = join(root, "dist");
  assert.equal(coreCli("build", "--source", manifest, "--out-root", out).status, 0);
  assert.equal(await readFile(join(out, "skills", "one", "references", "closure.md"), "utf8"), "Closure detail\n");
  assert.deepEqual([...(await fileMap(join(out, "skills", "one"))).keys()].sort(), [".skill-rails-build.json", "SKILL.md", "references/closure.md", "references/shared.md"]);
  assert.deepEqual([...(await fileMap(join(out, "skills", "two"))).keys()].sort(), [".skill-rails-build.json", "SKILL.md", "references/shared.md"]);
  const receipt = JSON.parse(await readFile(join(out, "skills", "one", ".skill-rails-build.json"), "utf8"));
  assert.equal(receipt.sources.find((row) => row.id === "reference:closure.md")?.path, "targets/one/closure.md");
  const byPath = coreCli("inspect", "--source", manifest, "--path", "targets/one/closure.md", "--json");
  assert.equal(byPath.json.focus.id, "one");
  assert.ok(byPath.json.artifacts.some((row) => row.path === "references/closure.md"));

  await setTargets({ references: ["notes.txt"] });
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "REFERENCE_INVALID");
  await setTargets({ references: ["../../modules/shared.md"] });
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "REFERENCE_COLLISION");
  await setTargets({ references: ["closure.md"] }, { references: ["../one/closure.md"] });
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "REFERENCE_COLLISION");
  await writeFile(join(root, "targets", "one", "Shared.md"), "Clash\n");
  await setTargets({ references: ["Shared.md"] });
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "CASE_COLLISION");
  await writeFile(join(root, "targets", "one", "shared.md"), "Clash\n");
  await setTargets({ references: ["shared.md"] });
  assert.equal(coreCli("inspect", "--source", manifest, "--id", "p", "--json").json.code, "REFERENCE_COLLISION");
});

test("a record object is all-or-nothing and old mode fields are rejected", async (t) => {
  const root = await temporary(t, "record-shape");
  await cp(resolve(repositoryRoot, "tests", "fixtures", "natural-language-pilot"), root, { recursive: true });
  const targetPath = join(root, "targets", "verify", "target.json");
  const original = JSON.parse(await readFile(targetPath, "utf8"));
  const { renderer, ...partial } = original.record;
  for (const [name, target] of [
    ["partial", { ...original, record: partial }],
    ["observer", { ...original, record: { ...original.record, observer: "renderer.mjs" } }],
    ["mode", { ...original, mode: "record-only" }],
  ]) {
    await writeFile(targetPath, JSON.stringify(target));
    const result = coreCli("build", "--source", join(root, "skill-package.json"), "--out-root", join(root, name));
    assert.notEqual(result.status, 0, name);
    assert.equal(result.json.code, "SCHEMA_INVALID", name);
  }
});

test("a symlink or junction escape is rejected when the host permits it", async (t) => {
  const root = await temporary(t, "symlink");
  const outside = await temporary(t, "outside");
  await writeFile(join(outside, "entry.md"), "---\nname: one\ndescription: one target\n---\nBody\n");
  await mkdir(join(root, "targets", "one"), { recursive: true });
  try { await symlink(outside, join(root, "targets", "one", "linked"), "junction"); }
  catch (error) { if (["EPERM", "ENOTSUP"].includes(error?.code)) return t.skip(`host cannot create junction: ${error.code}`); throw error; }
  await writeFile(join(root, "targets", "one", "target.json"), JSON.stringify({ schemaVersion: 2, targetId: "one", entry: "linked/entry.md", imports: [] }));
  await writeFile(join(root, "skill-package.json"), JSON.stringify({ schemaVersion: 2, packageId: "p", packageVersion: "1", modules: {}, targets: { one: "targets/one/target.json" } }));
  const result = coreCli("inspect", "--source", join(root, "skill-package.json"), "--id", "one", "--json");
  assert.notEqual(result.status, 0);
  assert.equal(result.json.code, "PATH_OUTSIDE_ROOT");
});
