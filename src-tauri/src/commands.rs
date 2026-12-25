//! commands.rs - 프론트엔드와 통신하는 Tauri IPC 커맨드 정의
//!
//! 이 모듈은 프론트엔드(React)에서 호출 가능한 모든 Tauri 커맨드를 수납합니다.
//! - 설정 조회 및 저장 (`get_app_settings`, `save_app_settings`)
//! - 윈도우 제어 (`minimize_window`, `hide_window`, `set_always_on_top`, `quit_app`)
//! - 마크다운 파일 I/O (`open_markdown_file`, `save_markdown_file_as`, `save_markdown_to_path`)

use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager, WebviewWindow};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::settings::{load_settings_from_disk, save_settings_to_disk, AppSettings};

/// 현재 설정 조회
#[tauri::command]
pub fn get_app_settings(app: AppHandle) -> Result<AppSettings, String> {
    Ok(load_settings_from_disk(&app))
}

/// 설정 저장 및 시스템 서비스(단축키, 시작 프로그램, 항상 위) 갱신
#[tauri::command]
pub fn save_app_settings(app: AppHandle, settings: AppSettings) -> Result<AppSettings, String> {
    // 1. 디스크에 설정 저장
    save_settings_to_disk(&app, &settings)?;

    // 2. 메인 윈도우 항상 위에 표시 속성 갱신
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(settings.always_on_top);
    }

    // 3. 윈도우 시작 시 자동 실행(autostart) 상태 갱신
    let autostart_mgr = app.autolaunch();
    if settings.autostart {
        let _ = autostart_mgr.enable();
    } else {
        let _ = autostart_mgr.disable();
    }

    // 4. 글로벌 단축키 갱신
    let global_shortcut = app.global_shortcut();
    let _ = global_shortcut.unregister_all();
    if let Ok(parsed) = settings.shortcut.parse::<Shortcut>() {
        let _ = global_shortcut.register(parsed);
    }

    Ok(settings)
}

/// 윈도우 최소화
#[tauri::command]
pub fn minimize_window(window: WebviewWindow) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

/// 윈도우를 숨겨 백그라운드 트레이로 이동
#[tauri::command]
pub fn hide_window(window: WebviewWindow) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())
}

/// 윈도우 항상 위에 표시 토글/설정
#[tauri::command]
pub fn set_always_on_top(window: WebviewWindow, always_on_top: bool) -> Result<(), String> {
    window.set_always_on_top(always_on_top).map_err(|e| e.to_string())
}

/// 윈도우 전체화면 상태를 토글합니다.
/// - 현재 전체화면이면 해제, 아니면 전체화면으로 전환
#[tauri::command]
pub fn toggle_fullscreen(window: WebviewWindow) -> Result<bool, String> {
    // 현재 전체화면 여부 확인
    let is_fullscreen = window.is_fullscreen().map_err(|e| e.to_string())?;
    // 반대 상태로 토글
    window
        .set_fullscreen(!is_fullscreen)
        .map_err(|e| e.to_string())?;
    // 토글 후 새 상태를 반환 (프론트엔드 UI 갱신용)
    Ok(!is_fullscreen)
}

/// 앱 완전 종료
#[tauri::command]
pub fn quit_app(app: AppHandle) {
    app.exit(0);
}

/// 파일 열기 대화상자 결과 모델
#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct FileOpenResult {
    /// 열린 파일의 절대 경로
    pub path: String,
    /// 파일 이름 (예: "project.md")
    pub name: String,
    /// 파일의 텍스트 본문
    pub content: String,
}

/// 파일 저장 대화상자 결과 모델
#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct FileSaveResult {
    /// 저장된 파일의 절대 경로
    pub path: String,
    /// 저장된 파일 이름
    pub name: String,
}

/// 네이티브 파일 다이얼로그를 통해 마크다운 파일을 선택하고 본문을 읽어옵니다.
#[tauri::command]
pub async fn open_markdown_file(app: AppHandle) -> Result<Option<FileOpenResult>, String> {
    let file_path = app
        .dialog()
        .file()
        .add_filter("Markdown Files", &["md", "markdown", "txt"])
        .add_filter("All Files", &["*"])
        .blocking_pick_file();

    match file_path {
        Some(path_buf) => {
            let path = path_buf.to_string();
            let std_path = PathBuf::from(&path);
            let name = std_path
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("Untitled.md")
                .to_string();

            let content = fs::read_to_string(&std_path)
                .map_err(|e| format!("파일 읽기 실패: {}", e))?;

            Ok(Some(FileOpenResult { path, name, content }))
        }
        None => Ok(None),
    }
}

/// 네이티브 파일 다이얼로그를 통해 '다른 이름으로 저장'을 수행합니다.
#[tauri::command]
pub async fn save_markdown_file_as(
    app: AppHandle,
    content: String,
    default_name: Option<String>,
) -> Result<Option<FileSaveResult>, String> {
    let default_file_name = default_name.unwrap_or_else(|| "note.md".to_string());

    let file_path = app
        .dialog()
        .file()
        .set_file_name(&default_file_name)
        .add_filter("Markdown Files", &["md", "markdown", "txt"])
        .add_filter("All Files", &["*"])
        .blocking_save_file();

    match file_path {
        Some(path_buf) => {
            let path = path_buf.to_string();
            let std_path = PathBuf::from(&path);
            let name = std_path
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("note.md")
                .to_string();

            fs::write(&std_path, content)
                .map_err(|e| format!("파일 쓰기 실패: {}", e))?;

            Ok(Some(FileSaveResult { path, name }))
        }
        None => Ok(None),
    }
}

/// 기존에 연결된 파일 경로에 즉시 덮어쓰기 저장합니다.
#[tauri::command]
pub fn save_markdown_to_path(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| format!("파일 저장 실패: {}", e))?;
    Ok(())
}
