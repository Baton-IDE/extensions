<!-- 한국어로 적어도 괜찮아요. 안내: CONTRIBUTING.ko.md -->

## What changed

<!-- Which extensions did you add or change, and how? -->

## Checklist

- [ ] I raised `version` in `extension.json` (new extensions start with an `x.y.z` version such as `1.0.0`).
- [ ] `node .github/scripts/build-index.mjs --check` passes.
- [ ] I built `index.json` locally and tried the extension in Baton (**Settings → Extensions → Registry URL**).
- [ ] `index.json` isn't part of this pull request (it is updated automatically on `main`).
- [ ] `license`, `author` and `homepage` are right, and there are no trademarks or logos used without permission.
- [ ] (Language servers) Downloads and packages have pinned versions and hashes, and come only from the project's official releases.

<!-- Only for extensions with code. Delete the rest otherwise. -->

## Extensions with code

- [ ] I made this, or may share it, and `publisher` is my GitHub name.
- [ ] The source is public at `homepage`, and nothing is minified.
- [ ] Passwords and keys are only kept in `baton.secrets`.
- [ ] The README says what is sent and where.

Why it needs each permission:

- `permission`: why
