/**
 * @file Header.tsx
 * @description 커스텀 윈도우 타이틀바 및 탭 바 / 툴바 컴포넌트
 *
 * 윈도우 드래그 영역(`data-tauri-drag-region`), 탭 목록 및 추가 버튼,
 * 에디터 모드 전환(실시간 라이브 vs 마크다운 원본), 파일 열기/저장,
 * 도움말(?), 항상 위에 표시 핀, 설정 열기,
 * 윈도우 최소화 / 전체화면 토글 / 닫기(트레이 숨김) 제어를 담당합니다.
 */

import React from 'react';
import {
  Plus,
  Eye,
  EyeOff,
  Code2,
  FolderOpen,
  Save,
  Pin,
  Settings,
  Minus,
  X,
  Maximize2,
  Minimize2,
  HelpCircle,
} from 'lucide-react';
import { NoteTab } from '../types/note';
import { TabItem } from './TabItem';

interface HeaderProps {
  /** 탭 목록 */
  tabs: NoteTab[];
  /** 현재 활성화된 탭 ID */
  activeTabId: string;
  /** 새 탭 추가 핸들러 */
  onNewTab: () => void;
  /** 탭 선택 핸들러 */
  onSelectTab: (id: string) => void;
  /** 탭 닫기 핸들러 */
  onCloseTab: (id: string, e: React.MouseEvent) => void;
  /** 현재 활성 탭의 모드 토글 핸들러 */
  onToggleMode: () => void;
  /** 파일 열기 핸들러 */
  onOpenFile: () => void;
  /** 파일 저장 핸들러 */
  onSaveFile: () => void;
  /** 항상 위에 표시 토글 핸들러 */
  onToggleAlwaysOnTop: () => void;
  /** 현재 항상 위에 표시 여부 */
  alwaysOnTop: boolean;
  /** 설정 모달 열기 핸들러 */
  onOpenSettings: () => void;
  /** 도움말 모달 열기 핸들러 */
  onOpenHelp: () => void;
  /** 윈도우 최소화 핸들러 */
  onMinimize: () => void;
  /** 윈도우 전체화면 토글 핸들러 */
  onToggleFullscreen: () => void;
  /** 현재 전체화면 상태 여부 */
  isFullscreen: boolean;
  /** 윈도우 닫기 (백그라운드 트레이 숨김) 핸들러 */
  onCloseToTray: () => void;
  /** Whether to show the dedicated show/hide toggle icon button */
  showToggleButton: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  tabs,
  activeTabId,
  onNewTab,
  onSelectTab,
  onCloseTab,
  onToggleMode,
  onOpenFile,
  onSaveFile,
  onToggleAlwaysOnTop,
  alwaysOnTop,
  onOpenSettings,
  onOpenHelp,
  onMinimize,
  onToggleFullscreen,
  isFullscreen,
  onCloseToTray,
  showToggleButton,
}) => {
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const isLiveMode = activeTab?.mode === 'live';

  return (
    <header className="titlebar" data-tauri-drag-region>
      {/*
        Very thin top drag strip above the tab row.
        Provides a subtle visual grab handle and a dedicated Tauri drag region
        so users can easily reposition the frameless window without hitting tabs.
      */}
      <div
        className="window-drag-strip"
        data-tauri-drag-region
        title="드래그하여 창 이동"
      >
        <div className="window-drag-handle" aria-hidden="true" />
      </div>

      {/* Main titlebar row containing tabs and toolbar actions */}
      <div className="titlebar-row" data-tauri-drag-region>
        {/* 좌측 탭 리스트 및 새 탭 버튼 */}
        <div className="tabs-scroll-area" data-tauri-drag-region>
          {tabs.map((tab) => (
            <TabItem
              key={tab.id}
              tab={tab}
              isActive={tab.id === activeTabId}
              onSelect={onSelectTab}
              onClose={onCloseTab}
            />
          ))}

          <button
            className="new-tab-btn"
            onClick={onNewTab}
            title="새 메모 탭 생성 (Ctrl+T)"
          >
            <Plus size={15} />
          </button>
        </div>

        {/* 우측 툴바 액션 및 윈도우 제어 버튼 */}
        <div className="header-actions">
          {/* 라이브 렌더링 / 마크다운 원본 전환 토글 */}
          <button
            className={`mode-toggle-btn ${isLiveMode ? 'live-active' : ''}`}
            onClick={onToggleMode}
            title={isLiveMode ? '마크다운 원본 모드로 전환' : '실시간 렌더링 모드로 전환'}
          >
            {isLiveMode ? (
              <>
                <Eye size={13} />
                <span>실시간</span>
              </>
            ) : (
              <>
                <Code2 size={13} />
                <span>원본</span>
              </>
            )}
          </button>

          {/* 파일 열기 */}
          <button
            className="icon-action-btn"
            onClick={onOpenFile}
            title="파일 불러오기 (Ctrl+O)"
          >
            <FolderOpen size={15} />
          </button>

          {/* 파일 저장 */}
          <button
            className="icon-action-btn"
            onClick={onSaveFile}
            title="파일 저장 (Ctrl+S)"
          >
            <Save size={15} />
          </button>

          {/* 도움말 버튼: 파일 저장 옆에 위치 */}
          <button
            className="icon-action-btn help-btn"
            onClick={onOpenHelp}
            title="도움말 보기 (?)"
          >
            <HelpCircle size={15} />
          </button>

          {/* 항상 위에 표시 토글 */}
          <button
            className={`icon-action-btn ${alwaysOnTop ? 'pinned' : ''}`}
            onClick={onToggleAlwaysOnTop}
            title={alwaysOnTop ? '항상 위에 표시 해제' : '항상 위에 고정'}
          >
            <Pin size={15} />
          </button>

          {/* 설정 */}
          <button
            className="icon-action-btn"
            onClick={onOpenSettings}
            title="환경설정"
          >
            <Settings size={15} />
          </button>

          {/* Optional quick hide/toggle icon button */}
          {showToggleButton && (
            <button
              className="icon-action-btn"
              onClick={onCloseToTray}
              title="메모 숨기기 (단축키로 다시 열기)"
            >
              <EyeOff size={15} />
            </button>
          )}

          <div className="action-divider" />

          {/* 윈도우 최소화 */}
          <button
            className="window-ctrl-btn"
            onClick={onMinimize}
            title="최소화"
          >
            <Minus size={14} />
          </button>

          {/* 전체화면 토글 버튼 */}
          <button
            className="window-ctrl-btn"
            onClick={onToggleFullscreen}
            title={isFullscreen ? '전체화면 해제' : '전체화면'}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>

          {/* 백그라운드 트레이로 숨김 (닫기 버튼) */}
          <button
            className="window-ctrl-btn close-btn"
            onClick={onCloseToTray}
            title="백그라운드로 숨기기 (단축키로 즉시 재호출)"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </header>
  );
};
