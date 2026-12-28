# Baton Extensions

**English** · [한국어](README.ko.md)

The official extension registry for [Baton](https://github.com/Baton-IDE/Baton), a desktop workspace for coding agents.
Baton reads `index.json` at the root of this repository, and checks every file it downloads against the SHA-256 listed there before installing it.

## Installing from Baton

Open **Extensions** in Baton's left side bar to search this registry, and to install or update extensions.

## Kinds of extensions

| Kind (`kinds`) | Count | What it is | Examples |
| --- | ---: | --- | --- |
| `themes` | 6 | Colors for the app, the editor and the terminal | `theme-catppuccin`, `theme-tokyo-night`, `theme-dracula` |
| `fileIcons` | 1 | File and folder icons in the file tree and tabs | `icons-material` |
| `languageServers` | 11 | LSP servers for completion, errors and go to definition | `lsp-typescript`, `lsp-rust`, `lsp-python` |
| `translations` | 1 | Language packs for the app itself | `locale-ko` |
| `code` | 1 | Extensions in JavaScript that add features | `indent-rainbow` |
| `languages` | 13 | Syntax highlighting for Baton 0.2 (new ones aren't accepted) | `lang-go`, `lang-kotlin`, `lang-shell` |

## Making your own extension

Extensions with code are written in JavaScript. The [extension guide](https://github.com/Baton-IDE/Baton/blob/main/native/crates/ext/GUIDE.md) in the Baton repository covers how to write one, what it can do and which permissions it needs; [`indent-rainbow`](indent-rainbow) is a small working example.
Load it into Baton from its folder while you make it. To share it, open a pull request: [the rules for extensions with code](CONTRIBUTING.md#extensions-with-code-contributescode) say what we look at.

Themes, file icons, language servers and language packs need no code: see below.

## Contributing

1. Fork this repository and add `<extension-id>/extension.json` with the files it needs at the root.
2. Check the manifest and the files with `node .github/scripts/build-index.mjs --check`.
3. Build `index.json` locally with `node .github/scripts/build-index.mjs`, then enter its path in Baton under **Settings → Extensions → Registry URL** and try your extension.
4. Commit only the extension's folder, without `index.json`, and open a pull request. `index.json` is updated automatically on `main`.

[CONTRIBUTING.md](CONTRIBUTING.md) has the full format and what we look for in a review.

## License

This repository and its scripts are under the [MIT License](LICENSE).
Extensions with their own `LICENSE` file or a `license` field in `extension.json` keep that license.
