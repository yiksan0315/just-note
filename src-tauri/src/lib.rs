//! just-note - Core Tauri Backend Library
//!
//! 이 모듈은 just-note의 핵심 백그라운드 상주 로직, 글로벌 단축키 등록,
//! 시스템 트레이 아이콘 관리, 설정 영속화 및 네이티브 파일 I/O 명령을 담당합니다.
//!
//! # 아키텍처 개요
//! 1. **백그라운드 상주 및 트레이 관리**:
//!    - 사용자가 창을 닫아도 프로세스가 종료되지 않고 시스템 트레이로 숨김 처리됩니다.
//!    - 트레이 아이콘 좌클릭 또는 단축키로 언제든 창을 즉시 호출(0ms에 가깝게)합니다.
//! 2. **글로벌 단축키 (Global Shortcut)**:
//!    - 백그라운드 상태에서 글로벌 단축키(기본값: Ctrl+Alt+J) 입력 시 창을 활성화합니다.
//!    - 이미 창이 활성화되어 있고 작성 중인 내용이 있다면 프론트엔드로 이벤트를 전송하여
//!      새 탭을 자동으로 생성합니다.
//! 3. **싱글 인스턴스 (Single Instance)**:
//!    - 백그라운드 실행 중 새 프로세스가 실행되면 기존 창을 화면 전면으로 포커스하고 새 탭을 생성합니다.
//! 4. **설정 영속화 (Settings Persistence)**:
//!    - 사용자 단축키, 테마, 시작 프로그램 등록 여부, 항상 위에 표시 등을 로컬 JSON에 보관합니다.

pub mod commands;
pub mod settings;

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager, WebviewWindow,
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

use crate::commands::*;
use crate::settings::load_settings_from_disk;

/// 창을 화면에 표시하고 포커스를 부여하는 헬퍼 함수
fn show_and_focus_window(window: &WebviewWindow) {
    let _ = window.show();
    let _ = window.unminimize();
    let _ = window.set_focus();
    let _ = window.emit("focus-editor", ());
}

/// just-note 어플리케이션 진입점 및 빌더 구성 함수
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // 1. 단일 인스턴스 플러그인 (중복 실행 방지 및 기존 창 포커스)
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                show_and_focus_window(&window);
                let _ = window.emit("quick-note-summoned", ());
            }
        }))
        // 2. 기본 플러그인 등록
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        // 3. 글로벌 단축키 플러그인 핸들러 등록
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        if let Some(window) = app.get_webview_window("main") {
                            let is_visible = window.is_visible().unwrap_or(false);
                            if !is_visible {
                                // 창이 숨겨진 상태이면 즉시 화면에 띄우고 포커스
                                show_and_focus_window(&window);
                            } else {
                                // Hide the window to the background tray while preserving
                                // all current tabs and unsaved editor contents in memory.
                                let _ = window.hide();
                            }
                        }
                    }
                })
                .build(),
        )
        // 4. Tauri 커맨드 핸들러 등록
        .invoke_handler(tauri::generate_handler![
            get_app_settings,
            save_app_settings,
            minimize_window,
            hide_window,
            set_always_on_top,
            toggle_fullscreen,
            quit_app,
            open_markdown_file,
            save_markdown_file_as,
            save_markdown_to_path,
        ])
        // 5. 셋업 단계: 트레이 아이콘 구성 및 초기 단축키 등록
        .setup(|app| {
            let handle = app.handle().clone();

            // 설정 로드 및 글로벌 단축키 초기 등록
            let settings = load_settings_from_disk(&handle);
            if let Ok(parsed) = settings.shortcut.parse::<Shortcut>() {
                let _ = handle.global_shortcut().register(parsed);
            }

            // 메인 윈도우 참조 및 초기 크기/항상 위 설정 적용
            let started_minimized = std::env::args().any(|arg| arg == "--minimized");
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_top(settings.always_on_top);
                let width = settings.window_width.max(480) as f64;
                let height = settings.window_height.max(360) as f64;
                let _ = window.set_size(tauri::LogicalSize::new(width, height));
                if !started_minimized {
                    show_and_focus_window(&window);
                }
            }

            // 시스템 트레이 메뉴 구성
            let toggle_item = MenuItem::with_id(
                app,
                "toggle_window",
                "메모 열기 / 숨기기 (Toggle)",
                true,
                None::<&str>,
            )?;
            let new_tab_item = MenuItem::with_id(
                app,
                "new_tab",
                "새 메모 작성 (New Tab)",
                true,
                None::<&str>,
            )?;
            let quit_item = MenuItem::with_id(
                app,
                "quit_app",
                "just-note 종료 (Quit)",
                true,
                None::<&str>,
            )?;

            let tray_menu = Menu::with_items(app, &[&new_tab_item, &toggle_item, &quit_item])?;

            // 트레이 아이콘 빌더
            let _tray = TrayIconBuilder::new()
                .menu(&tray_menu)
                .show_menu_on_left_click(false)
                .tooltip("just-note")
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "new_tab" => {
                        if let Some(window) = app.get_webview_window("main") {
                            show_and_focus_window(&window);
                            let _ = window.emit("quick-note-summoned", ());
                        }
                    }
                    "toggle_window" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let is_visible = window.is_visible().unwrap_or(false);
                            if is_visible {
                                let _ = window.hide();
                            } else {
                                show_and_focus_window(&window);
                            }
                        }
                    }
                    "quit_app" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let is_visible = window.is_visible().unwrap_or(false);
                            if is_visible {
                                let _ = window.hide();
                            } else {
                                show_and_focus_window(&window);
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        // 6. 창 이벤트 인터셉트: 닫기 버튼 누르면 종료 대신 백그라운드 트레이로 숨김
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running just-note application");
}
