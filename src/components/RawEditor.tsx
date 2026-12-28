/**
 * @file RawEditor.tsx
 * @description 마크다운 원본(Raw Source) 편집 모드 컴포넌트
 *
 * 렌더링 서식 기호(#, **, -, ``` 등)를 직접 편집하고 확인할 수 있는
 * 경량 모노스페이스 텍스트 에디터입니다.
 *
 * # 지원 단축키
 * - Tab: 2칸 공백 들여쓰기
 * - Ctrl+B: 선택 텍스트를 **굵게** 감싸기 (또는 `**` 토글)
 * - Ctrl+I: 선택 텍스트를 *기울임* 감싸기
 * - Ctrl+K: 선택 텍스트를 ~~취소선~~ 감싸기
 * - Ctrl+`: 선택 텍스트를 `인라인 코드` 감싸기
 * - Ctrl+Shift+K: ``` 코드 블록 삽입 (새 줄로 감싸기)
 */

import React, { useEffect, useRef } from 'react';

interface RawEditorProps {
  /** 현재 탭의 마크다운 텍스트 본문 */
  content: string;
  /** 내용 변경 시 호출되는 콜백 함수 */
  onChange: (value: string) => void;
  /** 사용자 설정 폰트 크기 (px) */
  fontSize?: number;
  /** Whether to render a synchronized line-number gutter */
  showLineNumbers?: boolean;
  /** 외부 포커스 요청 트리거 */
  focusTrigger?: number;
}

/**
 * textarea에서 선택 범위를 감싸거나 토글하는 헬퍼 함수
 *
 * @param content - 현재 전체 텍스트
 * @param start - 선택 시작 인덱스
 * @param end - 선택 끝 인덱스
 * @param wrapper - 감쌀 마크다운 기호 (예: "**", "*", "~~", "`")
 * @returns { newContent: string, newStart: number, newEnd: number }
 */
function wrapSelection(
  content: string,
  start: number,
  end: number,
  wrapper: string,
): { newContent: string; newStart: number; newEnd: number } {
  const selected = content.substring(start, end);
  const before = content.substring(0, start);
  const after = content.substring(end);

  // 이미 감싸져 있으면 토글 해제 (wrapper 제거)
  if (selected.startsWith(wrapper) && selected.endsWith(wrapper)) {
    const inner = selected.slice(wrapper.length, selected.length - wrapper.length);
    const newContent = before + inner + after;
    return { newContent, newStart: start, newEnd: start + inner.length };
  }

  // 감싸지 않은 경우: wrapper로 감싸기
  const newContent = before + wrapper + selected + wrapper + after;
  return {
    newContent,
    newStart: start + wrapper.length,
    newEnd: end + wrapper.length,
  };
}

/**
 * 코드 블록(```)으로 선택 범위를 감싸는 헬퍼 함수
 * 선택이 없으면 커서 위치에 빈 코드 블록 삽입
 */
function wrapCodeBlock(
  content: string,
  start: number,
  end: number,
): { newContent: string; newStart: number; newEnd: number } {
  const selected = content.substring(start, end);
  const before = content.substring(0, start);
  const after = content.substring(end);

  const block = `\`\`\`\n${selected}\n\`\`\``;
  const newContent = before + block + after;
  // 커서를 코드 블록 내부 첫 줄에 위치
  const newStart = start + 4; // "```\n" 이후
  const newEnd = newStart + selected.length;
  return { newContent, newStart, newEnd };
}

export const RawEditor: React.FC<RawEditorProps> = ({
  content,
  onChange,
  fontSize = 15,
  showLineNumbers = false,
  focusTrigger = 0,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  // 창이 다시 표시될 때 텍스트 영역에 자동 포커스
  useEffect(() => {
    if (focusTrigger <= 0) return;
    const frameId = requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [focusTrigger]);

  /** Syncs the line-number gutter scroll offset with the textarea. */
  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  /**
   * 키보드 이벤트 핸들러
   *
   * 처리 단축키 목록:
   * - Tab: 2칸 공백 들여쓰기
   * - Ctrl+B: **굵게** 토글
   * - Ctrl+I: *기울임* 토글
   * - Ctrl+K: ~~취소선~~ 토글
   * - Ctrl+`: `인라인 코드` 토글
   * - Ctrl+Shift+K: ``` 코드 블록 삽입
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // Tab 키: 2칸 공백 들여쓰기
    if (e.key === 'Tab') {
      e.preventDefault();
      const newContent = content.substring(0, start) + '  ' + content.substring(end);
      onChange(newContent);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      });
      return;
    }

    // Ctrl / Cmd 조합 단축키
    const isCtrlOrMeta = e.ctrlKey || e.metaKey;
    if (!isCtrlOrMeta) return;

    /**
     * 감싸기 동작 후 textarea의 선택 범위를 복원하는 헬퍼
     */
    const applyWrap = (wrapper: string) => {
      e.preventDefault();
      const { newContent, newStart, newEnd } = wrapSelection(content, start, end, wrapper);
      onChange(newContent);
      requestAnimationFrame(() => {
        textarea.selectionStart = newStart;
        textarea.selectionEnd = newEnd;
      });
    };

    switch (e.key.toLowerCase()) {
      case 'b': // Ctrl+B: 굵게 **
        applyWrap('**');
        break;

      case 'i': // Ctrl+I: 기울임 *
        applyWrap('*');
        break;

      case 'k':
        if (e.shiftKey) {
          // Ctrl+Shift+K: 코드 블록 ```
          e.preventDefault();
          const { newContent, newStart, newEnd } = wrapCodeBlock(content, start, end);
          onChange(newContent);
          requestAnimationFrame(() => {
            textarea.selectionStart = newStart;
            textarea.selectionEnd = newEnd;
          });
        } else {
          // Ctrl+K: 취소선 ~~
          applyWrap('~~');
        }
        break;

      case '`': // Ctrl+`: 인라인 코드
        applyWrap('`');
        break;

      default:
        break;
    }
  };

  const lineCount = Math.max(1, content.split('\n').length);

  return (
    <div
      className={`editor-wrapper ${showLineNumbers ? 'raw-editor-with-lines' : ''}`}
      onClick={() => textareaRef.current?.focus()}
    >
      {showLineNumbers && (
        <div
          ref={gutterRef}
          className="line-numbers-gutter"
          style={{ fontSize: `${fontSize}px` }}
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx + 1} className="line-number-item">
              {idx + 1}
            </div>
          ))}
        </div>
      )}
      <textarea
        ref={textareaRef}
        className="raw-editor-textarea"
        value={content}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        placeholder="마크다운 원본을 입력하세요... (# 제목, **강조** Ctrl+B, *기울임* Ctrl+I, - [ ] 체크박스)"
        style={{ fontSize: `${fontSize}px` }}
        spellCheck={false}
        autoFocus
      />
    </div>
  );
};
