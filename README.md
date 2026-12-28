# Baton Extensions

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
| `code` | 1 | 편집기에 기능을 더하는 코드 확장 (아직 Baton 팀이 확인한 것만) | `indent-rainbow` |
| `languages` | 13 | Baton 0.2 호환 문법 강조 (신규 등록 미지원) | `lang-go`, `lang-kotlin`, `lang-shell` |

## 기여하기

1. 이 저장소를 포크하고 루트에 `<확장-id>/extension.json`과 필요한 파일을 추가해요.
2. `node .github/scripts/build-index.mjs --check`로 매니페스트와 파일 규칙을 확인해요.
3. 로컬에서 `node .github/scripts/build-index.mjs`로 `index.json`을 만든 뒤, Baton(**설정 → 확장 → 레지스트리 URL**)에 로컬 `index.json` 경로를 넣어 동작을 시험해요.
4. `index.json` 변경 사항은 제외하고 확장 폴더만 커밋해 Pull Request를 열어요(`main` 병합 시 `index.json`은 자동으로 갱신돼요).

자세한 형식과 심사 기준은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요.

## 라이선스

이 저장소와 스크립트는 [MIT 라이선스](LICENSE)를 따라요.
자체 `LICENSE` 파일이나 `extension.json`의 `license` 필드를 가진 확장은 해당 확장의 라이선스를 그대로 유지해요.

---

**English summary:** This repository (`Baton-IDE/extensions`) is the official extension registry for the [Baton](https://github.com/Baton-IDE/Baton) desktop IDE. Baton reads `index.json` at the repository root and downloads verified files from each `<id>/` folder. Extensions can be installed directly from the **Extensions** side tab in Baton. To add or update an extension, follow [CONTRIBUTING.md](CONTRIBUTING.md), validate locally with `node .github/scripts/build-index.mjs --check`, and open a pull request without `index.json` (which is regenerated automatically on `main`). The repository itself is MIT-licensed; extensions with their own `LICENSE` file or `license` field keep their respective licenses.
