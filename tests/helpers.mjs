import { mkdtemp, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

export const repositoryRoot = resolve(import.meta.dirname, "..");

export async function temporary(t, prefix) {
  const path = await mkdtemp(join(tmpdir(), `skill-rails-${prefix}-`));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

export function runNode(args) {
  const result = spawnSync(process.execPath, args, { cwd: repositoryRoot, encoding: "utf8" });
  let json;
  try { json = JSON.parse(result.stdout.trim().split(/\r?\n/u).at(-1)); } catch { json = null; }
  return { ...result, json };
}
