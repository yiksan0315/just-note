/**
 * @file HelpModal.tsx
 * @description 캐러셀(Carousel) 형태의 도움말 카드 모달 컴포넌트
 *
 * 헤더의 `?` 버튼을 클릭하면 열리는 작은 카드 형태의 도움말 모달입니다.
 * 좌/우 화살표 버튼 또는 하단 닷(dot) 인디케이터로 슬라이드를 넘길 수 있으며,
 * 키보드 화살표(←/→)로도 탐색이 가능합니다.
 *
 * # 슬라이드 구성
 * 1. 기본 단축키
 * 2. 마크다운 서식 단축키
 * 3. 탭 관리
 * 4. 파일 관리
 * 5. 마크다운 문법 치트시트
 */

import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface HelpModalProps {
  /** 모달 닫기 핸들러 */
  onClose: () => void;
}

/** 단일 도움말 카드 슬라이드 데이터 모델 */
interface HelpSlide {
  /** 슬라이드 타이틀 */
  title: string;
  /** 이모지 아이콘 (시각적 구분용) */
  icon: string;
  /** 도움말 항목 목록 */
  items: { label: string; desc: string }[];
}

/** 도움말 슬라이드 데이터 (순서대로 표시됨) */
const HELP_SLIDES: HelpSlide[] = [
  {
    title: '기본 단축키',
    icon: '⌨️',
    items: [
      { label: 'Ctrl + Alt + J', desc: '어디서든 창 호출 / 새 탭 추가' },
      { label: 'Ctrl + T', desc: '새 메모 탭 생성' },
      { label: 'Ctrl + W', desc: '현재 탭 닫기' },
      { label: 'Ctrl + E', desc: '실시간 ↔ 원본 모드 전환' },
      { label: 'Ctrl + ,', desc: '환경설정 열기' },
    ],
  },
  {
    title: '마크다운 서식 단축키',
    icon: '✏️',
    items: [
      { label: 'Ctrl + B', desc: '**굵게** (Bold)' },
      { label: 'Ctrl + I', desc: '*기울임* (Italic)' },
      { label: 'Ctrl + K', desc: '~~취소선~~ (Strikethrough)' },
      { label: 'Ctrl + `', desc: '`인라인 코드` (Inline Code)' },
      { label: 'Ctrl + Shift + K', desc: '코드 블록 삽입' },
    ],
  },
  {
    title: '파일 관리',
    icon: '📁',
    items: [
      { label: 'Ctrl + S', desc: '현재 탭 저장 (또는 다른 이름으로 저장)' },
      { label: 'Ctrl + O', desc: '마크다운 파일 불러오기' },
      { label: '저장 아이콘', desc: '파일 저장 (저장된 경로 있으면 덮어쓰기)' },
      { label: '열기 아이콘', desc: '로컬 .md / .txt 파일 불러오기' },
    ],
  },
  {
    title: '창 관리',
    icon: '🖥️',
    items: [
      { label: '핀 버튼', desc: '항상 위에 고정 토글' },
      { label: '□ 버튼', desc: '전체화면 토글' },
      { label: '— 버튼', desc: '창 최소화' },
      { label: '✕ 버튼', desc: '백그라운드 트레이로 숨김' },
    ],
  },
  {
    title: '마크다운 문법',
    icon: '📝',
    items: [
      { label: '# 제목', desc: '# H1  ## H2  ### H3' },
      { label: '**굵게** / *기울임*', desc: '인라인 텍스트 서식' },
      { label: '- [ ] 항목', desc: '체크리스트 (할 일 목록)' },
      { label: '> 인용', desc: '블록 인용구' },
      { label: '```언어', desc: '코드 블록 (예: ```python)' },
    ],
  },
];

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  // 현재 활성화된 슬라이드 인덱스
  const [currentIndex, setCurrentIndex] = useState(0);

  /** 이전 슬라이드로 이동 (첫 슬라이드에서 순환) */
  const goPrev = useCallback(() => {
    setCurrentIndex((i) => (i === 0 ? HELP_SLIDES.length - 1 : i - 1));
  }, []);

  /** 다음 슬라이드로 이동 (마지막 슬라이드에서 순환) */
  const goNext = useCallback(() => {
    setCurrentIndex((i) => (i === HELP_SLIDES.length - 1 ? 0 : i + 1));
  }, []);

  /**
   * 키보드 탐색 이벤트 핸들러
   * - Escape: 모달 닫기
   * - ArrowLeft: 이전 슬라이드
   * - ArrowRight: 다음 슬라이드
   */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, goPrev, goNext]);

  const slide = HELP_SLIDES[currentIndex];

  return (
    // 오버레이 클릭 시 모달 닫기
    <div className="help-modal-overlay" onClick={onClose}>
      {/* 카드 본문: 클릭 이벤트 버블링 차단 */}
      <div className="help-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* 헤더 영역: 슬라이드 제목 + 닫기 버튼 */}
        <div className="help-modal-header">
          <span className="help-modal-title">
            <span className="help-modal-icon">{slide.icon}</span>
            {slide.title}
          </span>
          <button className="icon-action-btn" onClick={onClose} title="닫기 (Esc)">
            <X size={15} />
          </button>
        </div>

        {/* 슬라이드 항목 목록 */}
        <ul className="help-slide-list">
          {slide.items.map((item, idx) => (
            <li key={idx} className="help-slide-item">
              {/* 단축키 or 항목 명칭 */}
              <span className="help-slide-label">{item.label}</span>
              {/* 설명 */}
              <span className="help-slide-desc">{item.desc}</span>
            </li>
          ))}
        </ul>

        {/* 하단 네비게이션: 이전/다음 화살표 + 닷 인디케이터 */}
        <div className="help-modal-footer">
          {/* 이전 슬라이드 버튼 */}
          <button className="help-nav-btn" onClick={goPrev} title="이전 (←)">
            <ChevronLeft size={16} />
          </button>

          {/* 슬라이드 위치 닷 인디케이터 */}
          <div className="help-dots">
            {HELP_SLIDES.map((_, idx) => (
              <button
                key={idx}
                className={`help-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                title={HELP_SLIDES[idx].title}
              />
            ))}
          </div>

          {/* 다음 슬라이드 버튼 */}
          <button className="help-nav-btn" onClick={goNext} title="다음 (→)">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
