/**
 * @file markdown.ts
 * @description 마크다운 텍스트 분석 및 메타데이터 추출 유틸리티
 * 
 * 작성 중인 마크다운 내용에서 첫 번째 의미 있는 텍스트를 추출하여 탭 제목으로 사용하고,
 * 글자 수, 단어 수, 줄 수를 계산하는 기능을 제공합니다.
 */

/**
 * 마크다운 본문으로부터 적절한 탭 제목을 추출합니다.
 * - 첫 번째 헤딩(# 제목) 또는 첫 줄 일반 텍스트에서 특수기호를 제거하여 반환합니다.
 * - 본문이 비어있을 경우 '새 메모'를 반환합니다.
 * 
 * @param content 분석할 마크다운 원본 문자열
 * @returns 정리된 간결한 제목 문자열 (최대 24자)
 */
export function extractTitleFromContent(content: string): string {
  if (!content || !content.trim()) {
    return '새 메모';
  }

  const lines = content.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 헤딩 기호(#) 제거
    const withoutHeading = line.replace(/^#{1,6}\s+/, '');
    // 체크박스 기호(- [ ], - [x]) 제거
    const withoutChecklist = withoutHeading.replace(/^[-*+]\s+\[[\sxX]\]\s+/, '');
    // 리스트 기호(-, *, +, 1.) 제거
    const withoutList = withoutChecklist.replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, '');
    // 인용 기호(>) 제거
    const cleanText = withoutList.replace(/^>\s*/, '').trim();

    if (cleanText.length > 0) {
      // 너무 길면 24자에서 자르고 ... 추가
      return cleanText.length > 24 ? cleanText.slice(0, 24) + '...' : cleanText;
    }
  }

  return '새 메모';
}

/**
 * 텍스트 통계 데이터 인터페이스
 */
export interface TextStats {
  characters: number;
  words: number;
  lines: number;
}

/**
 * 마크다운 본문의 통계(글자 수, 단어 수, 줄 수)를 계산합니다.
 * 
 * @param content 분석할 텍스트
 * @returns TextStats 객체
 */
export function calculateTextStats(content: string): TextStats {
  if (!content) {
    return { characters: 0, words: 0, lines: 1 };
  }

  const characters = content.length;
  const lines = content.split('\n').length;
  const words = content.trim().length === 0 ? 0 : content.trim().split(/\s+/).length;

  return { characters, words, lines };
}
