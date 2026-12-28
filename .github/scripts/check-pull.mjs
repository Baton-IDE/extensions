#!/usr/bin/env node
// Checks what a pull request changes: versions, publishers and index.json. Writes a summary for the reviewer.
// Whether each extension is valid is up to build-index.mjs.
// Usage: PR_AUTHOR=<login> [PR_TRUSTED=true] node .github/scripts/check-pull.mjs <folder before> <folder after>

import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex } from "./build-index.mjs";

const read = (root) => readFile(path.join(root, "index.json"), "utf8").catch(() => "");

function isNewer(version, before) {
  const [a, b] = [version, before].map((text) => text.split(".").map(Number));
  const at = a.findIndex((part, i) => part !== b[i]);
  return at >= 0 && a[at] > b[at];
}

/** What a manifest says, as inline code that can't get out of a table's cell. */
const inline = (value) => `\`${String(value).replace(/[`|\s]+/g, " ")}\``;

function describePermissions(entry, before) {
  const words = (permissions = {}) => Object.entries(permissions).map(([name, value]) => (value === true ? name : `${name}: ${value.join(", ")}`));
  const [now, old] = [words(entry.permissions), words(before?.permissions)];
  const list = [
    ...now.map((one) => (before && !old.includes(one) ? `**new** ${inline(one)}` : inline(one))),
    ...old.filter((one) => !now.includes(one)).map((one) => `~~${inline(one)}~~`),
  ];
  return list.join("<br>") || "none";
}

/**
 * `author` is the GitHub login of who opened the pull request; `trusted` ones can push to this repository themselves.
 */
export async function checkPull(beforeRoot, afterRoot, { author, trusted = false }) {
  const [before, after] = await Promise.all([beforeRoot, afterRoot].map((root) => buildIndex(root, { check: true })));
  const old = new Map(before.extensions.map((entry) => [entry.id, entry]));
  const isAuthor = (name) => name?.toLowerCase() === author.toLowerCase();
  const errors = [];
  const notes = [];
  const rows = [];

  if (!trusted && (await read(beforeRoot)) !== (await read(afterRoot))) {
    errors.push("Leave index.json out of the pull request: it is updated automatically.");
  }
  for (const entry of after.extensions) {
    const was = old.get(entry.id);
    old.delete(entry.id);
    if (was && JSON.stringify(was.files) === JSON.stringify(entry.files)) continue;

    if (was && !isNewer(entry.version, was.version)) {
      errors.push(`${entry.id}: raise version in extension.json (it is ${entry.version}, and was ${was.version}).`);
    }
    if (!trusted && entry.publisher !== undefined && entry.publisher !== was?.publisher && !isAuthor(entry.publisher)) {
      errors.push(`${entry.id}: publisher must be your GitHub name, "${author}" (it is ${JSON.stringify(entry.publisher)}).`);
    }
    if (entry.kinds.includes("code")) {
      notes.push(`${inline(entry.id)} runs code: read all of it and try it before merging.`);
      if (was && !isAuthor(was.publisher)) notes.push(`${inline(entry.id)} is published by ${inline(was.publisher)}, not by ${inline(author)}.`);
    }
    const version = was ? `${was.version} → ${entry.version}` : `${entry.version} (new)`;
    rows.push(`| ${inline(entry.id)} | ${version} | ${inline(entry.publisher ?? "-")} | ${entry.kinds.join(", ")} | ${describePermissions(entry, was)} |`);
  }
  for (const id of old.keys()) {
    if (trusted) notes.push(`${inline(id)} is removed.`);
    else errors.push(`${id}: extensions can't be removed in a pull request. Open an issue instead.`);
  }

  const table = rows.length > 0 ? ["| Extension | Version | Publisher | Kinds | Permissions |", "| --- | --- | --- | --- | --- |", ...rows] : ["No extension changed."];
  return { errors, summary: ["## Extensions in this pull request", "", ...table, "", ...notes.map((note) => `- ${note}`), ""].join("\n") };
}

async function main() {
  const [before, after] = process.argv.slice(2);
  const author = process.env.PR_AUTHOR;
  if (!before || !after || !author) throw new Error("usage: PR_AUTHOR=<login> check-pull.mjs <folder before> <folder after>");
  const { errors, summary } = await checkPull(before, after, { author, trusted: process.env.PR_TRUSTED === "true" });
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
  for (const error of errors) console.error(`check-pull: ${error}`);
  if (errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`check-pull: ${error.message}`);
    process.exit(1);
  });
}
