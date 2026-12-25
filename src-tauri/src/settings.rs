//! settings.rs - 사용자 설정 데이터 모델 및 디스크 I/O 관리
//!
//! 이 모듈은 just-note의 사용자 환경설정을 정의하고
//! 로컬 디스크(`%APPDATA%/just-note/settings.json`)에 안전하게 저장 및 로드하는 기능을 제공합니다.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

fn default_show_line_numbers() -> bool {
    false
}

fn default_show_toggle_button() -> bool {
    true
}

fn default_skip_close_confirm_if_clean() -> bool {
    true
}

fn default_window_width() -> u32 {
    780
}

fn default_window_height() -> u32 {
    560
}

/// just-note 사용자 환경설정 구조체
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppSettings {
    /// 글로벌 단축키 문자열 (기본값: "Ctrl+Alt+J")
    pub shortcut: String,
    /// 테마 ("dark", "light", "nord", "sepia", "dracula", "oled")
    pub theme: String,
    /// 윈도우 시작 시 자동 실행 여부
    pub autostart: bool,
    /// 창 항상 위에 표시 여부
    pub always_on_top: bool,
    /// 기본 마크다운 모드 ("live": 실시간 렌더링, "raw": 원본 마크다운)
    pub default_mode: String,
    /// 에디터 기본 폰트 크기 (px)
    pub font_size: u32,
    /// Whether to display line numbers in the raw markdown editor
    #[serde(default = "default_show_line_numbers")]
    pub show_line_numbers: bool,
    /// Whether to display the quick hide/toggle button in the header
    #[serde(default = "default_show_toggle_button")]
    pub show_toggle_button: bool,
    /// Whether to skip the close confirmation dialog for opened files with no unsaved changes
    #[serde(default = "default_skip_close_confirm_if_clean")]
    pub skip_close_confirm_if_clean: bool,
    /// Initial window width (logical pixels) applied on startup
    #[serde(default = "default_window_width")]
    pub window_width: u32,
    /// Initial window height (logical pixels) applied on startup
    #[serde(default = "default_window_height")]
    pub window_height: u32,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            shortcut: "Ctrl+Alt+J".to_string(),
            theme: "dark".to_string(),
            autostart: false,
            always_on_top: false,
            default_mode: "live".to_string(),
            font_size: 15,
            show_line_numbers: default_show_line_numbers(),
            show_toggle_button: default_show_toggle_button(),
            skip_close_confirm_if_clean: default_skip_close_confirm_if_clean(),
            window_width: default_window_width(),
            window_height: default_window_height(),
        }
    }
}

/// 설정 파일이 위치할 전체 경로를 반환합니다.
/// 디렉터리가 없을 경우 자동으로 생성합니다.
pub fn get_settings_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    let app_config_dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("설정 디렉터리 경로 확인 실패: {}", e))?;

    if !app_config_dir.exists() {
        fs::create_dir_all(&app_config_dir)
            .map_err(|e| format!("설정 디렉터리 생성 실패: {}", e))?;
    }

    Ok(app_config_dir.join("settings.json"))
}

/// 디스크에서 설정을 읽어오며, 파일이 없거나 파싱 실패 시 기본값을 반환합니다.
pub fn load_settings_from_disk(app: &AppHandle) -> AppSettings {
    match get_settings_file_path(app) {
        Ok(path) => {
            if path.exists() {
                if let Ok(data) = fs::read_to_string(&path) {
                    if let Ok(settings) = serde_json::from_str::<AppSettings>(&data) {
                        return settings;
                    }
                }
            }
            AppSettings::default()
        }
        Err(_) => AppSettings::default(),
    }
}

/// 현재 설정을 JSON 형식으로 포맷팅하여 디스크에 저장합니다.
pub fn save_settings_to_disk(app: &AppHandle, settings: &AppSettings) -> Result<(), String> {
    let path = get_settings_file_path(app)?;
    let serialized = serde_json::to_string_pretty(settings)
        .map_err(|e| format!("설정 직렬화 실패: {}", e))?;
    fs::write(path, serialized).map_err(|e| format!("설정 파일 쓰기 실패: {}", e))?;
    Ok(())
}
