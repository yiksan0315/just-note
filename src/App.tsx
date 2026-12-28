/**
 * @file App.tsx
 * @description just-note 메인 애플리케이션 컴포넌트
 *
 * 애플리케이션의 최상위 진입점 컴포넌트로서, 다음 기능들을 총괄 관리합니다:
 * 1. 백엔드(Rust)와 환경설정(단축키, 테마, 자동실행, 항상 위) 로드 및 동기화
 * 2. 탭 생성/전환/닫기 및 메모 상태 관리 (`useNotes`)
 * 3. 커스텀 타이틀바 및 윈도우 조작(최소화, 전체화면 토글, 트레이 숨김, 항상 위)
 * 4. 옵시디언 스타일의 인라인 실시간 마크다운 렌더링 및 원본 편집기 (`Editor`)
 * 5. 인앱 단축키 핸들링 (`useShortcuts`)
 * 6. 하단 상태 표시줄 (`StatusBar`) 및 환경설정 대화상자 (`SettingsModal`)
 * 7. 캐러셀 형태 도움말 모달 (`HelpModal`)
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { AppSettings } from './types/note';
import { useNotes } from './hooks/useNotes';
import { useShortcuts } from './hooks/useShortcuts';
import { Header } from './components/Header';
import { Editor } from './components/Editor';
import { StatusBar } from './components/StatusBar';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';

import './styles/themes.css';
import './styles/editor.css';
import './styles/app.css';

const DEFAULT_SETTINGS: AppSettings = {
  shortcut: 'Ctrl+Alt+J',
  theme: 'dark',
  autostart: false,
  always_on_top: false,
  default_mode: 'live',
  font_size: 15,
  show_line_numbers: false,
  skip_close_confirm_if_clean: true,
  window_width: 780,
  window_height: 560,
};

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  /** 도움말 모달 열림 여부 */
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  /** 현재 전체화면 상태 (Rust 백엔드와 동기화) */
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** 창이 표시될 때 에디터 포커스를 트리거하기 위한 카운터 */
  const [focusTrigger, setFocusTrigger] = useState(0);
  const isModalOpenRef = useRef(false);
  isModalOpenRef.current = isSettingsOpen || isHelpOpen;

  // 메모 탭 관리 훅
  const {
    tabs,
    activeTabId,
    activeTab,
    setActiveTabId,
    createTab,
    closeTab,
    updateContent,
    toggleCurrentMode,
    openFile,
    saveFile,
  } = useNotes(settings.default_mode, settings.skip_close_confirm_if_clean);

  /**
   * 앱 구동 시 Rust 백엔드로부터 저장된 환경설정을 로드합니다.
   */
  useEffect(() => {
    async function loadInitialSettings() {
      try {
        const loaded = await invoke<AppSettings>('get_app_settings');
        if (loaded) {
          setSettings(loaded);
          document.documentElement.setAttribute('data-theme', loaded.theme);
        }
      } catch (err) {
        console.error('설정 로드 실패:', err);
      }
    }
    loadInitialSettings();
  }, []);

  /**
   * 테마 변경 시 HTML 루트의 data-theme 속성을 갱신합니다.
   */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  /**
   * 백엔드에서 창 표시 시 발행하는 'focus-editor' 이벤트를 수신하여 에디터에 포커스합니다.
   */
  useEffect(() => {
    let isMounted = true;
    const unlistenPromise = listen('focus-editor', () => {
      if (!isModalOpenRef.current) {
        setFocusTrigger((prev) => prev + 1);
      }
    });

    return () => {
      isMounted = false;
      unlistenPromise.then((unlisten) => {
        if (!isMounted) {
          unlisten();
        }
      });
    };
  }, []);

  /**
   * 사용자 설정 저장 핸들러
   */
  const handleSaveSettings = useCallback(async (newSettings: AppSettings) => {
    try {
      setSettings(newSettings);
      document.documentElement.setAttribute('data-theme', newSettings.theme);
      await invoke('save_app_settings', { settings: newSettings });
    } catch (err) {
      console.error('설정 저장 실패:', err);
    }
  }, []);

  /**
   * 윈도우 항상 위에 표시 토글
   */
  const handleToggleAlwaysOnTop = useCallback(async () => {
    const nextState = !settings.always_on_top;
    const updatedSettings = { ...settings, always_on_top: nextState };
    setSettings(updatedSettings);

    try {
      await invoke('set_always_on_top', { alwaysOnTop: nextState });
      await invoke('save_app_settings', { settings: updatedSettings });
    } catch (err) {
      console.error('항상 위에 표시 설정 실패:', err);
    }
  }, [settings]);

  /**
   * 윈도우 최소화
   */
  const handleMinimize = useCallback(async () => {
    try {
      await invoke('minimize_window');
    } catch (err) {
      console.error('윈도우 최소화 실패:', err);
    }
  }, []);

  /**
   * 전체화면 토글
   * Rust `toggle_fullscreen` 커맨드 호출 후 반환값(새 상태)으로 UI 갱신
   */
  const handleToggleFullscreen = useCallback(async () => {
    try {
      const newState = await invoke<boolean>('toggle_fullscreen');
      setIsFullscreen(newState);
    } catch (err) {
      console.error('전체화면 전환 실패:', err);
    }
  }, []);

  /**
   * 윈도우를 백그라운드 트레이로 숨김
   */
  const handleCloseToTray = useCallback(async () => {
    try {
      await invoke('hide_window');
    } catch (err) {
      console.error('트레이 숨김 실패:', err);
    }
  }, []);

  /**
   * 앱 완전 종료
   */
  const handleQuitApp = useCallback(async () => {
    try {
      await invoke('quit_app');
    } catch (err) {
      console.error('앱 종료 실패:', err);
    }
  }, []);

  // 인앱 단축키 바인딩
  useShortcuts({
    onNewTab: () => createTab(),
    onCloseTab: () => closeTab(activeTabId),
    onSave: saveFile,
    onOpen: openFile,
    onToggleMode: toggleCurrentMode,
    onOpenSettings: () => setIsSettingsOpen(true),
    onCloseModal: () => {
      setIsSettingsOpen(false);
      setIsHelpOpen(false);
    },
    isModalOpen: isSettingsOpen || isHelpOpen,
  });

  return (
    <div className="app-container">
      {/* 1. 커스텀 타이틀바 및 탭 바 */}
      <Header
        tabs={tabs}
        activeTabId={activeTabId}
        onNewTab={() => createTab()}
        onSelectTab={setActiveTabId}
        onCloseTab={(id, e) => {
          e.stopPropagation();
          closeTab(id);
        }}
        onToggleMode={toggleCurrentMode}
        onOpenFile={openFile}
        onSaveFile={saveFile}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        alwaysOnTop={settings.always_on_top}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onMinimize={handleMinimize}
        onToggleFullscreen={handleToggleFullscreen}
        isFullscreen={isFullscreen}
        onCloseToTray={handleCloseToTray}
      />

      {/* 2. 에디터 본문 (실시간 렌더링 / 마크다운 원본 전환 지원) */}
      <Editor
        content={activeTab?.content ?? ''}
        mode={activeTab?.mode ?? settings.default_mode}
        onChange={updateContent}
        fontSize={settings.font_size}
        showLineNumbers={settings.show_line_numbers}
        focusTrigger={focusTrigger}
      />

      {/* 3. 하단 상태 표시줄 */}
      <StatusBar activeTab={activeTab} shortcut={settings.shortcut} />

      {/* 4. 환경설정 모달 */}
      {isSettingsOpen && (
        <SettingsModal
          currentSettings={settings}
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleSaveSettings}
          onQuitApp={handleQuitApp}
        />
      )}

      {/* 5. 도움말 모달 (캐러셀 카드) */}
      {isHelpOpen && (
        <HelpModal onClose={() => setIsHelpOpen(false)} />
      )}
    </div>
  );
};

export default App;
