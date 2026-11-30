/**
 * @file StatusBar.tsx
 * @description 하단 상태 표시줄 컴포넌트
 * 
 * 현재 메모의 저장 상태(임시 메모 여부 및 파일 경로), 글자 수, 단어 수, 줄 수,
 * 그리고 전역 호출 단축키 안내를 간결하게 표시합니다.
 */

import React from 'react';
import { NoteTab } from '../types/note';
import { calculateTextStats } from '../utils/markdown';

interface StatusBarProps {
  /** 현재 활성화된 탭 */
  activeTab: NoteTab | undefined;
  /** 현재 등록된 글로벌 단축키 문자열 */
  shortcut: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ activeTab, shortcut }) => {
  const stats = calculateTextStats(activeTab?.content ?? '');

  return (
    <footer className="status-bar">
      <div className="status-bar-left">
        <span className="status-badge">
          {activeTab?.filePath ? (
            <span title={activeTab.filePath}>
              {activeTab.filePath.length > 35
                ? '...' + activeTab.filePath.slice(-32)
                : activeTab.filePath}
            </span>
          ) : (
            <span>임시 메모 (자동 보존)</span>
          )}
        </span>
        <span>•</span>
        <span>{activeTab?.mode === 'live' ? '실시간 렌더링' : '마크다운 원본'}</span>
      </div>

      <div className="status-bar-right">
        <span>{stats.characters} 자</span>
        <span>{stats.words} 단어</span>
        <span>{stats.lines} 줄</span>
        <span>•</span>
        <span title="어디서나 이 단축키로 메모를 호출할 수 있습니다">
          호출: {shortcut}
        </span>
      </div>
    </footer>
  );
};
