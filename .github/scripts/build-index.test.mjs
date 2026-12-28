import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import {
  buildIndex,
  keywordsFor,
  kindsFor,
  validateCodeSpec,
  validateCommands,
  validateFileIconsData,
  validateFileIconSvg,
  validateLanguageServer,
  validateReadableJs,
  validateTranslationData,
  validateViews,
} from "./build-index.mjs";

const GOOD_HASH = "a".repeat(64);

const baseServer = () => ({
  id: "rust-analyzer",
  name: "rust-analyzer",
  languages: [{ id: "rust", extensions: [".rs"] }],
  rootMarkers: ["Cargo.toml"],
  command: { program: "rust-analyzer", args: [] },
});

async function withTempDir(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "baton-ext-index-"));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function writeJson(filePath, value) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

describe("build-index languageServers", () => {
  it("accepts valid download, npm, go, and system-only specs", () => {
    assert.doesNotThrow(() =>
      validateLanguageServer("lang-rust", 0, {
        ...baseServer(),
        install: {
          download: {
            version: "2026-04-06",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 1024,
                archive: "gz",
                bin: "rust-analyzer",
                args: ["--flag={dir}/x", "{cache}/data"],
              },
            },
          },
        },
      }),
    );

    assert.doesNotThrow(() =>
      validateLanguageServer("lang-ts", 0, {
        ...baseServer(),
        id: "ts-ls",
        install: {
          npm: {
            packages: { "@scope/ts-ls": "4.3.3-beta.1", typescript: "5.8.3" },
            bin: "typescript-language-server",
          },
        },
      }),
    );

    assert.doesNotThrow(() =>
      validateLanguageServer("lang-go", 0, {
        ...baseServer(),
        id: "gopls",
        install: {
          go: { module: "golang.org/x/tools/gopls", version: "v0.18.1", bin: "gopls" },
        },
      }),
    );

    assert.doesNotThrow(() => validateLanguageServer("lang-sys", 0, baseServer()));
  });

  it("rejects invalid pins, non-https URLs, bad sha256, unknown platforms, and unsafe paths", () => {
    const badCases = [
      { ...baseServer(), id: "BadId" },
      { ...baseServer(), command: { program: "/usr/bin/rust-analyzer" } },
      { ...baseServer(), command: { program: "-flag" } },
      { ...baseServer(), languages: [{ id: "rust", extensions: ["rs"] }] },
      {
        ...baseServer(),
        install: { npm: { packages: { typescript: "^5.8.3" }, bin: "tsc" } },
      },
      {
        ...baseServer(),
        install: { npm: { packages: { typescript: "latest" }, bin: "tsc" } },
      },
      {
        ...baseServer(),
        install: { go: { module: "golang.org/x/tools/gopls", version: "0.18.1", bin: "gopls" } },
      },
      {
        ...baseServer(),
        install: { go: { module: "-bad/mod", version: "v0.18.1", bin: "gopls" } },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "http://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "ra",
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "freebsd-x86_64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "ra",
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: "deadbeef",
                size: 10,
                archive: "gz",
                bin: "ra",
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "../escape",
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "ra",
                args: Array.from({ length: 65 }, () => "a"),
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "ra",
                args: ["x".repeat(1025)],
              },
            },
          },
        },
      },
      {
        ...baseServer(),
        install: {
          download: {
            version: "1.0.0",
            targets: {
              "macos-aarch64": {
                url: "https://example.com/ra.gz",
                sha256: GOOD_HASH,
                size: 10,
                archive: "gz",
                bin: "ra",
                args: ["bad\0arg"],
              },
            },
          },
        },
      },
    ];
    for (const spec of badCases) {
      assert.throws(() => validateLanguageServer("ext", 0, spec));
    }
  });

  it("includes languageServer ids, names, language ids, extensions, and filenames in keywords", () => {
    const kw = keywordsFor(undefined, undefined, [
      {
        id: "ts-ls",
        name: "TypeScript Language Server",
        languages: [
          { id: "typescript", extensions: [".ts", ".tsx"], filenames: ["tsconfig.json"] },
        ],
      },
    ]);
    assert.deepEqual(kw, ["ts-ls", "TypeScript Language Server", "typescript", ".ts", ".tsx", "tsconfig.json"]);
  });
});

describe("build-index fileIcons", () => {
  const safeSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="url(#g)" d="M0 0h24v24H0z"/><use href="#g"/></svg>';

  it("accepts valid icons data with light overrides and local fragment refs", () => {
    assert.doesNotThrow(() =>
      validateFileIconsData(
        {
          icons: { file: safeSvg, rs: safeSvg, rsLight: safeSvg, folder: safeSvg, folderOpen: safeSvg },
          file: "file",
          folder: "folder",
          folderOpen: "folderOpen",
          fileNames: { "cargo.toml": "rs" },
          fileExtensions: { rs: "rs", "d.ts": "rs" },
          folderNames: { src: "folder" },
          folderNamesOpen: { src: "folderOpen" },
          light: {
            fileExtensions: { rs: "rsLight" },
          },
        },
        "icons-test",
      ),
    );
  });

  it("rejects unsafe SVGs and oversized SVGs", () => {
    const unsafe = [
      "",
      "<div>not svg</div>",
      "<svg><script>alert(1)</script></svg>",
      '<svg><image href="#x"/></svg>',
      "<svg><foreignObject/></svg>",
      "<!DOCTYPE svg><svg/>",
      '<!ENTITY x "y"><svg/>',
      "<svg><style>@import url(#a);</style></svg>",
      '<svg><path fill="url(https://evil.test/x)"/></svg>',
      "<svg><path fill=\"url('data:image/png;base64,AA')\"/></svg>",
      '<svg><use href="https://evil.test/x.svg#a"/></svg>',
      '<svg><use xlink:href="javascript:alert(1)"/></svg>',
      `<svg>${"a".repeat(65 * 1024)}</svg>`,
    ];
    for (const svg of unsafe) {
      assert.throws(() => validateFileIconSvg(svg, "test"));
    }
  });

  it("rejects missing icon refs, uppercase keys, and leading dots in fileExtensions", () => {
    const base = { icons: { ok: safeSvg } };
    assert.throws(() => validateFileIconsData({ ...base, file: "missing" }, "t"));
    assert.throws(() => validateFileIconsData({ ...base, fileNames: { "Cargo.toml": "ok" } }, "t"));
    assert.throws(() => validateFileIconsData({ ...base, fileExtensions: { ".rs": "ok" } }, "t"));
    assert.throws(() => validateFileIconsData({ ...base, fileExtensions: { rs: "missing" } }, "t"));
    assert.throws(() => validateFileIconsData({ ...base, light: { folderNames: { SRC: "ok" } } }, "t"));
  });

  it("adds icons and 아이콘 keywords for fileIcons", () => {
    const kw = keywordsFor(undefined, undefined, undefined, [{ id: "material", name: "Material Icons", path: "icons.json" }]);
    assert.deepEqual(kw, ["icons", "아이콘", "material", "Material Icons"]);
  });
});

describe("build-index code extensions", () => {
  it("accepts valid code, views, and commands and lists their kinds", () => {
    assert.doesNotThrow(() => validateCodeSpec("todo-ext", { api: 1, main: "dist/main.js" }));
    assert.doesNotThrow(() =>
      validateViews("todo-ext", [
        { id: "todos", title: "TODO", icon: "list-checks" },
        { id: "detail.1", title: "상세", place: "tab" },
      ]),
    );
    assert.doesNotThrow(() =>
      validateCommands("todo-ext", [
        { id: "todos.refresh", title: "새로고침" },
        { id: "todos_clear", title: "비우기" },
      ]),
    );

    assert.deepEqual(
      kindsFor({
        code: { api: 1, main: "main.js" },
        views: [{ id: "todos", title: "TODO" }],
        commands: [{ id: "todos.refresh", title: "새로고침" }],
      }),
      ["code", "commands", "views"],
    );
    assert.deepEqual(kindsFor({ code: { api: 1, main: "main.js" }, views: [] }), ["code"]);
  });

  it("rejects unsupported api, bad main paths, invalid or duplicate ids, bad places, and excess counts", () => {
    for (const bad of [
      { api: 0, main: "main.js" },
      { api: 2, main: "main.js" },
      { api: 1, main: "../escape.js" },
      { api: 1, main: "/abs.js" },
      { api: 1 },
    ]) {
      assert.throws(() => validateCodeSpec("todo-ext", bad));
    }
    for (const badId of ["", "a/b", "한글", "a b", "a".repeat(65)]) {
      assert.throws(() => validateViews("todo-ext", [{ id: badId, title: "x" }]));
      assert.throws(() => validateCommands("todo-ext", [{ id: badId, title: "x" }]));
    }
    assert.throws(() => validateViews("todo-ext", [{ id: "a", title: "1" }, { id: "a", title: "2" }]));
    assert.throws(() => validateCommands("todo-ext", [{ id: "a", title: "1" }, { id: "a", title: "2" }]));
    assert.throws(() => validateViews("todo-ext", [{ id: "a", title: "1", place: "panel" }]));
    assert.throws(() =>
      validateViews(
        "todo-ext",
        Array.from({ length: 17 }, (_, i) => ({ id: `v${i}`, title: `V${i}` })),
      ),
    );
    assert.throws(() =>
      validateCommands(
        "todo-ext",
        Array.from({ length: 101 }, (_, i) => ({ id: `c${i}`, title: `C${i}` })),
      ),
    );
  });

  it("checks JavaScript readability against max and average line lengths", () => {
    assert.doesNotThrow(() =>
      validateReadableJs("export function run() {\n  return 1;\n}\n", "todo-ext/main.js"),
    );

    // One long line at the 2000-char limit with short surrounding lines stays under both limits.
    const filler = Array.from({ length: 15 }, () => "const x = 1;").join("\n");
    assert.doesNotThrow(() =>
      validateReadableJs(`${filler}\n// ${"a".repeat(1997)}\n`, "todo-ext/main.js"),
    );

    // Any line longer than 2000 characters is rejected.
    assert.throws(
      () => validateReadableJs(`${filler}\n// ${"a".repeat(1998)}\n`, "todo-ext/main.js"),
      /minified code isn't accepted/i,
    );

    // Average non-empty line > 200 characters is rejected, even when padded with blank lines.
    const dense = `${"x".repeat(201)}\n\n   \n${"y".repeat(201)}\n`;
    assert.throws(
      () => validateReadableJs(dense, "todo-ext/main.js"),
      /minified code isn't accepted/i,
    );
  });

  it("refuses contributes.code unless ALLOW_CODE=1, and enforces https homepage and readable JS", async () => {
    await withTempDir(async (root) => {
      const extDir = path.join(root, "todo-ext");
      const baseManifest = {
        id: "todo-ext",
        name: "TODO",
        version: "1.0.0",
        homepage: "https://github.com/example/todo-ext",
        contributes: {
          code: { api: 1, main: "main.js" },
          views: [{ id: "todos", title: "TODO" }],
        },
      };
      await writeJson(path.join(extDir, "extension.json"), baseManifest);
      await writeFile(path.join(extDir, "main.js"), 'baton.commands.on("refresh", () => {});\n');

      const prevAllowCode = process.env.ALLOW_CODE;
      try {
        delete process.env.ALLOW_CODE;
        await assert.rejects(
          () => buildIndex(root, { check: true }),
          /todo-ext.*aren't open for submission yet/i,
        );

        process.env.ALLOW_CODE = "1";
        const ok = await buildIndex(root, { check: true });
        assert.equal(ok.extensions.length, 1);
        assert.deepEqual(ok.extensions[0].kinds, ["code", "views"]);

        // What it asks for is listed, so that the app can show it before the download.
        assert.equal("permissions" in ok.extensions[0], false);
        const withPermissions = (permissions) =>
          writeJson(path.join(extDir, "extension.json"), {
            ...baseManifest,
            contributes: { ...baseManifest.contributes, code: { ...baseManifest.contributes.code, permissions } },
          });
        const permissions = {
          "files.read": ["**/*.rs"],
          "git.read": true,
          server: true,
          background: true,
          ipc: ["discord"],
          http: ["https://api.github.com", "https://*.a.b:*", "http://localhost:*", "http://[::1]:3000", "ask"],
          socket: ["db.example.com:5432", "localhost:*", "*.example.com:5432", "[::1]:80", "ask"],
          secrets: true,
        };
        await withPermissions(permissions);
        const asking = await buildIndex(root, { check: true });
        assert.deepEqual(asking.extensions[0].permissions, permissions);
        for (const wrong of [
          { socket: true },
          ...[true, [], ["docker"], ["ask"]].map((ipc) => ({ ipc })),
          { http: "ask" },
          ...["a.b", "*:1", "*.com:1", "*.127.0.0.1:1", "A.b:1", "a.b:0", "a.b:01", "a.b:70000", "tcp://a.b:1", "a.b:1/", "::1:1", "127.1:1", "a.b:1:*"].map((one) => ({ socket: [one] })),
          ...["*", "https://*", "https://*.com", "https://a.b/", "https://A.b", "https://a.b:443", "https://a.b:1:*", "https://u@a.b", "ftp://a.b", "https://*.127.0.0.1", "http://127.1"].map((one) => ({ http: [one] })),
          { "git.read": "yes" },
          { "files.read": [] },
          { "files.read": ["../x"] },
          { "files.write": ["/etc"] },
          { "files.write": ["a\\b"] },
        ]) {
          await withPermissions(wrong);
          await assert.rejects(() => buildIndex(root, { check: true }), /todo-ext.*permission/i);
        }

        // Missing or non-https homepage is rejected.
        const { homepage: _removed, ...noHomepage } = baseManifest;
        await writeJson(path.join(extDir, "extension.json"), noHomepage);
        await assert.rejects(() => buildIndex(root, { check: true }), /todo-ext.*https/i);

        await writeJson(path.join(extDir, "extension.json"), {
          ...baseManifest,
          homepage: "http://example.com/todo-ext",
        });
        await assert.rejects(() => buildIndex(root, { check: true }), /todo-ext.*https/i);

        // Restore valid manifest, then put minified JS in a helper file.
        await writeJson(path.join(extDir, "extension.json"), baseManifest);
        await writeFile(path.join(extDir, "helper.js"), `${"a".repeat(201)}\n`);
        await assert.rejects(
          () => buildIndex(root, { check: true }),
          /todo-ext\/helper\.js.*minified code isn't accepted/i,
        );
      } finally {
        if (prevAllowCode === undefined) {
          delete process.env.ALLOW_CODE;
        } else {
          process.env.ALLOW_CODE = prevAllowCode;
        }
      }
    });
  });
});

describe("build-index reviewed extensions with code", () => {
  const setting = { id: "a", title: "A", type: "boolean", default: true };
  const manifest = {
    id: "indent-rainbow",
    name: "Indent Rainbow",
    version: "1.0.0",
    homepage: "https://github.com/Baton-IDE/extensions",
    contributes: { code: { api: 1, main: "main.js" }, decorations: [{ id: "indent", title: "Indentation" }], settings: [setting] },
  };

  /** Checks a registry with only this extension, without ALLOW_CODE. */
  const check = (changes, contributes) =>
    withTempDir(async (root) => {
      const whole = { ...manifest, ...changes, contributes: { ...manifest.contributes, ...contributes } };
      await writeJson(path.join(root, whole.id, "extension.json"), whole);
      await writeFile(path.join(root, whole.id, "main.js"), "// Nothing yet.\n");
      return (await buildIndex(root, { check: true, allowCode: false })).extensions[0];
    });

  it("takes those on the list and refuses all others", async () => {
    assert.deepEqual((await check()).kinds, ["code", "decorations", "settings"]);
    await assert.rejects(() => check({ id: "other" }), /aren't open for submission yet/);
  });

  it("checks decorations and settings as the app does", async () => {
    const options = [{ value: "x", label: "X" }];
    for (const one of [
      { type: "number", default: 5, min: 1, max: 5 },
      { type: "string" },
      { type: "select", default: "x", options },
      { type: "color", default: "#ff000080" },
    ]) {
      await check({}, { settings: [{ id: "a", title: "A", ...one }] });
    }
    for (const wrong of [
      [setting, setting],
      [{ ...setting, id: "a/b" }],
      [{ ...setting, title: "" }],
      [{ ...setting, default: "yes" }],
      [{ ...setting, type: "date" }],
      [{ ...setting, type: "number", default: 9, max: 8 }],
      [{ ...setting, type: "number", default: 9, min: null }],
      [{ ...setting, type: "select", default: "y", options }],
      [{ ...setting, type: "color", default: "red" }],
    ]) {
      await assert.rejects(() => check({}, { settings: wrong }), /contributes\.settings/, JSON.stringify(wrong));
    }
    for (const wrong of [{}, [{ id: "a" }], Array(2).fill({ id: "a", title: "A" })]) {
      await assert.rejects(() => check({}, { decorations: wrong }), /contributes\.decorations/, JSON.stringify(wrong));
    }
    await assert.rejects(() => check({}, { code: undefined }), /requires contributes\.code/);
  });
});

describe("build-index repository scanning and --check", () => {
  it("skips dotfiles, node_modules, and regular files; --check validates without writing index.json", async () => {
    await withTempDir(async (root) => {
      await mkdir(path.join(root, ".github", "scripts"), { recursive: true });
      await mkdir(path.join(root, "node_modules", "pkg"), { recursive: true });
      await writeFile(path.join(root, "README.md"), "# Registry\n");
      await writeFile(path.join(root, "index.json"), '{"stale":true}\n');
      await writeJson(path.join(root, "theme-sample", "extension.json"), {
        id: "theme-sample",
        name: "Sample Theme",
        version: "1.0.0",
        contributes: {
          themes: [
            {
              id: "dark",
              name: "Sample Dark",
              type: "dark",
              colors: { bg: "#111111" },
            },
          ],
        },
      });

      const checked = await buildIndex(root, { check: true });
      assert.equal(checked.extensions.length, 1);
      assert.equal(checked.extensions[0].id, "theme-sample");
      // Existing stale index.json is untouched in --check mode.
      assert.equal(await readFile(path.join(root, "index.json"), "utf8"), '{"stale":true}\n');

      // Normal mode writes the updated index.json.
      await buildIndex(root);
      const written = JSON.parse(await readFile(path.join(root, "index.json"), "utf8"));
      assert.equal(written.version, 1);
      assert.equal(written.extensions.length, 1);
      assert.equal(written.extensions[0].id, "theme-sample");
    });
  });
});

describe("build-index translations", () => {
  const translation = {
    language: "ko",
    name: "한국어",
    path: "ko.json",
    offer: "Baton을 한국어로 쓸 수 있어요.",
    accept: "설치하고 다시 시작",
    dismiss: "괜찮아요",
  };
  const manifest = { id: "locale-ko", name: "한국어", version: "1.0.0", contributes: { translations: [translation] } };
  const data = { language: "ko", texts: { "Close {name}": "{name} 닫기", "{n} files": { other: "파일 {n}개" }, "gpui_component.Diff.X": "%{side}" } };

  it("puts what is needed for the offer into the index, without the path", async () => {
    await withTempDir(async (root) => {
      await writeJson(path.join(root, "locale-ko", "extension.json"), manifest);
      await writeJson(path.join(root, "locale-ko", "ko.json"), data);
      const [entry] = (await buildIndex(root, { check: true })).extensions;
      const { path: _, ...rest } = translation;
      assert.deepEqual(entry.kinds, ["translations"]);
      assert.deepEqual(entry.translations, [rest]);
      assert.ok(entry.keywords.includes("ko"));

      for (const bad of [{ language: "KO" }, { language: "en" }, { name: "" }, { path: "../ko.json" }, { path: "no.json" }, { accept: undefined }]) {
        const translations = [{ ...translation, ...bad }];
        await writeJson(path.join(root, "locale-ko", "extension.json"), { ...manifest, contributes: { translations } });
        await assert.rejects(() => buildIndex(root, { check: true }), /locale-ko/, JSON.stringify(bad));
      }
    });
  });

  it("refuses texts that Baton couldn't show", () => {
    assert.doesNotThrow(() => validateTranslationData(data, "ko", "x"));
    assert.throws(() => validateTranslationData(data, "ja", "x"), /language/);
    for (const texts of [{}, { a: "" }, { a: 1 }, { a: { one: "x" } }, { a: { other: "x", lots: "y" } }, { "Close {name}": "{nome} 닫기" }]) {
      assert.throws(() => validateTranslationData({ language: "ko", texts }, "ko", "x"), undefined, JSON.stringify(texts));
    }
  });
});
