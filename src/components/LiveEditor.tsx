/**
 * @file LiveEditor.tsx
 * @description 옵시디언 스타일 단일 화면 인라인 실시간 마크다운 에디터 컴포넌트
 *
 * TipTap 프레임워크와 ProseMirror를 기반으로 하며, 분할 화면 없이 동일한 입력창 내에서
 * 헤딩(#), 볼드(**), 이탤릭(*), 체크리스트(- [ ]), 코드블록(```), 인용구(>)를
 * 즉각적으로 렌더링하고 편집할 수 있도록 지원합니다.
 *
 * # 마크다운 서식 단축키 (TipTap 내장 KeyboardShortcuts 확장 사용)
 * - TipTap의 StarterKit에는 Ctrl+B(Bold), Ctrl+I(Italic), Ctrl+Z(Undo) 등이
 *   이미 기본 내장되어 있습니다.
 * - 추가 단축키(Ctrl+K=취소선, Ctrl+`=인라인코드, Ctrl+Shift+K=코드블록)를
 *   `addKeyboardShortcuts` 확장으로 직접 등록합니다.
 */

import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { Markdown } from 'tiptap-markdown';
import { Extension } from '@tiptap/core';

interface LiveEditorProps {
  /** 현재 탭의 마크다운 문자열 본문 */
  content: string;
  /** 내용 변경 시 호출되는 콜백 함수 (변환된 마크다운 전달) */
  onChange: (markdown: string) => void;
  /** 사용자 설정 폰트 크기 (px) */
  fontSize?: number;
  /** 외부 포커스 요청 트리거 */
  focusTrigger?: number;
}

/**
 * 추가 마크다운 서식 단축키 TipTap 확장
 *
 * TipTap StarterKit에는 이미 다음 단축키가 내장되어 있습니다:
 *   - Ctrl+B: Bold (굵게)
 *   - Ctrl+I: Italic (기울임)
 *   - Ctrl+Z / Ctrl+Y: Undo / Redo
 *   - Ctrl+Enter: Hard break
 *
 * 이 확장에서는 위에 없는 추가 단축키를 등록합니다:
 *   - Ctrl+K: Strikethrough (취소선) — ~~텍스트~~
 *   - Ctrl+`: Inline Code (인라인 코드) — `텍스트`
 *   - Ctrl+Shift+K: Code Block (코드 블록)
 */
const MarkdownShortcuts = Extension.create({
  name: 'markdownShortcuts',

  addKeyboardShortcuts() {
    return {
      // Ctrl+K → 취소선 토글
      'Mod-k': () => this.editor.commands.toggleStrike(),
      // Ctrl+` → 인라인 코드 토글
      'Mod-`': () => this.editor.commands.toggleCode(),
      // Ctrl+Shift+K → 코드 블록 토글
      'Mod-Shift-k': () => this.editor.commands.toggleCodeBlock(),
    };
  },
});

export const LiveEditor: React.FC<LiveEditorProps> = ({
  content,
  onChange,
  fontSize = 15,
  focusTrigger = 0,
}) => {
  // 이전 외부 content 값 캐싱 (불필요한 re-render 및 커서 점프 방지)
  const isInternalUpdate = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        codeBlock: {
          HTMLAttributes: {
            class: 'code-block-node',
          },
        },
        // StarterKit 내장 Strike 사용 (Ctrl+K로 호출)
        strike: {},
        // StarterKit 내장 Code 사용 (Ctrl+` 로 호출)
        code: {},
      }),
      Placeholder.configure({
        placeholder:
          '메모를 자유롭게 작성하세요... (# 제목, - [ ] 할 일, **굵게** Ctrl+B, *기울임* Ctrl+I, ```코드)',
        emptyEditorClass: 'is-editor-empty',
      }),
      TaskList.configure({
        HTMLAttributes: {
          class: 'task-list-node',
        },
      }),
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: 'task-item-node',
        },
      }),
      Markdown.configure({
        html: false,
        transformPastedText: true,
        transformCopiedText: true,
      }),
      // 추가 마크다운 서식 단축키 등록
      MarkdownShortcuts,
    ],
    content: content,
    editorProps: {
      attributes: {
        class: 'just-note-prosemirror',
        style: `font-size: ${fontSize}px;`,
      },
    },
    onUpdate: ({ editor }) => {
      isInternalUpdate.current = true;
      // TipTap Markdown 확장 기능을 통해 현재 문서를 순수 마크다운으로 직렬화
      // @ts-expect-error tiptap-markdown adds getMarkdown storage
      const markdown = editor.storage.markdown?.getMarkdown() ?? editor.getText();
      onChange(markdown);
    },
  });

  // 외부(탭 전환, 파일 불러오기 등)에서 content가 변경되었을 때 에디터 내용 동기화
  useEffect(() => {
    if (!editor) return;

    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }

    // @ts-expect-error tiptap-markdown adds getMarkdown storage
    const currentMarkdown = editor.storage.markdown?.getMarkdown() ?? '';
    if (content !== currentMarkdown) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  // 폰트 크기 변경 시 실시간 반영
  useEffect(() => {
    if (!editor) return;
    editor.view.dom.style.fontSize = `${fontSize}px`;
  }, [fontSize, editor]);

  // 창이 다시 표시될 때 에디터에 자동 포커스
  useEffect(() => {
    if (!editor || focusTrigger <= 0) return;
    const frameId = requestAnimationFrame(() => {
      editor.commands.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [focusTrigger, editor]);

  return (
    <div className="editor-wrapper" onClick={() => editor?.commands.focus()}>
      <EditorContent editor={editor} />
    </div>
  );
};
