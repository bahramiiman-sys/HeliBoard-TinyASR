import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigUpDash,
  CornerDownLeft,
  Delete,
  Globe,
  Smile,
} from 'lucide-react';
import {
  ColorPalette,
  KeySpec,
  KeyboardPanelMode,
  LayoutDefinition,
  ShiftMode,
  ThemeStyle,
} from '../types/heliboard';
import {
  DEFAULT_POPUPS,
  MORE_SYMBOLS_ROWS,
  NUMBER_ROW_KEYS,
  SYMBOLS_ROWS,
} from '../data/layouts';
import { getStyleTokens } from '../data/themes';

interface KeyboardViewProps {
  palette: ColorPalette;
  styleName: ThemeStyle;
  keyBorders: boolean;
  accentShiftedIcon: boolean;
  layout: LayoutDefinition;
  rows: KeySpec[][];
  panelMode: KeyboardPanelMode;
  shiftMode: ShiftMode;
  showNumberRow: boolean;
  showPopupOnPress: boolean;
  showHintLabels: boolean;
  showLanguageOnSpacebar: boolean;
  showEmojiKey: boolean;
  hasMultipleLayouts: boolean;
  heightScale: number;
  fontSizeScale: number;
  spacebarCursorControl: boolean;
  splitKeyboard: boolean;
  onChar: (ch: string) => void;
  onSpace: () => void;
  onBackspace: () => void;
  onEnter: () => void;
  onShiftTap: () => void;
  onShiftDoubleTap: () => void;
  onCycleLayout: () => void;
  onSetPanelMode: (mode: KeyboardPanelMode) => void;
  onMoveCursor: (delta: number) => void;
}

interface PopupState {
  id: string;
  label: string;
  options: string[];
  showMenu: boolean;
}

export function KeyboardView({
  palette,
  styleName,
  keyBorders,
  accentShiftedIcon,
  layout,
  rows,
  panelMode,
  shiftMode,
  showNumberRow,
  showPopupOnPress,
  showHintLabels,
  showLanguageOnSpacebar,
  showEmojiKey,
  hasMultipleLayouts,
  heightScale,
  fontSizeScale,
  spacebarCursorControl,
  splitKeyboard,
  onChar,
  onSpace,
  onBackspace,
  onEnter,
  onShiftTap,
  onShiftDoubleTap,
  onCycleLayout,
  onSetPanelMode,
  onMoveCursor,
}: KeyboardViewProps) {
  const tokens = getStyleTokens(styleName, keyBorders);
  const isShifted = shiftMode !== 'unshifted';
  const rowHeight = Math.round(46 * heightScale);
  const letterFontPx = Math.round(19 * fontSizeScale);
  const borderStyle =
    keyBorders || tokens.showBorderDefault
      ? { border: `1px solid ${palette.keyBorder}` }
      : undefined;

  const [popup, setPopup] = useState<PopupState | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const lastShiftTapRef = useRef(0);
  const deleteIntervalRef = useRef<number | null>(null);
  const spaceDragStartXRef = useRef<number | null>(null);
  const spaceDragAccumRef = useRef(0);
  const spaceDraggedRef = useRef(false);

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const clearDeleteRepeat = useCallback(() => {
    if (deleteIntervalRef.current !== null) {
      window.clearInterval(deleteIntervalRef.current);
      deleteIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearLongPress();
      clearDeleteRepeat();
    };
  }, [clearLongPress, clearDeleteRepeat]);

  const formatDisplayLabel = (spec: KeySpec): string => {
    if (panelMode !== 'ALPHA') return spec.label;
    if (isShifted) {
      if (spec.shiftedLabel) return spec.shiftedLabel;
      return spec.label.toLocaleUpperCase(layout.locale);
    }
    return spec.label;
  };

  const handleKeyPointerDown = (spec: KeySpec, keyId: string, displayLabel: string) => {
    longPressFiredRef.current = false;
    const options =
      panelMode === 'ALPHA' && isShifted
        ? (spec.popups ?? []).map((p) => p.toLocaleUpperCase(layout.locale))
        : spec.popups ?? [];

    if (showPopupOnPress || options.length > 0) {
      setPopup({ id: keyId, label: displayLabel, options, showMenu: false });
    }

    if (options.length > 0) {
      clearLongPress();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressFiredRef.current = true;
        setPopup({ id: keyId, label: displayLabel, options, showMenu: true });
      }, 340);
    }
  };

  const handleKeyPointerUp = (displayLabel: string) => {
    clearLongPress();
    if (!longPressFiredRef.current) {
      onChar(displayLabel);
      setPopup(null);
    }
  };

  const handleKeyPointerCancel = () => {
    clearLongPress();
    if (!longPressFiredRef.current) {
      setPopup(null);
    }
  };

  const handleShiftClick = () => {
    const now = Date.now();
    if (now - lastShiftTapRef.current < 320) {
      lastShiftTapRef.current = 0;
      onShiftDoubleTap();
    } else {
      lastShiftTapRef.current = now;
      onShiftTap();
    }
  };

  const handleBackspaceDown = () => {
    onBackspace();
    clearDeleteRepeat();
    longPressTimerRef.current = window.setTimeout(() => {
      deleteIntervalRef.current = window.setInterval(() => {
        onBackspace();
      }, 65);
    }, 360);
  };

  const handleBackspaceUp = () => {
    clearLongPress();
    clearDeleteRepeat();
  };

  const handleSpacePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!spacebarCursorControl) return;
    spaceDragStartXRef.current = e.clientX;
    spaceDragAccumRef.current = 0;
    spaceDraggedRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSpacePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!spacebarCursorControl || spaceDragStartXRef.current === null) return;
    const dx = e.clientX - spaceDragStartXRef.current;
    spaceDragAccumRef.current += dx;
    spaceDragStartXRef.current = e.clientX;
    const stepPx = 12;
    if (Math.abs(spaceDragAccumRef.current) >= stepPx) {
      spaceDraggedRef.current = true;
      const steps = Math.trunc(spaceDragAccumRef.current / stepPx);
      spaceDragAccumRef.current -= steps * stepPx;
      onMoveCursor(steps);
    }
  };

  const handleSpacePointerUp = () => {
    if (!spaceDraggedRef.current) {
      onSpace();
    }
    spaceDragStartXRef.current = null;
    spaceDragAccumRef.current = 0;
    spaceDraggedRef.current = false;
  };

  const activeRows =
    panelMode === 'SYMBOLS'
      ? SYMBOLS_ROWS
      : panelMode === 'MORE_SYMBOLS'
        ? MORE_SYMBOLS_ROWS
        : rows;

  const renderCharKey = (spec: KeySpec, keyId: string, flex = 1) => {
    const displayLabel = formatDisplayLabel(spec);
    const isPopupHere = popup?.id === keyId;
    const hintText =
      showHintLabels && panelMode === 'ALPHA'
        ? spec.hint ?? (spec.popups && spec.popups.length > 0 ? spec.popups[0] : undefined)
        : undefined;

    return (
      <div
        key={keyId}
        className="relative flex"
        style={{ flex, minWidth: 0 }}
      >
        <button
          type="button"
          onPointerDown={() => handleKeyPointerDown(spec, keyId, displayLabel)}
          onPointerUp={() => handleKeyPointerUp(displayLabel)}
          onPointerLeave={handleKeyPointerCancel}
          onPointerCancel={handleKeyPointerCancel}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            height: `${rowHeight}px`,
            fontSize: `${letterFontPx}px`,
            backgroundColor: palette.keys,
            color: palette.text,
            ...borderStyle,
          }}
          className={`keyboard-key w-full ${tokens.keyRadius} ${tokens.shadow} ${tokens.fontWeight} flex items-center justify-center relative`}
        >
          {hintText && (
            <span
              className="absolute top-[2px] right-[4px] text-[9px] leading-none opacity-65 pointer-events-none"
              style={{ color: palette.hintText }}
            >
              {hintText}
            </span>
          )}
          <span className="leading-none">{displayLabel}</span>
        </button>

        {/* Key press preview bubble or long-press alternate picker */}
        {isPopupHere && popup && (
          popup.showMenu && popup.options.length > 0 ? (
            <div
              className="animate-pop-in absolute bottom-[calc(100%+6px)] left-1/2 z-50 flex items-center gap-0.5 p-1 rounded-lg shadow-xl"
              style={{
                backgroundColor: palette.isDark ? '#1e293b' : '#ffffff',
                border: `1px solid ${palette.keyBorder}`,
                color: palette.text,
              }}
              onPointerLeave={() => setPopup(null)}
            >
              {popup.options.slice(0, 7).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChar(opt);
                    setPopup(null);
                    longPressFiredRef.current = false;
                  }}
                  className="w-8 h-9 rounded flex items-center justify-center text-base font-medium hover:bg-black/10"
                  style={{ color: palette.text }}
                >
                  {opt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPopup(null);
                  longPressFiredRef.current = false;
                }}
                className="w-6 h-9 rounded flex items-center justify-center text-xs opacity-60 hover:bg-black/10"
                style={{ color: palette.hintText }}
                title="Close"
              >
                ×
              </button>
            </div>
          ) : showPopupOnPress ? (
            <div
              className="animate-pop-in pointer-events-none absolute bottom-[calc(100%+4px)] left-1/2 z-40 min-w-[40px] h-11 px-2.5 rounded-lg shadow-lg flex items-center justify-center text-2xl font-medium"
              style={{
                backgroundColor: palette.isDark ? '#2c3a44' : '#ffffff',
                color: palette.text,
                border: `1px solid ${palette.keyBorder}`,
              }}
            >
              {popup.label}
            </div>
          ) : null
        )}
      </div>
    );
  };

  const renderRowWithOptionalSplit = (rowKeys: KeySpec[], rowIndex: number) => {
    const mid = Math.ceil(rowKeys.length / 2);
    if (splitKeyboard && rowKeys.length >= 6) {
      return (
        <>
          <div className={`flex ${tokens.keyGap} flex-1 min-w-0`}>
            {rowKeys.slice(0, mid).map((spec, idx) =>
              renderCharKey(spec, `r${rowIndex}-l${idx}`),
            )}
          </div>
          <div className="w-8 sm:w-14 shrink-0" aria-hidden="true" />
          <div className={`flex ${tokens.keyGap} flex-1 min-w-0`}>
            {rowKeys.slice(mid).map((spec, idx) =>
              renderCharKey(spec, `r${rowIndex}-r${idx}`),
            )}
          </div>
        </>
      );
    }
    return rowKeys.map((spec, idx) => renderCharKey(spec, `r${rowIndex}-c${idx}`));
  };

  const isRow2 = (rowIdx: number) => rowIdx === activeRows.length - 1;

  return (
    <div
      className={`flex flex-col ${tokens.rowGap} p-1.5 pb-2 relative`}
      dir={panelMode === 'ALPHA' && layout.direction === 'rtl' ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (popup?.showMenu && e.target === e.currentTarget) {
          setPopup(null);
        }
      }}
    >
      {/* Optional dedicated number row in ALPHA mode */}
      {panelMode === 'ALPHA' && showNumberRow && (
        <div className={`flex ${tokens.keyGap}`}>
          {renderRowWithOptionalSplit(NUMBER_ROW_KEYS, 99)}
        </div>
      )}

      {/* Main key rows */}
      {activeRows.map((rowKeys, rowIdx) => {
        const lastRow = isRow2(rowIdx);
        return (
          <div
            key={`row-${panelMode}-${rowIdx}`}
            className={`flex ${tokens.keyGap} items-center ${
              !lastRow && rowIdx === 1 && rowKeys.length === 9 ? 'px-[4.5%]' : ''
            }`}
          >
            {/* Left functional key on bottom letter row: Shift or Symbols toggle */}
            {lastRow && (
              panelMode === 'ALPHA' ? (
                <button
                  type="button"
                  onClick={handleShiftClick}
                  style={{
                    flex: 1.45,
                    height: `${rowHeight}px`,
                    backgroundColor:
                      shiftMode === 'locked' && accentShiftedIcon
                        ? palette.actionBg
                        : palette.functionalKeys,
                    color:
                      shiftMode === 'locked' && accentShiftedIcon
                        ? palette.actionText
                        : shiftMode !== 'unshifted' && accentShiftedIcon
                          ? palette.accent
                          : palette.text,
                    ...borderStyle,
                  }}
                  className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} flex items-center justify-center relative`}
                  title={
                    shiftMode === 'locked'
                      ? 'Caps Lock on'
                      : shiftMode !== 'unshifted'
                        ? 'Shift active (double-tap for Caps Lock)'
                        : 'Shift'
                  }
                >
                  {shiftMode === 'locked' ? (
                    <ArrowBigUpDash className="w-5 h-5" />
                  ) : (
                    <ArrowBigUp
                      className="w-5 h-5"
                      fill={shiftMode !== 'unshifted' ? 'currentColor' : 'none'}
                    />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onSetPanelMode(panelMode === 'SYMBOLS' ? 'MORE_SYMBOLS' : 'SYMBOLS')
                  }
                  style={{
                    flex: 1.45,
                    height: `${rowHeight}px`,
                    backgroundColor: palette.functionalKeys,
                    color: palette.text,
                    ...borderStyle,
                  }}
                  className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} text-xs font-semibold flex items-center justify-center`}
                >
                  {panelMode === 'SYMBOLS' ? '=\\<' : '?123'}
                </button>
              )
            )}

            {renderRowWithOptionalSplit(rowKeys, rowIdx)}

            {/* Right functional key on bottom letter row: Backspace */}
            {lastRow && (
              <button
                type="button"
                onPointerDown={handleBackspaceDown}
                onPointerUp={handleBackspaceUp}
                onPointerLeave={handleBackspaceUp}
                onPointerCancel={handleBackspaceUp}
                onContextMenu={(e) => e.preventDefault()}
                style={{
                  flex: 1.45,
                  height: `${rowHeight}px`,
                  backgroundColor: palette.functionalKeys,
                  color: palette.text,
                  ...borderStyle,
                }}
                className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} flex items-center justify-center`}
                title="Backspace (hold to repeat)"
              >
                <Delete className="w-5 h-5" />
              </button>
            )}
          </div>
        );
      })}

      {/* Bottom utility row: ?123 / ABC | comma | emoji/globe | Spacebar | period | Enter */}
      <div className={`flex ${tokens.keyGap} items-center`} dir="ltr">
        <button
          type="button"
          onClick={() => onSetPanelMode(panelMode === 'ALPHA' ? 'SYMBOLS' : 'ALPHA')}
          style={{
            flex: 1.45,
            height: `${rowHeight}px`,
            backgroundColor: palette.functionalKeys,
            color: palette.text,
            ...borderStyle,
          }}
          className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} text-xs font-semibold flex items-center justify-center`}
        >
          {panelMode === 'ALPHA' ? '?123' : 'ABC'}
        </button>

        {renderCharKey(
          { label: layout.direction === 'rtl' && panelMode === 'ALPHA' ? '،' : ',', popups: DEFAULT_POPUPS[','] },
          'bottom-comma',
          0.95,
        )}

        {showEmojiKey && (
          <button
            type="button"
            onClick={() => onSetPanelMode('EMOJI')}
            style={{
              flex: 0.95,
              height: `${rowHeight}px`,
              backgroundColor: palette.functionalKeys,
              color: palette.text,
              ...borderStyle,
            }}
            className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} flex items-center justify-center`}
            title="Emoji picker"
          >
            <Smile className="w-[18px] h-[18px]" />
          </button>
        )}

        {hasMultipleLayouts && (
          <button
            type="button"
            onClick={onCycleLayout}
            style={{
              flex: 0.95,
              height: `${rowHeight}px`,
              backgroundColor: palette.functionalKeys,
              color: palette.text,
              ...borderStyle,
            }}
            className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} flex items-center justify-center`}
            title="Switch keyboard layout"
          >
            <Globe className="w-[18px] h-[18px]" />
          </button>
        )}

        {/* Spacebar with horizontal cursor control */}
        <button
          type="button"
          onPointerDown={handleSpacePointerDown}
          onPointerMove={handleSpacePointerMove}
          onPointerUp={handleSpacePointerUp}
          onPointerCancel={handleSpacePointerUp}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            flex: 4.1,
            height: `${rowHeight}px`,
            backgroundColor: palette.spacebar,
            color: palette.hintText,
            ...borderStyle,
          }}
          className={`keyboard-key ${tokens.spaceRadius} ${tokens.shadow} flex items-center justify-center text-xs font-medium tracking-wide cursor-ew-resize`}
          title={spacebarCursorControl ? 'Tap for space, drag left/right to move cursor' : 'Space'}
        >
          {showLanguageOnSpacebar ? layout.spacebarLabel : ''}
        </button>

        {renderCharKey(
          { label: '.', popups: DEFAULT_POPUPS['.'] },
          'bottom-period',
          0.95,
        )}

        <button
          type="button"
          onClick={onEnter}
          style={{
            flex: 1.55,
            height: `${rowHeight}px`,
            backgroundColor: palette.actionBg,
            color: palette.actionText,
          }}
          className={`keyboard-key ${tokens.functionalRadius} ${tokens.shadow} flex items-center justify-center`}
          title="Enter"
        >
          <CornerDownLeft className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
