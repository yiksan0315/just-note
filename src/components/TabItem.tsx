/**
 * @file TabItem.tsx
 * @description 단일 메모 탭 컴포넌트
 * 
 * 탭 제목 표시, 활성화 여부 표시, 변경사항 미저장(dirty) 표시 점,
 * 그리고 탭 닫기(X) 액션을 제공합니다.
 */

import React from 'react';
import { X } from 'lucide-react';
import { NoteTab } from '../types/note';

interface TabItemProps {
  /** 탭 데이터 */
  tab: NoteTab;
  /** 현재 선택된 활성 탭 여부 */
  isActive: boolean;
  /** 탭 선택 콜백 */
  onSelect: (id: string) => void;
  /** 탭 닫기 콜백 */
  onClose: (id: string, e: React.MouseEvent) => void;
}

export const TabItem: React.FC<TabItemProps> = ({
  tab,
  isActive,
  onSelect,
  onClose,
}) => {
  /**
   * Handles mouse button presses on the tab.
   * Middle-clicking (button === 1) closes the tab and prevents the browser's
   * default autoscroll behavior.
   */
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault();
      onClose(tab.id, e);
    }
  };

  return (
    <div
      className={`tab-item ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(tab.id)}
      onMouseDown={handleMouseDown}
      title={tab.filePath ? `${tab.title}\n(${tab.filePath})` : tab.title}
    >
      {tab.isDirty && <span className="dirty-indicator" title="저장되지 않은 변경사항" />}
      <span className="tab-title">{tab.title}</span>
      <button
        className="tab-close-btn"
        onClick={(e) => onClose(tab.id, e)}
        title="탭 닫기 (Ctrl+W)"
      >
        <X size={12} />
      </button>
    </div>
  );
};
