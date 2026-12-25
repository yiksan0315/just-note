/**
 * @file note.ts
 * @description just-note의 핵심 데이터 모델 및 설정 인터페이스 정의
 * 
 * 이 파일은 탭(Tab) 관리, 메모 콘텐츠 상태, 그리고 사용자 환경설정과 관련된
 * 모든 TypeScript 인터페이스와 타입을 정의합니다.
 */

/**
 * 에디터 표시 모드
 * - 'live': 옵시디언(Obsidian)과 유사한 단일 화면 인라인 실시간 마크다운 렌더링 모드
 * - 'raw': 서식 기호(#, **, -, 등)가 그대로 표시되는 순수 마크다운 텍스트 원본 편집 모드
 */
export type EditorMode = 'live' | 'raw';

/**
 * 지원하는 테마 식별자
 * - 'dark': 모던 차콜 & 딥 그레이 (옵시디언 다크 스타일)
 * - 'light': 클린 스노우 & 웜 그레이 (노션 라이트 스타일)
 * - 'nord': 북유럽 감성의 차분한 블루 그레이
 * - 'sepia': 종이책 질감의 따뜻한 베이지
 * - 'dracula': 퍼플 & 네온 포인트의 생동감 넘치는 테마
 * - 'oled': 배터리 절약 및 극도의 대비를 위한 트루 블랙
 */
export type AppTheme = 'dark' | 'light' | 'nord' | 'sepia' | 'dracula' | 'oled';

/**
 * 단일 메모 탭의 상태를 나타내는 인터페이스
 */
export interface NoteTab {
  /** 탭 고유 식별자 (UUID v4) */
  id: string;
  /** 탭 제목 (내용의 첫 줄에서 자동 추출되거나 파일명으로 지정됨) */
  title: string;
  /** 메모 마크다운 본문 문자열 */
  content: string;
  /** 로컬 파일과 연동된 경우의 절대 경로 (임시 메모일 경우 null) */
  filePath: string | null;
  /** 파일 저장 후 변경사항이 있는지 여부 */
  isDirty: boolean;
  /** 해당 탭의 현재 에디터 보기 모드 ('live' 또는 'raw') */
  mode: EditorMode;
  /** 마지막 수정 타임스탬프 (ms) */
  updatedAt: number;
}

/**
 * Rust 백엔드와 동기화되는 사용자 환경설정 인터페이스
 */
export interface AppSettings {
  /** 전역 호출 단축키 (예: 'Ctrl+Alt+J') */
  shortcut: string;
  /** 활성화된 UI 테마 */
  theme: AppTheme;
  /** 컴퓨터 시작 시 백그라운드로 자동 실행 여부 */
  autostart: boolean;
  /** 윈도우 창 항상 위에 표시 여부 */
  always_on_top: boolean;
  /** 새 메모 생성 시 기본 에디터 모드 */
  default_mode: EditorMode;
  /** 에디터 기본 폰트 크기 (px) */
  font_size: number;
  /** Whether to display line numbers in the raw markdown editor */
  show_line_numbers: boolean;
  /** Whether to display the quick hide/toggle button in the header */
  show_toggle_button: boolean;
  /** Whether to skip the close confirmation dialog for opened files with no unsaved changes */
  skip_close_confirm_if_clean: boolean;
  /** Initial window width (logical pixels) applied on startup */
  window_width: number;
  /** Initial window height (logical pixels) applied on startup */
  window_height: number;
}

/**
 * 파일 열기/저장 결과 객체 타입
 */
export interface FileResult {
  path: string;
  name: string;
  content?: string;
}
