<div align="center">
  <img src="./just-note.png" alt="just-note icon" width="96" height="96" />
  <h1>just-note</h1>
  <p>Tauri, React, Rust로 만든 가벼운 백그라운드 상주 즉시 마크다운 메모 앱입니다.</p>
  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
  </p>
  <p><a href="./README.md">View English README</a></p>
</div>

## just-note는 무엇인가요?

**just-note**는 평소에는 시스템 트레이에 조용히 상주하다가 글로벌 단축키(기본값: `Ctrl+Alt+J`)를 누르면 즉시 화면에 뜨는 미니멀한 메모 앱입니다. 기본적으로 메모를 파일로 강제 저장하지 않고 가볍게 임시 기록할 수 있으며, 필요할 때 기존 마크다운 파일을 열거나 디스크에 저장할 수 있습니다.

## 왜 just-note인가요?

- **막힘없는 즉시 기록**: 메모리와 CPU 점유를 최소화한 상태로 백그라운드에 상주하며, 어떤 작업 중에도 단축키 한 번으로 불러오거나 숨길 수 있습니다.
- **부담 없는 임시 메모**: 파일 이름을 짓고 저장할 필요 없는 짧은 메모, 스니펫, 체크리스트에 적합합니다. 필요할 때는 언제든 파일로 저장할 수 있습니다.
- **단일 화면 실시간 마크다운**: 분할 화면 없이 한 화면에서 옵시디언 스타일로 실시간 렌더링되는 마크다운을 편집하거나 원본 모드로 바로 전환할 수 있습니다.

## 주요 기능

- **실시간 렌더링 & 마크다운 원본 모드**: TipTap 기반의 인라인 실시간 렌더링 모드와 모노스페이스 원본 편집 모드를 손쉽게 전환할 수 있습니다.
- **글로벌 열기/숨기기 단축키**: 어디서든 `Ctrl+Alt+J`(설정에서 변경 가능)를 눌러 창을 표시하거나 숨길 수 있으며, 작성 중인 탭과 내용은 메모리에 그대로 유지됩니다.
- **시스템 트레이 & 자동 실행**: 닫기 버튼을 눌러도 앱이 종료되지 않고 트레이로 숨겨지며, 윈도우 시작 시 자동 실행을 지원합니다.
- **편리한 탭 관리**:
  - 새 탭 생성(`Ctrl+T`), 닫기(`×` 버튼, 마우스 가운데 휠 클릭, `Ctrl+W`).
  - 내용이 있는 탭을 닫을 때 네이티브 확인 창 표시 (변경 사항 없는 불러온 파일은 확인 생략 옵션 제공).
- **미니멀한 프레임리스 창**:
  - 상단의 얇은 드래그 영역으로 창 위치를 간편하게 이동.
  - 설정에서 초기 창 크기(`너비 × 높이`) 지정 가능.
  - 항상 위에 고정, 최소화, 전체화면 토글, 빠른 숨기기 버튼 지원.
- **에디터 커스터마이징 & 테마**:
  - 6가지 테마 지원: `Dark`, `Light`, `Nord`, `Sepia`, `Dracula`, `OLED`.
  - 실시간/원본 모드 모두에서 줄 번호 표시 토글 지원.
  - 글꼴 크기 조절 지원.

## 단축키

| 단축키 | 동작 |
| --- | --- |
| `Ctrl+Alt+J` | 글로벌 창 열기 / 숨기기 (설정에서 변경 가능) |
| `Ctrl+T` | 새 탭 생성 |
| `Ctrl+W` | 현재 탭 닫기 |
| `Ctrl+O` | 마크다운 파일 열기 |
| `Ctrl+S` | 현재 탭 저장 |
| `Ctrl+B` / `Ctrl+I` / `Ctrl+K` / `` Ctrl+` `` | 굵게 / 기울임 / 취소선 / 인라인 코드 (원본 모드) |
| `Ctrl+Shift+K` | 코드 블록 삽입 (원본 모드) |

## 시작하기

### 사전 요구 사항

- [Node.js](https://nodejs.org/) 및 [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/) 및 OS별 Tauri v2 빌드 환경

### 개발 모드 실행

```bash
pnpm install
pnpm tauri dev
```

### 빌드

```bash
pnpm tauri build
```

## 기술 스택

- **데스크톱 런타임**: [Tauri v2](https://v2.tauri.app/) (Rust)
- **프론트엔드**: React 19, TypeScript, Vite
- **에디터**: [TipTap](https://tiptap.dev/) & `tiptap-markdown`
- **아이콘**: [Lucide React](https://lucide.dev/)

## 설정 파일

환경설정은 OS 설정 디렉터리(Windows 기준 `%APPDATA%\com.justnote.app\settings.json`)에 저장되며, 앱 내 **환경설정** 창에서 직접 수정할 수 있습니다.

## 라이선스

이 프로젝트는 [MIT License](./LICENSE)를 따릅니다.
