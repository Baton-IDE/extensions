# 확장 기여 가이드

[English](CONTRIBUTING.md) · **한국어**

Baton 확장 레지스트리에 테마, 파일 아이콘, 언어 서버, 언어 팩 확장을 추가하거나 수정하는 방법을 안내해요.
현재 레지스트리는 **데이터 전용 확장**과 **외부 언어 서버(LSP) 정의**만 받아요.
코드를 실행하는 확장(`contributes.code`)은 아직 외부 등록을 받지 않아요. 지금 있는 것은 Baton 팀이 직접 확인해서 올린 확장이에요. 직접 만들어 폴더에서 불러와 쓰는 건 지금도 할 수 있어요. [확장 가이드](https://github.com/Baton-IDE/Baton/blob/main/native/crates/ext/GUIDE.ko.md)를 참고하세요.

## 폴더 구조

```text
<id>/
  extension.json    매니페스트 (폴더 이름은 manifest.id와 같아야 해요)
  <기타 파일>        아이콘 JSON, LICENSE 등 (index.json에 SHA-256과 크기가 기록돼요)
index.json          자동 생성 인덱스 (PR에 포함하지 마세요)
```

- 일반 파일과 폴더만 넣을 수 있어요(심볼릭 링크 불가).
- 모든 파일은 최대 **1 MB**예요.
- 줄바꿈은 `.gitattributes`에 따라 모든 파일에서 **LF**를 사용해요(SHA-256과 파일 크기가 바이트 단위로 일치해야 해요).

## 매니페스트 (`extension.json`)

| 필드 | 필수 | 설명 |
| --- | :---: | --- |
| `id` | O | `[a-z0-9-]+` 형식의 고유 ID. 폴더 이름과 같아야 해요. (`theme-<이름>`, `icons-<이름>`, `lsp-<이름>`, `locale-<언어>` 권장) |
| `name` | O | 표시 이름. |
| `version` | O | `x.y.z` 형식의 시맨틱 버전. **확장을 수정할 때마다 반드시 올려야 해요.** |
| `description` | - | 짧은 설명 (영어). |
| `publisher` | - | 게시자 ID (예: `baton`). |
| `baton` | - | 최소 Baton 버전 (예: `"0.3.3"`). |
| `license` | - | 원본 작업의 SPDX 라이선스 ID (예: `"MIT"`). |
| `author` | - | 원본 제작자 또는 프로젝트. |
| `homepage` | - | 원본 프로젝트 페이지 URL. |
| `contributes` | O | 확장 기여 목록 객체. `themes`, `fileIcons`, `languageServers`, `translations` 중 하나 이상을 비어 있지 않은 배열로 포함해야 해요. |

> `contributes.languages`는 Baton 0.2 호환을 위한 구형 종류예요. 기존 확장의 호환용으로만 남아 있으며, 새로운 확장에서는 받지 않아요.

## 테마 (`contributes.themes`)

배열의 각 항목은 테마 하나를 정의해요.

| 필드 | 필수 | 설명 |
| --- | :---: | --- |
| `id` | O | `[a-z0-9-]+`, 확장 안에서 고유 (예: `mocha`). |
| `name` | O | 표시 이름 (예: `Catppuccin Mocha`). |
| `type` | O | `"light"` 또는 `"dark"`. 빠진 색상은 해당 타입의 Baton 기본 테마 값으로 대체돼요. |
| `colors` | O | 앱 UI 색상 토큰 객체. |
| `syntax` | - | 편집기 문법 강조 색상 객체. |
| `terminal` | - | 터미널 ANSI 및 기본 색상 객체. |

### 색상 값과 키

- 허용 형식: `#rrggbb`, `#rrggbbaa`, `rgb(r g b / NN%)` (공백으로 구분된 RGB와 `%` 투명도 필수).
  - 예: `hover`는 `rgb(... / 6%)`, `accent-soft` 같은 보조 토큰은 `rgb(... / 14%)`를 권장해요.
- 허용 키:
  - `colors`: `bg`, `sidebar`, `surface`, `surface-2`, `surface-3`, `hover`, `border`, `text`, `text-2`, `muted`, `accent`, `accent-soft`, `on-accent`, `brand`, `brand-soft`, `danger`, `danger-soft`, `ok`, `warn`, `add-bg`, `del-bg`, `code-bg`
  - `syntax`: `keyword`, `string`, `comment`, `number`, `type`, `func`, `var`, `prop`, `op`, `tag`, `heading`
  - `terminal`: `background`, `foreground`, `cursor`, `selection`, `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`
- 기존 팔레트를 옮긴 경우 `license`, `author`, `homepage`로 원작자를 표기해 주세요.
  MIT나 Apache-2.0처럼 고지를 요구하는 라이선스면 원본 `LICENSE` 파일도 확장 폴더에 넣어 주세요(원본에 `NOTICE`가 있으면 함께). 라이선스가 없거나 재배포를 허락하지 않는 작업은 받을 수 없어요.

## 파일 아이콘 (`contributes.fileIcons`)

배열의 각 항목은 파일 아이콘 테마 하나를 정의해요.

| 필드 | 필수 | 설명 |
| --- | :---: | --- |
| `id` | O | `[a-z0-9-]+` (최대 64자), 확장 안에서 고유 (예: `material`). |
| `name` | O | 표시 이름 (예: `Material Icons`). |
| `path` | O | 확장 폴더 안 단일 JSON 파일의 상대 경로 (예: `icons.json`, 최대 1 MB). |

지정한 JSON 파일은 모든 인라인 SVG와 이름/확장자 매핑을 함께 담아요.

```json
{
  "icons": { "<이름>": "<svg ...>...</svg>" },
  "file": "<이름>",
  "folder": "<이름>",
  "folderOpen": "<이름>",
  "fileNames": { "cargo.toml": "<이름>" },
  "fileExtensions": { "rs": "<이름>", "d.ts": "<이름>" },
  "folderNames": { "src": "<이름>" },
  "folderNamesOpen": { "src": "<이름>" },
  "light": {
    "file": "<이름>",
    "folder": "<이름>",
    "folderOpen": "<이름>",
    "fileNames": {},
    "fileExtensions": {},
    "folderNames": {},
    "folderNamesOpen": {}
  }
}
```

- 모든 매핑 키는 소문자여야 하고, `fileExtensions`는 앞의 `.`을 빼고 적어요(`"rs"`, `"d.ts"`).
- 파일 탐색 순서: `fileNames` 정확 일치 → 가장 긴 `fileExtensions`(`d.ts`가 `ts`보다 우선) → `file`. 폴더는 `folderNamesOpen`/`folderNames` → `folderOpen`/`folder`. 라이트 테마에서는 `light` 항목이 기본값을 덮어써요.
- 모든 SVG는 **64 KB 이하**여야 하며 `<svg>` 요소를 포함해야 해요. `<script`, `<image`, `<foreignObject`, `<!DOCTYPE`, `<!ENTITY`, `@import`, 프래그먼트(`#...`)가 아닌 `url(...)`, 프래그먼트가 아닌 `href`/`xlink:href`는 금지돼요.

## 언어 서버 (`contributes.languageServers`)

외부 LSP 서버 정의를 담는 배열이에요. Baton은 사용자가 명시적으로 설치를 누를 때만 서버를 내려받거나 설치해요.

| 필드 | 필수 | 설명 |
| --- | :---: | --- |
| `id` | O | `[a-z0-9-]+` (최대 64자), 확장 안에서 고유 (예: `rust-analyzer`). |
| `name` | O | 표시 이름 (예: `rust-analyzer`). |
| `languages` | O | 비어 있지 않은 `{ id, extensions?, filenames? }` 배열. `id`는 LSP `languageId` (`[a-z0-9._+-]+`, 최대 64자, 예: `go.mod`), `extensions`는 `.`으로 시작하며 각 항목에 `extensions` 또는 `filenames` 중 하나 이상이 필요해요. |
| `rootMarkers` | - | 프로젝트 루트를 판별하는 파일 이름 배열 (예: `["Cargo.toml"]`). |
| `command` | O | `{ program, args? }`. `program`은 경로 구분자(`/`, `\`)나 선행 `-`가 없는 실행 파일 이름(최대 128자)으로, Baton 자체 설치본이 없을 때 `PATH`에서 찾아요. |
| `install` | - | `download`, `npm`, `go` 중 **정확히 하나**를 담은 객체. 생략하면 `PATH`에 이미 있는 프로그램만 사용해요. |
| `initializationOptions` | - | LSP `initializationOptions`로 전달할 JSON 값. |
| `settings` | - | `workspace/configuration` 요청에 섹션별로 응답할 JSON 객체. |
| `snippets` | - | 불리언. `true`면 서버에 스니펫 지원을 알려요(스니펫은 일반 텍스트로 삽입돼요). |

### `install` 버전 고정(pinning) 규칙

Baton이 실행 전 아티팩트를 검증하거나 동일하게 재현할 수 있도록 모든 설치 출처는 정확한 버전과 해시로 고정해야 해요.

- **`download`**: `{ "download": { "version": "…", "targets": { "<platform>": { "url", "sha256", "size", "archive", "bin", "args"? } } } }`
  - `version`: 공백·제어문자가 없는 비어 있지 않은 문자열 (최대 64자).
  - 허용 `<platform>`: `macos-aarch64`, `macos-x86_64`, `linux-x86_64`, `linux-aarch64`, `windows-x86_64`.
  - `url`: `https://` URL (해당 프로젝트의 공식 릴리스만 허용).
  - `sha256`: 소문자 64자 16진수 해시.
  - `size`: 정확한 바이트 길이 (양의 정수, 최대 500 MB). 압축 해제 전에 `sha256`과 함께 검증해요.
  - `archive`: `none`, `gz`, `tarGz`, `zip` 중 하나.
  - `bin`: 아카이브 안의 상대 경로(`none`/`gz`는 저장될 실행 파일 이름).
  - `args` (선택): 문자열 배열 (최대 64개, 항목당 최대 1024바이트, NUL 불가). 비어 있지 않으면 Baton이 내려받은 사본을 실행할 때 `command.args` 대신 사용해요(`PATH` 실행본은 `command.args` 유지). `{dir}`은 서버 설치 폴더, `{cache}`는 프로젝트별 쓰기 가능 캐시 폴더로 치환돼요.
- **`npm`**: `{ "npm": { "packages": { "<패키지>": "<x.y.z>" }, "bin": "<실행파일>" } }`
  - 정확한 `x.y.z`(선택적 `-prerelease`) 버전만 허용해요. 범위(`^`, `~`, `*`)와 dist-tag(`latest`)는 거절돼요.
  - Baton은 자체 데이터 폴더에 `npm install --ignore-scripts --no-audit --no-fund --omit=dev`로 설치하고 해석된 JS 파일을 `node`로 실행해요.
- **`go`**: `{ "go": { "module": "<모듈>", "version": "v<x.y.z>", "bin": "<실행파일>" } }`
  - `v`로 시작하는 정확한 버전(선택적 `-prerelease`, `+incompatible`)만 허용해요(`latest` 불가). Baton이 자체 `GOBIN`으로 `go install <module>@<version>`을 실행해요.

## 언어 팩 (`contributes.translations`)

Baton의 화면 글자를 다른 언어로 바꿔요. 코드에 있는 영어가 열쇠이고, 팩에 없는 문장은 영어로 나와요.
배열의 각 항목은 언어 하나예요. `locale-ko` 폴더를 참고하세요.

| 필드 | 필수 | 설명 |
| --- | :---: | --- |
| `language` | O | 언어 태그 (예: `ja`, `pt-BR`, `zh-Hant`). `en`은 쓸 수 없어요. |
| `name` | O | 그 언어로 적은 언어 이름 (예: `日本語`). |
| `path` | O | 번역 JSON 파일의 상대 경로 (예: `ja.json`, 최대 1 MB). |
| `offer`, `accept`, `dismiss` | - | 시스템 언어가 같은 사람에게 한 번 보여주는 제안 문구와 두 버튼 글자. 그 언어로 적고, 셋을 함께 넣어야 해요(각 200자까지). |

1. Baton 저장소의 [`native/locales/en.json`](https://github.com/Baton-IDE/Baton/blob/main/native/locales/en.json)을 `<언어>.json`으로 복사하고 `language`를 바꿔요.
2. **값만** 번역해요. 열쇠(영어)와 `{name}` 같은 자리표시자는 그대로 둬요. 개수에 따라 달라지는 문장은 `zero`, `one`, `two`, `few`, `many`, `other` 중 그 언어에 있는 형태로 적어요(`other`는 필수).
3. `extension|…` 열쇠로 이 저장소의 확장 설명과 설정 이름도 번역할 수 있어요(선택).

자세한 규칙은 Baton 저장소의 [`native/locales/README.md`](https://github.com/Baton-IDE/Baton/blob/main/native/locales/README.md)에 있어요.
이미 있는 언어의 표현을 고치는 PR도 환영해요. 이때도 `version`을 올려 주세요.

## 로컬에서 검증하고 시험하기

Node.js 22 이상만 있으면 별도 패키지 설치 없이 검증할 수 있어요.

1. **형식 검증** (`index.json`을 수정하지 않아요):
   ```bash
   node .github/scripts/build-index.mjs --check
   ```
2. **검증 스크립트 테스트**:
   ```bash
   node --test ".github/scripts/*.test.mjs"
   ```
3. **Baton에서 직접 시험하기**:
   - 먼저 로컬 `index.json`을 생성해요:
     ```bash
     node .github/scripts/build-index.mjs
     ```
   - Baton을 열고 **설정 → 확장 → 레지스트리 URL**에 로컬 `index.json` 파일의 전체 경로를 입력한 뒤 **적용**을 눌러요.
   - **확장** 탭에서 설치·동작을 확인해요.
   - 다 시험했으면 **기본값으로** 버튼을 눌러 되돌려요.

## Pull Request 규칙

- **버전 올리기**: 확장을 수정할 때마다 `extension.json`의 `version`을 올려야 해요.
- **`index.json` 제외**: `index.json`은 PR에 포함하지 마세요. PR이 `main`에 병합되면 GitHub Actions가 자동으로 `index.json`을 갱신해요(PR 간 충돌을 막기 위함이에요). 로컬 시험을 위해 생성한 `index.json`은 커밋 전에 되돌려 주세요.
- PR은 한국어나 영어로 적으면 돼요.

## 거절되는 경우

다음에 해당하는 PR은 병합하지 않아요.

- **압축·난독화(minified)된 코드**
- **허가받지 않은 상표·로고 사용**
- **버전이나 해시가 고정되지 않은 다운로드·패키지** (`latest`, `^`, `~` 등)
- **해당 프로젝트의 공식 릴리스가 아닌 곳에서의 다운로드** (개인 미러, 재배포 링크 등)
- **코드 확장(`contributes.code`)** — 아직 외부 등록을 받지 않으며, 준비가 끝나면 별도로 열릴 예정이에요. 이미 있는 코드 확장의 수정은 Baton 팀이 코드를 읽고 확인한 뒤에만 병합해요.
- **구형 `languages` 종류의 신규 확장**
