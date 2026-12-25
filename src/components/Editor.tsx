/**
 * @file Editor.tsx
 * @description 라이브 렌더링 모드와 마크다운 원본 모드를 매끄럽게 전환하는 통합 에디터 래퍼
 * 
 * 현재 탭의 mode 속성('live' 또는 'raw')에 따라 LiveEditor 또는 RawEditor를 렌더링하며,
 * 모드 전환 시 내용 유실 없이 즉시 상태를 동기화합니다.
 */

import React from 'react';
import { EditorMode } from '../types/note';
import { LiveEditor } from './LiveEditor';
import { RawEditor } from './RawEditor';

interface EditorProps {
  /** 현재 탭의 마크다운 텍스트 본문 */
  content: string;
  /** 현재 에디터 보기 모드 ('live' | 'raw') */
  mode: EditorMode;
  /** 내용 변경 시 호출되는 콜백 함수 */
  onChange: (content: string) => void;
  /** 폰트 크기 (px) */
  fontSize?: number;
  /** Whether to show line numbers in the raw editor */
  showLineNumbers?: boolean;
}

export const Editor: React.FC<EditorProps> = ({
  content,
  mode,
  onChange,
  fontSize = 15,
  showLineNumbers = false,
}) => {
  const lineCount = Math.max(1, content.split('\n').length);

  return (
    <div className="editor-main-area">
      {mode === 'live' ? (
        showLineNumbers ? (
          <div className="live-editor-with-lines">
            <div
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
            <div className="live-editor-content-area">
              <LiveEditor content={content} onChange={onChange} fontSize={fontSize} />
            </div>
          </div>
        ) : (
          <LiveEditor content={content} onChange={onChange} fontSize={fontSize} />
        )
      ) : (
        <RawEditor
          content={content}
          onChange={onChange}
          fontSize={fontSize}
          showLineNumbers={showLineNumbers}
        />
      )}
    </div>
  );
};
