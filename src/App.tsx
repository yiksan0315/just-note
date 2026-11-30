/**
 * @file App.tsx
 * @description just-note 메인 애플리케이션 컴포넌트
 * 
 * 애플리케이션의 최상위 진입점 컴포넌트로서, 다음 기능들을 총괄 관리합니다:
 * 1. 백엔드(Rust)와 환경설정(단축키, 테마, 자동실행, 항상 위) 로드 및 동기화
 * 2. 탭 생성/전환/닫기 및 메모 상태 관리 (`useNotes`)
 * 3. 커스텀 타이틀바 및 윈도우 조작(최소화, 트레이 숨김, 항상 위)
 * 4. 옵시디언 스타일의 인라인 실시간 마크다운 렌더링 및 원본 편집기 (`Editor`)
 * 5. 인앱 단축키 핸들링 (`useShortcuts`)
 * 6. 하단 상태 표시줄 (`StatusBar`) 및 환경설정 대화상자 (`SettingsModal`)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { AppSettings } from './types/note';
import { useNotes } from './hooks/useNotes';
import { useShortcuts } from './hooks/useShortcuts';
import { Header } from './components/Header';
import { Editor } from './components/Editor';
import { StatusBar } from './components/StatusBar';
import { SettingsModal } from './components/SettingsModal';

import './styles/themes.css';
import './styles/editor.css';
import './styles/app.css';

const DEFAULT_SETTINGS: AppSettings = {
  shortcut: 'Alt+Shift+N',
  theme: 'dark',
  autostart: false,
  always_on_top: false,
  default_mode: 'live',
  font_size: 15,
};

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
  } = useNotes(settings.default_mode);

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
    onCloseModal: () => setIsSettingsOpen(false),
    isModalOpen: isSettingsOpen,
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
        onMinimize={handleMinimize}
        onCloseToTray={handleCloseToTray}
      />

      {/* 2. 에디터 본문 (실시간 렌더링 / 마크다운 원본 전환 지원) */}
      <Editor
        content={activeTab?.content ?? ''}
        mode={activeTab?.mode ?? settings.default_mode}
        onChange={updateContent}
        fontSize={settings.font_size}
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
    </div>
  );
};

export default App;
