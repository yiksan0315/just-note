/**
 * @file useShortcuts.ts
 * @description 앱 내부 단축키 바인딩 커스텀 훅
 *
 * 에디터 창이 활성화되어 있을 때 빠르게 조작할 수 있는
 * 주요 단축키(Ctrl+T, Ctrl+W, Ctrl+S, Ctrl+O, Ctrl+E, Ctrl+,)를 등록합니다.
 *
 * # 마크다운 서식 단축키 (Ctrl+B, Ctrl+I 등)는
 *   LiveEditor(TipTap)와 RawEditor(textarea)에서 각자 처리하므로
 *   여기서는 등록하지 않습니다. (이 훅은 전역 앱 단축키만 담당)
 */

import { useEffect } from 'react';

interface ShortcutHandlers {
  onNewTab: () => void;
  onCloseTab: () => void;
  onSave: () => void;
  onOpen: () => void;
  onToggleMode: () => void;
  onOpenSettings: () => void;
  onCloseModal?: () => void;
  isModalOpen?: boolean;
}

export function useShortcuts({
  onNewTab,
  onCloseTab,
  onSave,
  onOpen,
  onToggleMode,
  onOpenSettings,
  onCloseModal,
  isModalOpen,
}: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape: 모달이 열려있으면 모달 닫기
      if (e.key === 'Escape') {
        if (isModalOpen && onCloseModal) {
          e.preventDefault();
          onCloseModal();
          return;
        }
      }

      // Ctrl 또는 Cmd 키 조합 처리
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      if (!isCtrlOrMeta) return;

      switch (e.key.toLowerCase()) {
        case 't': // 새 탭
          e.preventDefault();
          onNewTab();
          break;
        case 'w': // 탭 닫기
          e.preventDefault();
          onCloseTab();
          break;
        case 's': // 저장
          e.preventDefault();
          onSave();
          break;
        case 'o': // 파일 열기
          e.preventDefault();
          onOpen();
          break;
        case 'e': // 실시간 <-> 원본 모드 전환
          e.preventDefault();
          onToggleMode();
          break;
        case ',': // 환경설정 모달 열기
          e.preventDefault();
          onOpenSettings();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    onNewTab,
    onCloseTab,
    onSave,
    onOpen,
    onToggleMode,
    onOpenSettings,
    onCloseModal,
    isModalOpen,
  ]);
}
