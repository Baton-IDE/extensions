# Baton Extensions

[English](README.md) · **한국어**

[Baton](https://github.com/Baton-IDE/Baton) 데스크톱 IDE의 공식 확장 레지스트리예요.
Baton은 이 저장소 루트의 `index.json`을 읽고 각 확장 폴더의 파일을 SHA-256으로 검증해 설치해요.

## Baton에서 설치하기

Baton 왼쪽 사이드바의 **확장** 탭을 열면 이 레지스트리의 확장을 검색하고 바로 설치하거나 업데이트할 수 있어요.

## 확장 종류

| 종류 (`kinds`) | 개수 | 설명 | 예시 |
| --- | ---: | --- | --- |
| `themes` | 6 | 앱·편집기·터미널 색상 테마 | `theme-catppuccin`, `theme-tokyo-night`, `theme-dracula` |
| `fileIcons` | 1 | 파일 트리·탭의 파일/폴더 아이콘 | `icons-material` |
| `languageServers` | 11 | 자동완성·진단·정의를 제공하는 LSP 서버 | `lsp-typescript`, `lsp-rust`, `lsp-python` |
| `translations` | 1 | Baton 화면의 언어 팩 | `locale-ko` |
| `code` | 1 | 편집기에 기능을 더하는 코드 확장 | `indent-rainbow` |
| `languages` | 13 | Baton 0.2 호환 문법 강조 (신규 등록 미지원) | `lang-go`, `lang-kotlin`, `lang-shell` |

## 확장 직접 만들기

코드 확장은 JavaScript로 만들어요. 만드는 법, 할 수 있는 일, 필요한 권한은 Baton 저장소의 [확장 가이드](https://github.com/Baton-IDE/Baton/blob/main/native/crates/ext/GUIDE.ko.md)에 있고, [`indent-rainbow`](indent-rainbow)는 작은 실제 예제예요.
만드는 동안에는 Baton에서 폴더로 불러와 쓰세요. 다른 사람과 나누려면 PR을 보내 주세요. 무엇을 확인하는지는 [코드 확장 규칙](CONTRIBUTING.ko.md#코드-확장-contributescode)에 있어요.

테마, 파일 아이콘, 언어 서버, 언어 팩은 코드 없이 만들 수 있어요. 아래를 참고하세요.

## 기여하기

1. 이 저장소를 포크하고 루트에 `<확장-id>/extension.json`과 필요한 파일을 추가해요.
2. `node .github/scripts/build-index.mjs --check`로 매니페스트와 파일 규칙을 확인해요.
3. 로컬에서 `node .github/scripts/build-index.mjs`로 `index.json`을 만든 뒤, Baton(**설정 → 확장 → 레지스트리 URL**)에 로컬 `index.json` 경로를 넣어 동작을 시험해요.
4. `index.json` 변경 사항은 제외하고 확장 폴더만 커밋해 Pull Request를 열어요(`main` 병합 시 `index.json`은 자동으로 갱신돼요).

자세한 형식과 심사 기준은 [CONTRIBUTING.ko.md](CONTRIBUTING.ko.md)를 참고해 주세요.

## 라이선스

이 저장소와 스크립트는 [MIT 라이선스](LICENSE)를 따라요.
자체 `LICENSE` 파일이나 `extension.json`의 `license` 필드를 가진 확장은 해당 확장의 라이선스를 그대로 유지해요.
