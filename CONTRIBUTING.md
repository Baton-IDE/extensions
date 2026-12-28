# Contributing extensions

**English** · [한국어](CONTRIBUTING.ko.md)

How to add or change extensions in the Baton extension registry.
It takes themes, file icons, language servers, language packs and [extensions with code](#extensions-with-code-contributescode).

## Folder structure

```text
<id>/
  extension.json    The manifest (the folder has the same name as its id)
  <other files>     Icon JSON, LICENSE and so on (index.json lists their SHA-256 and size)
index.json          Generated index (leave it out of your pull request)
```

- Only regular files and folders; no symbolic links.
- Each file can be at most **1 MB**.
- All files use **LF** line endings, as set in `.gitattributes`: the SHA-256 and the size have to match byte for byte.

## Manifest (`extension.json`)

| Field | Required | Description |
| --- | :---: | --- |
| `id` | Yes | Unique id of the form `[a-z0-9-]+`, the same as the folder name. We suggest `theme-<name>`, `icons-<name>`, `lsp-<name>` and `locale-<language>`. |
| `name` | Yes | Name to show. |
| `version` | Yes | Semantic version, `x.y.z`. **Raise it with every change to the extension.** |
| `description` | - | Short description, in English. |
| `publisher` | Code | Your GitHub name. It has to be the account that opens the pull request. |
| `baton` | - | The oldest Baton version it works with, such as `"0.3.3"`. |
| `license` | Code | SPDX id of the license, such as `"MIT"`. For ported work, that of the original. |
| `author` | - | Who made it, as shown in Baton: a person or a project. For ported work, who made the original. |
| `homepage` | Code | URL of the project's page. For extensions with code, the `https://` address of the public source repository. |
| `contributes` | Yes | Object with what the extension adds: at least one of `themes`, `fileIcons`, `languageServers` and `translations`, each a non-empty array, or `code`. |

The fields marked "Code" are only required for extensions with code.

> `contributes.languages` is an old kind for Baton 0.2. It only remains for the extensions that already use it; new ones aren't accepted.

## Themes (`contributes.themes`)

Each entry of the array is one theme.

| Field | Required | Description |
| --- | :---: | --- |
| `id` | Yes | `[a-z0-9-]+`, unique within the extension (such as `mocha`). |
| `name` | Yes | Name to show (such as `Catppuccin Mocha`). |
| `type` | Yes | `"light"` or `"dark"`. Colors you leave out come from Baton's default theme of that type. |
| `colors` | Yes | Object with the colors of the app. |
| `syntax` | - | Object with the colors of code in the editor. |
| `terminal` | - | Object with the terminal's ANSI and basic colors. |

### Color values and keys

- Formats: `#rrggbb`, `#rrggbbaa` and `rgb(r g b / NN%)` (RGB separated by spaces; the opacity in `%` is required).
  - We suggest `rgb(... / 6%)` for `hover`, for example, and `rgb(... / 14%)` for supporting colors such as `accent-soft`.
- Keys:
  - `colors`: `bg`, `sidebar`, `surface`, `surface-2`, `surface-3`, `hover`, `border`, `text`, `text-2`, `muted`, `accent`, `accent-soft`, `on-accent`, `brand`, `brand-soft`, `danger`, `danger-soft`, `ok`, `warn`, `add-bg`, `del-bg`, `code-bg`
  - `syntax`: `keyword`, `string`, `comment`, `number`, `type`, `func`, `var`, `prop`, `op`, `tag`, `heading`
  - `terminal`: `background`, `foreground`, `cursor`, `selection`, `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`
- If you ported an existing palette, credit its makers with `license`, `author` and `homepage`.
  If its license requires a notice, as MIT and Apache-2.0 do, also put the original `LICENSE` file into the extension's folder, along with `NOTICE` if there is one. We can't take work that has no license or doesn't allow redistribution.

## File icons (`contributes.fileIcons`)

Each entry of the array is one file icon theme.

| Field | Required | Description |
| --- | :---: | --- |
| `id` | Yes | `[a-z0-9-]+` (at most 64 characters), unique within the extension (such as `material`). |
| `name` | Yes | Name to show (such as `Material Icons`). |
| `path` | Yes | Relative path of a single JSON file in the extension's folder (such as `icons.json`, at most 1 MB). |

That JSON file has all icons as inline SVG, and which names and endings they are for.

```json
{
  "icons": { "<name>": "<svg ...>...</svg>" },
  "file": "<name>",
  "folder": "<name>",
  "folderOpen": "<name>",
  "fileNames": { "cargo.toml": "<name>" },
  "fileExtensions": { "rs": "<name>", "d.ts": "<name>" },
  "folderNames": { "src": "<name>" },
  "folderNamesOpen": { "src": "<name>" },
  "light": {
    "file": "<name>",
    "folder": "<name>",
    "folderOpen": "<name>",
    "fileNames": {},
    "fileExtensions": {},
    "folderNames": {},
    "folderNamesOpen": {}
  }
}
```

- All keys are in lower case, and `fileExtensions` are written without the leading `.` (`"rs"`, `"d.ts"`).
- For files, Baton looks for an exact match in `fileNames`, then the longest ending in `fileExtensions` (`d.ts` before `ts`), then uses `file`. For folders it looks in `folderNamesOpen`/`folderNames`, then uses `folderOpen`/`folder`. With a light theme, what is in `light` replaces the rest.
- Each SVG can be at most **64 KB** and must have an `<svg>` element. Not allowed: `<script`, `<image`, `<foreignObject`, `<!DOCTYPE`, `<!ENTITY`, `@import`, and any `url(...)`, `href` or `xlink:href` that isn't a fragment (`#...`).

## Language servers (`contributes.languageServers`)

An array of definitions of external LSP servers. Baton only downloads or installs a server when the user chooses to.

| Field | Required | Description |
| --- | :---: | --- |
| `id` | Yes | `[a-z0-9-]+` (at most 64 characters), unique within the extension (such as `rust-analyzer`). |
| `name` | Yes | Name to show (such as `rust-analyzer`). |
| `languages` | Yes | Non-empty array of `{ id, extensions?, filenames? }`. `id` is the LSP `languageId` (`[a-z0-9._+-]+`, at most 64 characters, such as `go.mod`); `extensions` start with `.`; each entry needs `extensions`, `filenames` or both. |
| `rootMarkers` | - | Array of file names that mark the root of a project (such as `["Cargo.toml"]`). |
| `command` | Yes | `{ program, args? }`. `program` is the name of an executable (at most 128 characters) without path separators (`/`, `\`) or a leading `-`. Baton looks for it on `PATH` when it has no copy of its own. |
| `install` | - | Object with **exactly one** of `download`, `npm` and `go`. Without it, only a program that is already on `PATH` is used. |
| `initializationOptions` | - | JSON value to pass as LSP `initializationOptions`. |
| `settings` | - | JSON object that answers `workspace/configuration` requests, by section. |
| `snippets` | - | Boolean. `true` tells the server that snippets are supported (they are inserted as plain text). |

### Pinning versions in `install`

Every source is pinned to an exact version, and downloads to a hash, so that Baton can check what it runs or get the same thing again.

- **`download`**: `{ "download": { "version": "…", "targets": { "<platform>": { "url", "sha256", "size", "archive", "bin", "args"? } } } }`
  - `version`: non-empty string without spaces or control characters (at most 64 characters).
  - `<platform>`: `macos-aarch64`, `macos-x86_64`, `linux-x86_64`, `linux-aarch64` or `windows-x86_64`.
  - `url`: an `https://` URL (only official releases of the project).
  - `sha256`: the hash, 64 hexadecimal digits in lower case.
  - `size`: the exact number of bytes (a positive integer, at most 500 MB). Checked together with `sha256` before anything is unpacked.
  - `archive`: `none`, `gz`, `tarGz` or `zip`.
  - `bin`: relative path in the archive (for `none` and `gz`, the name to save the executable as).
  - `args` (optional): array of strings (at most 64, each up to 1024 bytes, without NUL). If it isn't empty, Baton uses it instead of `command.args` for the downloaded copy; one from `PATH` still gets `command.args`. `{dir}` stands for the server's folder, and `{cache}` for a writable cache folder of the project.
- **`npm`**: `{ "npm": { "packages": { "<package>": "<x.y.z>" }, "bin": "<executable>" } }`
  - Only exact versions, `x.y.z` with an optional `-prerelease`. Ranges (`^`, `~`, `*`) and dist-tags (`latest`) are refused.
  - Baton installs into its own data folder with `npm install --ignore-scripts --no-audit --no-fund --omit=dev`, and runs the resulting JS file with `node`.
- **`go`**: `{ "go": { "module": "<module>", "version": "v<x.y.z>", "bin": "<executable>" } }`
  - Only exact versions that start with `v`, with an optional `-prerelease` or `+incompatible` (no `latest`). Baton runs `go install <module>@<version>` with a `GOBIN` of its own.

## Language packs (`contributes.translations`)

These translate Baton itself. The English text in the code is the key, and anything a pack lacks is shown in English.
Each entry of the array is one language. See the `locale-ko` folder for an example.

| Field | Required | Description |
| --- | :---: | --- |
| `language` | Yes | Language tag (such as `ja`, `pt-BR`, `zh-Hant`). `en` can't be used. |
| `name` | Yes | The language's name in that language (such as `日本語`). |
| `path` | Yes | Relative path of the JSON file with the translations (such as `ja.json`, at most 1 MB). |
| `offer`, `accept`, `dismiss` | - | An offer shown once to people whose system uses the language, and the words on its two buttons. Written in that language, all three together (at most 200 characters each). |

1. Copy [`native/locales/en.json`](https://github.com/Baton-IDE/Baton/blob/main/native/locales/en.json) from the Baton repository to `<language>.json` and change `language`.
2. Translate **only the values**. Leave the keys (the English) and placeholders such as `{name}` as they are. Texts that depend on a number are written in the forms your language has, out of `zero`, `one`, `two`, `few`, `many` and `other` (`other` is required).
3. With keys of the form `extension|…` you can also translate the descriptions and settings of extensions in this repository (optional).

The full rules are in [`native/locales/README.md`](https://github.com/Baton-IDE/Baton/blob/main/native/locales/README.md) in the Baton repository.
Pull requests that improve the wording of an existing language are welcome too. Raise `version` for those as well.

## Extensions with code (`contributes.code`)

These are written in JavaScript and add features such as views, commands and connections to servers. The [extension guide](https://github.com/Baton-IDE/Baton/blob/main/native/crates/ext/GUIDE.md) covers how to make one; [`indent-rainbow`](indent-rainbow) is a small example.

Develop it in a repository of your own and load it into Baton from its folder. When it's ready, copy only what Baton needs into `<id>/` here: `extension.json`, the start file, `README.md` and `LICENSE`. No `node_modules`, tests or build settings.

A maintainer reads all of the code and tries the extension before it is merged, and again for every update. It has to meet these rules:

- **Readable code.** A bundle made with esbuild is fine, but don't minify it. The public repository in `homepage` has the source it was built from, and its README says how to build it.
- **Only the permissions it needs**, each explained in the pull request. For `http` and `socket`, list the addresses if you know them; use `"ask"` if the user chooses the server, as in a database client. Ask for `files.read` and `files.write` with patterns as narrow as possible.
- **Passwords and keys only in `baton.secrets`**, never in storage, settings, logs or files.
- **Nothing sent without the user knowing.** Say in the README what is sent and where. No tracking, ads or hidden features.
- **No code from elsewhere at run time.** Everything it runs is in the folder.
- **The oldest Baton version it works with in `baton`**, if it uses something newer than the first version with extensions.
- **The licenses of bundled packages** go into the folder too, such as in a `THIRD_PARTY_LICENSES` file.

To update it, open another pull request with a higher `version`. If it asks for a new permission, Baton asks the user again.
We remove an extension that turns out to be harmful, or that has a serious problem nobody fixes.

## Checking and trying it locally

All you need is Node.js 22 or later; there are no packages to install.

1. **Check the format** (doesn't change `index.json`):
   ```bash
   node .github/scripts/build-index.mjs --check
   ```
2. **Test the scripts**:
   ```bash
   node --test ".github/scripts/*.test.mjs"
   ```
3. **Try it in Baton**:
   - Build a local `index.json` first:
     ```bash
     node .github/scripts/build-index.mjs
     ```
   - In Baton, enter the full path of that `index.json` under **Settings → Extensions → Registry URL** and choose **Apply**.
   - Install your extension from the **Extensions** view and see that it works.
   - Choose **Reset to default** when you're done.

## Pull requests

- **Raise the version**: every change to an extension needs a higher `version` in its `extension.json`.
- **Leave out `index.json`**: GitHub Actions updates it once your pull request is merged into `main`, which avoids conflicts between pull requests. Undo the one you built for trying it locally before you commit.
- **Your own name**: `publisher` is your GitHub name. You can fix the extensions of others too, leaving `publisher` as it is.
- Checks run by themselves. For a first pull request, a maintainer has to start them.
- You can write in English or Korean.

## What we don't accept

- **Minified or obfuscated code**
- **Trademarks or logos used without permission**
- **Downloads or packages without a pinned version or hash** (`latest`, `^`, `~` and so on)
- **Downloads from anywhere but the project's official releases** (personal mirrors, re-uploads and so on)
- **Extensions with code that don't meet [the rules above](#extensions-with-code-contributescode)**
- **New extensions of the old kind `languages`**
