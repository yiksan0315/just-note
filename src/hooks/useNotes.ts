/**
 * @file useNotes.ts
 * @description 메모 탭 라이프사이클 및 네이티브 파일 I/O 연동 커스텀 훅
 * 
 * 탭 생성, 탭 닫기, 내용 수정 시 자동 제목 추출 및 dirty 상태 관리,
 * 전역 단축키 호출에 따른 지능형 새 탭 분기 로직,
 * 그리고 Tauri 백엔드 커맨드를 통한 파일 열기/저장 기능을 캡슐화합니다.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { confirm } from '@tauri-apps/plugin-dialog';
import { listen } from '@tauri-apps/api/event';
import { NoteTab, EditorMode, FileResult } from '../types/note';
import { extractTitleFromContent } from '../utils/markdown';

/**
 * 초기 빈 탭을 생성하는 팩토리 함수
 */
function createNewEmptyTab(defaultMode: EditorMode = 'live'): NoteTab {
  return {
    id: crypto.randomUUID(),
    title: '새 메모',
    content: '',
    filePath: null,
    isDirty: false,
    mode: defaultMode,
    updatedAt: Date.now(),
  };
}

export function useNotes(
  defaultMode: EditorMode = 'live',
  skipCloseConfirmIfClean = true
) {
  const [tabs, setTabs] = useState<NoteTab[]>([createNewEmptyTab(defaultMode)]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);

  /**
   * 새 탭 생성
   * 
   * @param initialContent 초기 내용 (선택 사항)
   * @param filePath 연동할 로컬 파일 경로 (선택 사항)
   * @param title 탭 제목 (선택 사항)
   */
  const createTab = useCallback(
    (initialContent = '', filePath: string | null = null, title?: string) => {
      const newTab: NoteTab = {
        id: crypto.randomUUID(),
        title: title || extractTitleFromContent(initialContent),
        content: initialContent,
        filePath,
        isDirty: false,
        mode: defaultMode,
        updatedAt: Date.now(),
      };

      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
      return newTab;
    },
    [defaultMode, skipCloseConfirmIfClean]
  );

  // Keep latest tabs/activeTabId in refs so async closeTab never reads stale closures
  const tabsRef = useRef(tabs);
  const activeTabIdRef = useRef(activeTabId);
  const isClosingRef = useRef(false);

  useEffect(() => {
    tabsRef.current = tabs;
  }, [tabs]);

  useEffect(() => {
    activeTabIdRef.current = activeTabId;
  }, [activeTabId]);

  /**
   * Closes a tab by ID.
   * If the tab contains non-whitespace content, prompts the user with a native
   * Tauri confirmation dialog before removing the tab from state.
   * Uses refs and an in-flight guard to avoid stale closures, double dialogs,
   * and side effects inside React state updaters.
   *
   * @param id ID of the tab to close
   */
  const closeTab = useCallback(
    async (id: string) => {
      if (isClosingRef.current) return;

      const currentTabs = tabsRef.current;
      const targetTab = currentTabs.find((t) => t.id === id);
      if (!targetTab) return;

      const isCleanOpenedFile = Boolean(targetTab.filePath) && !targetTab.isDirty;
      if (
        targetTab.content.trim().length > 0 &&
        !(skipCloseConfirmIfClean && isCleanOpenedFile)
      ) {
        isClosingRef.current = true;
        try {
          const confirmed = await confirm(
            `"${targetTab.title}" 탭에 작성된 내용이 있습니다. 정말 닫으시겠습니까?`,
            {
              title: '탭 닫기 확인',
              kind: 'warning',
              okLabel: '닫기',
              cancelLabel: '취소',
            }
          );
          if (!confirmed) return;
        } finally {
          isClosingRef.current = false;
        }
      }

      // Re-read latest state after await to compute the next tab list cleanly
      const latestTabs = tabsRef.current;
      const latestActiveId = activeTabIdRef.current;
      const remaining = latestTabs.filter((t) => t.id !== id);

      if (remaining.length === 0) {
        // 마지막 탭을 닫았을 경우 새로운 빈 탭 하나를 자동 생성하여 유지
        const blank = createNewEmptyTab(defaultMode);
        setTabs([blank]);
        setActiveTabId(blank.id);
        return;
      }

      // 닫힌 탭이 활성화 탭이었다면 다른 탭으로 포커스 이동
      if (id === latestActiveId) {
        const closedIndex = latestTabs.findIndex((t) => t.id === id);
        const nextIndex = Math.max(0, closedIndex - 1);
        setActiveTabId(remaining[nextIndex].id);
      }

      setTabs(remaining);
    },
    [defaultMode, skipCloseConfirmIfClean]
  );

  /**
   * 현재 활성 탭의 마크다운 내용 업데이트
   */
  const updateContent = useCallback(
    (newContent: string) => {
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== activeTabId) return tab;

          // 파일 경로가 지정되지 않은 경우 본문 첫 줄로부터 제목 자동 갱신
          const autoTitle = tab.filePath ? tab.title : extractTitleFromContent(newContent);

          return {
            ...tab,
            content: newContent,
            title: autoTitle,
            isDirty: true,
            updatedAt: Date.now(),
          };
        })
      );
    },
    [activeTabId]
  );

  /**
   * 현재 활성 탭의 보기 모드 전환 (Live <-> Raw)
   */
  const toggleCurrentMode = useCallback(() => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        return {
          ...tab,
          mode: tab.mode === 'live' ? 'raw' : 'live',
        };
      })
    );
  }, [activeTabId]);

  /**
   * 글로벌 단축키로 앱이 호출되었을 때의 스마트 메모 분기 로직
   * - 현재 탭에 이미 작성 중인 내용이 있다면 새 탭을 생성하여 깨끗한 공간을 제공
   * - 현재 탭이 비어있다면 기존 탭을 그대로 유지
   */
  const handleSummonNote = useCallback(() => {
    setTabs((prev) => {
      const currentTab = prev.find((t) => t.id === activeTabId);
      if (currentTab && currentTab.content.trim().length > 0) {
        // 기존 작성 내용이 존재함 -> 새 탭 생성
        const newTab = createNewEmptyTab(defaultMode);
        setActiveTabId(newTab.id);
        return [...prev, newTab];
      }
      return prev;
    });
  }, [activeTabId, defaultMode]);

  // Rust 백엔드로부터 'quick-note-summoned' 전역 단축키 이벤트 수신
  useEffect(() => {
    const unlistenPromise = listen('quick-note-summoned', () => {
      handleSummonNote();
    });

    return () => {
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, [handleSummonNote]);

  /**
   * 파일 열기 (Open File Dialog)
   */
  const openFile = useCallback(async () => {
    try {
      const result = await invoke<FileResult | null>('open_markdown_file');
      if (!result) return;

      setTabs((prev) => {
        // 만약 현재 탭이 완전히 빈 탭이고 수정되지 않았다면 해당 탭을 파일 내용으로 대체
        const currentTab = prev.find((t) => t.id === activeTabId);
        if (currentTab && !currentTab.filePath && currentTab.content.trim().length === 0) {
          return prev.map((t) =>
            t.id === activeTabId
              ? {
                  ...t,
                  title: result.name,
                  content: result.content || '',
                  filePath: result.path,
                  isDirty: false,
                  updatedAt: Date.now(),
                }
              : t
          );
        }

        // 그렇지 않다면 새로운 탭으로 오픈
        const newTab: NoteTab = {
          id: crypto.randomUUID(),
          title: result.name,
          content: result.content || '',
          filePath: result.path,
          isDirty: false,
          mode: defaultMode,
          updatedAt: Date.now(),
        };
        setActiveTabId(newTab.id);
        return [...prev, newTab];
      });
    } catch (err) {
      console.error('파일 열기 실패:', err);
    }
  }, [activeTabId, defaultMode]);

  /**
   * 파일 저장 (Save / Save As)
   */
  const saveFile = useCallback(async () => {
    const currentTab = tabs.find((t) => t.id === activeTabId);
    if (!currentTab) return;

    try {
      if (currentTab.filePath) {
        // 이미 파일 경로가 있는 경우 바로 덮어쓰기 저장
        await invoke('save_markdown_to_path', {
          path: currentTab.filePath,
          content: currentTab.content,
        });
        setTabs((prev) =>
          prev.map((t) => (t.id === activeTabId ? { ...t, isDirty: false } : t))
        );
      } else {
        // 파일 경로가 없는 임시 메모인 경우 '다른 이름으로 저장' 대화상자 호출
        const defaultName = `${currentTab.title.replace(/[\\/:*?"<>|]/g, '')}.md`;
        const result = await invoke<FileResult | null>('save_markdown_file_as', {
          content: currentTab.content,
          defaultName,
        });

        if (result) {
          setTabs((prev) =>
            prev.map((t) =>
              t.id === activeTabId
                ? {
                    ...t,
                    title: result.name,
                    filePath: result.path,
                    isDirty: false,
                  }
                : t
            )
          );
        }
      }
    } catch (err) {
      console.error('파일 저장 실패:', err);
    }
  }, [tabs, activeTabId]);

  return {
    tabs,
    activeTabId,
    activeTab: tabs.find((t) => t.id === activeTabId),
    setActiveTabId,
    createTab,
    closeTab,
    updateContent,
    toggleCurrentMode,
    openFile,
    saveFile,
  };
}
