import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { checkPull } from "./check-pull.mjs";

const theme = (changes) => ({
  id: "theme-a",
  name: "A",
  version: "1.9.0",
  publisher: "baton",
  contributes: { themes: [{ id: "a", name: "A", type: "dark", colors: { bg: "#000000" } }] },
  ...changes,
});
const db = ({ permissions, ...changes } = {}) => ({
  id: "db",
  name: "DB",
  version: "1.0.0",
  publisher: "Some-One",
  license: "MIT",
  homepage: "https://github.com/some-one/db",
  contributes: { code: { api: 1, main: "main.js", permissions: permissions ?? { socket: ["localhost:*"] } } },
  ...changes,
});

/** Checks the change from the extensions `before` to `after`. */
async function check(before, after, { author = "some-one", trusted, index = "" } = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), "baton-check-pull-"));
  try {
    for (const [name, list] of Object.entries({ before, after })) {
      await mkdir(path.join(root, name));
      await writeFile(path.join(root, name, "index.json"), name === "after" ? index : "");
      for (const manifest of list) {
        const dir = path.join(root, name, manifest.id);
        await mkdir(dir);
        await writeFile(path.join(dir, "extension.json"), JSON.stringify(manifest));
        await writeFile(path.join(dir, "main.js"), "// Nothing yet.\n");
      }
    }
    return await checkPull(path.join(root, "before"), path.join(root, "after"), { author, trusted });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

describe("check-pull", () => {
  it("takes a new extension of its author, and shows what it may do", async () => {
    const { errors, summary } = await check([theme()], [theme(), db()]);
    assert.deepEqual(errors, []);
    assert.match(summary, /\| `db` \| 1\.0\.0 \(new\) \| `Some-One` \| code \| `socket: localhost:\*` \|/);
    assert.match(summary, /`db` runs code/);
    assert.doesNotMatch(summary, /theme-a/);
  });

  it("wants a higher version for every change", async () => {
    for (const version of ["1.9.0", "1.8.9", "0.10.0"]) {
      const { errors } = await check([theme()], [theme({ name: "B", version })]);
      assert.equal(errors.length, 1, version);
      assert.match(errors[0], /raise version/);
    }
    assert.deepEqual((await check([theme()], [theme({ version: "1.10.0" })])).errors, []);
  });

  it("lets nobody publish in another's name", async () => {
    for (const [before, after] of [
      [[], [db({ publisher: "baton" })]],
      [[db()], [db({ version: "1.0.1", publisher: "other" })]],
    ]) {
      assert.match((await check(before, after)).errors[0], /publisher must be your GitHub name, "some-one"/);
      assert.deepEqual((await check(before, after, { trusted: true })).errors, []);
    }
    // A fix by somebody else is fine, but the reviewer hears of it.
    const { errors, summary } = await check([db()], [db({ version: "1.0.1" })], { author: "helper" });
    assert.deepEqual(errors, []);
    assert.match(summary, /published by `Some-One`, not by `helper`/);
  });

  it("marks changed permissions", async () => {
    const after = db({ version: "1.1.0", permissions: { secrets: true } });
    const { summary } = await check([db()], [after]);
    assert.match(summary, /\*\*new\*\* `secrets`<br>~~`socket: localhost:\*`~~/);
  });

  it("refuses index.json and removed extensions, except from maintainers", async () => {
    const { errors } = await check([theme()], [], { index: "{}" });
    assert.deepEqual(errors.map((error) => error.split(" ")[0]), ["Leave", "theme-a:"]);
    assert.deepEqual((await check([theme()], [], { index: "{}", trusted: true })).errors, []);
  });

  it("keeps what a manifest says inside its cell", async () => {
    const { summary } = await check([], [theme({ publisher: "a` | <b>\n## x" })], { trusted: true });
    assert.match(summary, /\| `a <b> ## x` \|/);
  });
});
