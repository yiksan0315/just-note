/**
 * @file RawEditor.tsx
 * @description 마크다운 원본(Raw Source) 편집 모드 컴포넌트
 * 
 * 렌더링 서식 기호(#, **, -, ``` 등)를 직접 편집하고 확인할 수 있는
 * 경량 모노스페이스 텍스트 에디터입니다. Tab 키 입력 시 부드러운 들여쓰기를 지원합니다.
 */

import React, { useRef } from 'react';

interface RawEditorProps {
  /** 현재 탭의 마크다운 텍스트 본문 */
  content: string;
  /** 내용 변경 시 호출되는 콜백 함수 */
  onChange: (value: string) => void;
  /** 사용자 설정 폰트 크기 (px) */
  fontSize?: number;
}

export const RawEditor: React.FC<RawEditorProps> = ({
  content,
  onChange,
  fontSize = 15,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * 키보드 이벤트 핸들러: Tab 키 입력 시 포커스 이동 대신 2칸 공백 들여쓰기 삽입
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      // 2칸 공백 삽입
      const newContent = content.substring(0, start) + '  ' + content.substring(end);
      onChange(newContent);

      // 커서 위치 재조정
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="editor-wrapper" onClick={() => textareaRef.current?.focus()}>
      <textarea
        ref={textareaRef}
        className="raw-editor-textarea"
        value={content}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="마크다운 원본을 입력하세요... (# 제목, **강조**, - [ ] 체크박스)"
        style={{ fontSize: `${fontSize}px` }}
        spellCheck={false}
        autoFocus
      />
    </div>
  );
};
