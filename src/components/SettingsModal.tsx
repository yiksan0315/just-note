/**
 * @file SettingsModal.tsx
 * @description 사용자 환경설정 모달 대화상자 컴포넌트
 * 
 * 글로벌 단축키 변경, 컴퓨터 시작 시 백그라운드 자동 실행 토글,
 * 테마 6종 선택, 기본 렌더링 모드 설정, 글꼴 크기 변경,
 * 그리고 앱 완전 종료 기능을 제공합니다.
 */

import React, { useState } from 'react';
import { X, Power, Keyboard, Palette, PlayCircle, Type, Layout } from 'lucide-react';
import { AppSettings, AppTheme, EditorMode } from '../types/note';

interface SettingsModalProps {
  /** 현재 적용된 설정 */
  currentSettings: AppSettings;
  /** 모달 닫기 핸들러 */
  onClose: () => void;
  /** 설정 저장 핸들러 */
  onSave: (newSettings: AppSettings) => void;
  /** 앱 완전 종료 핸들러 */
  onQuitApp: () => void;
}

const THEME_OPTIONS: { id: AppTheme; label: string; previewColor: string }[] = [
  { id: 'dark', label: 'Dark (모던 다크)', previewColor: '#18191c' },
  { id: 'light', label: 'Light (클린 라이트)', previewColor: '#ffffff' },
  { id: 'nord', label: 'Nord (노르딕 블루)', previewColor: '#2e3440' },
  { id: 'sepia', label: 'Sepia (웜 세피아)', previewColor: '#fbf7ee' },
  { id: 'dracula', label: 'Dracula (드라큘라)', previewColor: '#282a36' },
  { id: 'oled', label: 'OLED (트루 블랙)', previewColor: '#000000' },
];

const FONT_SIZE_OPTIONS = [13, 14, 15, 16, 18, 20];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  currentSettings,
  onClose,
  onSave,
  onQuitApp,
}) => {
  const [shortcut, setShortcut] = useState(currentSettings.shortcut);
  const [theme, setTheme] = useState<AppTheme>(currentSettings.theme);
  const [autostart, setAutostart] = useState(currentSettings.autostart);
  const [alwaysOnTop, setAlwaysOnTop] = useState(currentSettings.always_on_top);
  const [defaultMode, setDefaultMode] = useState<EditorMode>(currentSettings.default_mode);
  const [fontSize, setFontSize] = useState(currentSettings.font_size);
  const [showLineNumbers, setShowLineNumbers] = useState(currentSettings.show_line_numbers);
  const [showToggleButton, setShowToggleButton] = useState(currentSettings.show_toggle_button);
  const [skipCloseConfirmIfClean, setSkipCloseConfirmIfClean] = useState(
    currentSettings.skip_close_confirm_if_clean
  );
  const [windowWidth, setWindowWidth] = useState(currentSettings.window_width);
  const [windowHeight, setWindowHeight] = useState(currentSettings.window_height);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedWidth = Math.min(3840, Math.max(480, Number(windowWidth) || 780));
    const clampedHeight = Math.min(2160, Math.max(360, Number(windowHeight) || 560));
    onSave({
      shortcut: shortcut.trim() || 'Ctrl+Alt+J',
      theme,
      autostart,
      always_on_top: alwaysOnTop,
      default_mode: defaultMode,
      font_size: fontSize,
      show_line_numbers: showLineNumbers,
      show_toggle_button: showToggleButton,
      skip_close_confirm_if_clean: skipCloseConfirmIfClean,
      window_width: clampedWidth,
      window_height: clampedHeight,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-card" onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div className="settings-header">
          <h2 className="settings-title">환경설정</h2>
          <button className="icon-action-btn" onClick={onClose} title="닫기 (Esc)">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* 1. 단축키 설정 */}
          <div className="settings-group">
            <label className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Keyboard size={15} />
              <span>글로벌 호출 단축키</span>
            </label>
            <p className="settings-desc">
              어떤 프로그램 사용 중에도 창을 즉시 띄우거나 새 탭을 추가하는 전역 키 조합입니다.
            </p>
            <input
              type="text"
              className="settings-input"
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value)}
              placeholder="예: Ctrl+Alt+J"
            />
          </div>

          {/* 2. 테마 선택 */}
          <div className="settings-group">
            <label className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Palette size={15} />
              <span>디자인 테마</span>
            </label>
            <div className="theme-grid">
              {THEME_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`theme-card ${theme === item.id ? 'active' : ''}`}
                  onClick={() => setTheme(item.id)}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: item.previewColor,
                      border: '1px solid rgba(255,255,255,0.2)',
                      marginRight: 6,
                    }}
                  />
                  {item.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 3. 자동 실행 토글 */}
          <div className="toggle-row">
            <div>
              <div className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <PlayCircle size={15} />
                <span>윈도우 시작 시 자동 실행</span>
              </div>
              <p className="settings-desc">컴퓨터 부팅 시 백그라운드 트레이로 즉시 실행합니다.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={autostart}
                onChange={(e) => setAutostart(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          {/* 4. 항상 위에 고정 기본값 */}
          <div className="toggle-row">
            <div>
              <div className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layout size={15} />
                <span>항상 위에 표시 유지</span>
              </div>
              <p className="settings-desc">다른 창 뒤로 숨지 않고 항상 최상단에 고정합니다.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={alwaysOnTop}
                onChange={(e) => setAlwaysOnTop(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          {/* 5. 기본 모드 및 폰트 크기 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="settings-group">
              <label className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layout size={15} />
                <span>기본 보기 모드</span>
              </label>
              <select
                className="settings-input"
                value={defaultMode}
                onChange={(e) => setDefaultMode(e.target.value as EditorMode)}
              >
                <option value="live">실시간 렌더링</option>
                <option value="raw">마크다운 원본</option>
              </select>
            </div>

            <div className="settings-group">
              <label className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Type size={15} />
                <span>글꼴 크기 (px)</span>
              </label>
              <select
                className="settings-input"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              >
                {FONT_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}px
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 6. Additional feature toggles */}
          <div className="toggle-row">
            <div>
              <div className="settings-label">
                <span>줄 번호 표시</span>
              </div>
              <p className="settings-desc">에디터 좌측에 줄 번호를 표시합니다.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={showLineNumbers}
                onChange={(e) => setShowLineNumbers(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="toggle-row">
            <div>
              <div className="settings-label">
                <span>열기/숨기기 버튼 표시</span>
              </div>
              <p className="settings-desc">상단 툴바에 창을 바로 숨길 수 있는 아이콘 버튼을 표시합니다.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={showToggleButton}
                onChange={(e) => setShowToggleButton(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="toggle-row">
            <div>
              <div className="settings-label">
                <span>변경 없는 파일 닫을 때 확인 생략</span>
              </div>
              <p className="settings-desc">불러온 파일에 수정사항이 없다면 확인 창 없이 바로 닫습니다.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={skipCloseConfirmIfClean}
                onChange={(e) => setSkipCloseConfirmIfClean(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          {/* 7. Initial window size */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="settings-group">
              <label className="settings-label">
                <span>기본 창 너비 (px)</span>
              </label>
              <input
                type="number"
                className="settings-input"
                min={480}
                max={3840}
                value={windowWidth}
                onChange={(e) => setWindowWidth(Number(e.target.value))}
              />
            </div>

            <div className="settings-group">
              <label className="settings-label">
                <span>기본 창 높이 (px)</span>
              </label>
              <input
                type="number"
                className="settings-input"
                min={360}
                max={2160}
                value={windowHeight}
                onChange={(e) => setWindowHeight(Number(e.target.value))}
              />
            </div>
          </div>

          {/* 구분선 및 앱 종료 버튼 */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={onQuitApp}
              title="앱 프로세스를 완전히 종료합니다"
            >
              <Power size={14} />
              <span>프로그램 완전 종료</span>
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn-secondary" onClick={onClose}>
                취소
              </button>
              <button type="submit" className="btn-primary">
                설정 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
