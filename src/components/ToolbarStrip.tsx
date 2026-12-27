import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  ClipboardX,
  Copy,
  EyeOff,
  Grid3X3,
  Hand,
  Maximize2,
  Mic,
  MicOff,
  Move,
  Redo2,
  Scissors,
  Settings,
  Smile,
  SpellCheck,
  SplitSquareHorizontal,
  TextSelect,
  Trash2,
  Undo2,
  WrapText,
} from 'lucide-react';
import { ColorPalette, ToolbarKey, ToolbarKeyPref, ToolbarMode } from '../types/heliboard';
import { TOOLBAR_KEY_META } from '../data/toolbar';

interface ToolbarStripProps {
  palette: ColorPalette;
  mode: ToolbarMode;
  toolbarKeys: ToolbarKeyPref[];
  expanded: boolean;
  onToggleExpand: () => void;
  suggestions: { text: string; isCorrection?: boolean; shortcutFor?: string }[];
  onPickSuggestion: (word: string) => void;
  onToolbarAction: (key: ToolbarKey) => void;
  isVoiceListening: boolean;
  voiceInterimText: string;
  voiceError: string | null;
  onDismissVoiceError: () => void;
  incognitoMode: boolean;
  autoCorrect: boolean;
  oneHandedSide: 'off' | 'left' | 'right';
  splitKeyboard: boolean;
  floatingMode: boolean;
  activePanel: string;
}

export function ToolbarIcon({ keyName, className = 'w-[18px] h-[18px]' }: { keyName: ToolbarKey; className?: string }) {
  switch (keyName) {
    case 'SETTINGS': return <Settings className={className} />;
    case 'VOICE': return <Mic className={className} />;
    case 'CLIPBOARD': return <Clipboard className={className} />;
    case 'UNDO': return <Undo2 className={className} />;
    case 'REDO': return <Redo2 className={className} />;
    case 'SELECT_WORD': return <TextSelect className={className} />;
    case 'SELECT_ALL': return <WrapText className={className} />;
    case 'COPY': return <Copy className={className} />;
    case 'CUT': return <Scissors className={className} />;
    case 'PASTE': return <Clipboard className={className} />;
    case 'LEFT': return <ArrowLeft className={className} />;
    case 'RIGHT': return <ArrowRight className={className} />;
    case 'UP': return <ArrowUp className={className} />;
    case 'DOWN': return <ArrowDown className={className} />;
    case 'WORD_LEFT': return <ChevronLeft className={className} />;
    case 'WORD_RIGHT': return <ChevronRight className={className} />;
    case 'PAGE_START': return <ArrowLeft className={className} />;
    case 'PAGE_END': return <ArrowRight className={className} />;
    case 'NUMPAD': return <Grid3X3 className={className} />;
    case 'DPAD': return <Move className={className} />;
    case 'EMOJI': return <Smile className={className} />;
    case 'ONE_HANDED': return <Hand className={className} />;
    case 'SPLIT': return <SplitSquareHorizontal className={className} />;
    case 'FLOATING': return <Maximize2 className={className} />;
    case 'INCOGNITO': return <EyeOff className={className} />;
    case 'AUTOCORRECT': return <SpellCheck className={className} />;
    case 'CLEAR_CLIPBOARD': return <Trash2 className={className} />;
    default: return <ClipboardX className={className} />;
  }
}

export function ToolbarStrip({
  palette,
  mode,
  toolbarKeys,
  expanded,
  onToggleExpand,
  suggestions,
  onPickSuggestion,
  onToolbarAction,
  isVoiceListening,
  voiceInterimText,
  voiceError,
  onDismissVoiceError,
  incognitoMode,
  autoCorrect,
  oneHandedSide,
  splitKeyboard,
  floatingMode,
  activePanel,
}: ToolbarStripProps) {
  if (mode === 'HIDDEN' && !isVoiceListening && !voiceError) return null;

  const enabledKeys = toolbarKeys.filter((k) => k.enabled).map((k) => k.key);
  const showTools =
    mode === 'TOOLBAR_KEYS' || (mode === 'EXPANDABLE' && expanded);

  const isActive = (key: ToolbarKey) => {
    if (key === 'VOICE') return isVoiceListening;
    if (key === 'INCOGNITO') return incognitoMode;
    if (key === 'AUTOCORRECT') return autoCorrect;
    if (key === 'ONE_HANDED') return oneHandedSide !== 'off';
    if (key === 'SPLIT') return splitKeyboard;
    if (key === 'FLOATING') return floatingMode;
    if (key === 'CLIPBOARD') return activePanel === 'CLIPBOARD';
    if (key === 'EMOJI') return activePanel === 'EMOJI';
    if (key === 'NUMPAD') return activePanel === 'NUMPAD';
    if (key === 'DPAD') return activePanel === 'DPAD';
    return false;
  };

  return (
    <div
      className="relative flex items-center h-11 px-1.5 select-none border-b"
      style={{
        borderColor: palette.keyBorder,
        color: palette.suggestionText,
      }}
    >
      {/* Expand / Collapse toggle in EXPANDABLE mode */}
      {mode === 'EXPANDABLE' && !isVoiceListening && !voiceError && (
        <button
          type="button"
          onClick={onToggleExpand}
          title={expanded ? 'Show suggestions' : 'Show toolbar'}
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-black/10"
          style={{ color: expanded ? palette.accent : palette.hintText }}
        >
          {expanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      )}

      {/* Live voice error notice */}
      {voiceError ? (
        <div className="flex-1 flex items-center justify-between gap-2 px-2 text-xs min-w-0">
          <span className="truncate opacity-90" style={{ color: '#ef4444' }}>
            {voiceError}
          </span>
          <button
            type="button"
            onClick={onDismissVoiceError}
            className="shrink-0 px-2 py-0.5 rounded text-[11px] font-medium hover:bg-black/10"
            style={{ color: palette.text }}
          >
            Dismiss
          </button>
        </div>
      ) : isVoiceListening ? (
        <div className="flex-1 flex items-center gap-2 px-2 min-w-0">
          <button
            type="button"
            onClick={() => onToolbarAction('VOICE')}
            className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white animate-voice-pulse"
            style={{ backgroundColor: palette.accent }}
            title="Stop voice typing"
          >
            <Mic className="w-4 h-4" />
          </button>
          <span className="text-xs font-medium truncate opacity-90">
            {voiceInterimText || 'Listening… speak now'}
          </span>
          <button
            type="button"
            onClick={() => onToolbarAction('VOICE')}
            className="ml-auto shrink-0 flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium hover:bg-black/10"
            style={{ color: palette.hintText }}
          >
            <MicOff className="w-3.5 h-3.5" />
            Stop
          </button>
        </div>
      ) : showTools ? (
        <div className="flex-1 flex items-center gap-0.5 overflow-x-auto no-scrollbar px-0.5">
          {enabledKeys.map((key) => {
            const active = isActive(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToolbarAction(key)}
                title={TOOLBAR_KEY_META[key].description}
                className="shrink-0 w-9 h-8 rounded-md flex items-center justify-center transition-colors hover:bg-black/10"
                style={{
                  color: active ? palette.accent : palette.text,
                  backgroundColor: active
                    ? palette.isDark
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(0,0,0,0.06)'
                    : 'transparent',
                }}
              >
                <ToolbarIcon keyName={key} />
              </button>
            );
          })}
        </div>
      ) : (
        /* Suggestion strip */
        <div className="flex-1 flex items-center justify-around gap-1 min-w-0 px-1">
          {suggestions.length === 0 ? (
            <div className="flex items-center gap-2 text-xs opacity-60">
              {incognitoMode && (
                <span className="inline-flex items-center gap-1">
                  <EyeOff className="w-3.5 h-3.5" />
                  Incognito active
                </span>
              )}
            </div>
          ) : (
            suggestions.map((item, idx) => (
              <div key={`${item.text}-${idx}`} className="flex-1 flex items-center min-w-0">
                {idx > 0 && (
                  <div
                    className="w-px h-4 shrink-0 mr-1"
                    style={{ backgroundColor: palette.keyBorder }}
                  />
                )}
                <button
                  type="button"
                  onClick={() => onPickSuggestion(item.text)}
                  className="w-full h-8 px-2 rounded-md text-sm truncate transition-colors hover:bg-black/10"
                  style={{
                    color: item.isCorrection ? palette.accent : palette.suggestionText,
                    fontWeight: item.isCorrection || idx === 0 ? 600 : 400,
                  }}
                >
                  {item.text}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Always-accessible pinned voice mic button on right when in suggestion mode */}
      {!showTools && !isVoiceListening && !voiceError && (
        <div className="flex items-center shrink-0">
          {incognitoMode && (
            <span
              className="mr-1 opacity-75"
              style={{ color: palette.accent }}
              title="Incognito mode enabled"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </span>
          )}
          <button
            type="button"
            onClick={() => onToolbarAction('VOICE')}
            title="Voice input (ASR)"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-black/10"
            style={{ color: palette.hintText }}
          >
            <Mic className="w-[18px] h-[18px]" />
          </button>
        </div>
      )}
    </div>
  );
}
