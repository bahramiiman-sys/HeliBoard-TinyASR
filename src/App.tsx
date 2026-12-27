import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  EyeOff,
  Keyboard,
  Maximize2,
  Moon,
  Settings,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  ClipboardEntry,
  KeySpec,
  KeyboardPanelMode,
  PersonalWord,
  ShiftMode,
  ToolbarKey,
  UserSettings,
} from './types/heliboard';
import { resolvePalette } from './data/themes';
import { BUILT_IN_LAYOUTS, getLayoutById, loadLayoutAsset } from './data/layouts';
import {
  getAutoCorrection,
  getCurrentWordInfo,
  getSuggestions,
} from './data/dictionary';
import {
  DEFAULT_CLIPBOARD,
  DEFAULT_PERSONAL_WORDS,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  usePersistedState,
} from './hooks/usePersistedState';
import { useKeyboardFeedback } from './hooks/useKeyboardFeedback';
import { useVoiceInput } from './hooks/useVoiceInput';
import { ToolbarStrip } from './components/ToolbarStrip';
import { KeyboardView } from './components/KeyboardView';
import { EmojiPanel } from './components/EmojiPanel';
import { ClipboardPanel } from './components/ClipboardPanel';
import { NumpadPanel } from './components/NumpadPanel';
import { DpadPanel } from './components/DpadPanel';
import { SettingsDrawer } from './components/SettingsDrawer';

const INITIAL_DRAFT =
  'Welcome to HeliBoard! Tap keys below to type, hold a letter for accents, drag the spacebar to move the cursor, or tap the mic to dictate.';

export default function App() {
  const [settings, setSettings] = usePersistedState<UserSettings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
  );
  const [clipboard, setClipboard] = usePersistedState<ClipboardEntry[]>(
    STORAGE_KEYS.clipboard,
    DEFAULT_CLIPBOARD,
  );
  const [personalWords, setPersonalWords] = usePersistedState<PersonalWord[]>(
    STORAGE_KEYS.personalDict,
    DEFAULT_PERSONAL_WORDS,
  );
  const [learnedWords, setLearnedWords] = usePersistedState<Record<string, number>>(
    STORAGE_KEYS.learnedWords,
    {},
  );
  const [customWords, setCustomWords] = usePersistedState<string[]>(
    STORAGE_KEYS.customWords,
    [],
  );
  const [recentEmojis, setRecentEmojis] = usePersistedState<string[]>(
    STORAGE_KEYS.recentEmojis,
    ['😀', '👍', '❤️', '🔥', '🚀', '✨'],
  );
  const [text, setText] = usePersistedState<string>(
    STORAGE_KEYS.draftText,
    INITIAL_DRAFT,
  );

  const [cursor, setCursor] = useState<{ start: number; end: number }>({
    start: text.length,
    end: text.length,
  });
  const [panelMode, setPanelMode] = useState<KeyboardPanelMode>('ALPHA');
  const [shiftMode, setShiftMode] = useState<ShiftMode>('unshifted');
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [layoutRowsMap, setLayoutRowsMap] = useState<Record<string, KeySpec[][]>>({});

  const undoStackRef = useRef<string[]>([]);
  const redoStackRef = useRef<string[]>([]);
  const lastSpaceTapRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings],
  );

  const activeThemeId = settings.nightMode ? settings.themeDark : settings.themeLight;
  const palette = useMemo(
    () => resolvePalette(activeThemeId, settings.customColors),
    [activeThemeId, settings.customColors],
  );

  const activeLayout = useMemo(
    () =>
      getLayoutById(
        settings.activeLayoutId,
        settings.customLayoutRaw,
        settings.customLayoutName,
      ),
    [settings.activeLayoutId, settings.customLayoutRaw, settings.customLayoutName],
  );

  // Hydrate real HeliBoard layout asset files from /assets/layouts/main/
  useEffect(() => {
    if (!activeLayout.assetPath || layoutRowsMap[activeLayout.id]) return;
    let cancelled = false;
    loadLayoutAsset(activeLayout).then((parsed) => {
      if (!cancelled && parsed) {
        setLayoutRowsMap((prev) => ({ ...prev, [activeLayout.id]: parsed }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeLayout, layoutRowsMap]);

  const activeRows =
    activeLayout.id === 'custom'
      ? activeLayout.rows
      : layoutRowsMap[activeLayout.id] ?? activeLayout.rows;

  const { playClick } = useKeyboardFeedback(
    settings.soundOnKeypress,
    settings.vibrateOnKeypress,
  );

  const syncSelection = useCallback((start: number, end = start) => {
    setCursor({ start, end });
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus({ preventScroll: true });
        el.setSelectionRange(start, end);
      }
    });
  }, []);

  const commitTextChange = useCallback(
    (nextText: string, nextStart: number, nextEnd = nextStart, recordUndo = true) => {
      if (recordUndo && nextText !== text) {
        undoStackRef.current.push(text);
        if (undoStackRef.current.length > 80) undoStackRef.current.shift();
        redoStackRef.current = [];
      }
      setText(nextText);
      syncSelection(nextStart, nextEnd);
    },
    [setText, syncSelection, text],
  );

  const learnWordIfAllowed = useCallback(
    (word: string) => {
      if (settings.incognitoMode || !settings.learnTypedWords) return;
      const clean = word.trim();
      if (clean.length < 2 || clean.length > 32 || !/^\p{L}+$/u.test(clean)) return;
      setLearnedWords((prev) => ({
        ...prev,
        [clean]: (prev[clean] ?? 0) + 1,
      }));
    },
    [setLearnedWords, settings.incognitoMode, settings.learnTypedWords],
  );

  const addClipboardItem = useCallback(
    (raw: string) => {
      if (settings.incognitoMode) return;
      const trimmed = raw.trim();
      if (!trimmed) return;
      setClipboard((prev) => {
        const filtered = prev.filter((item) => item.text !== trimmed || item.pinned);
        if (prev.some((item) => item.text === trimmed && item.pinned)) return prev;
        return [
          {
            id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: trimmed,
            timestamp: Date.now(),
            pinned: false,
          },
          ...filtered,
        ].slice(0, 40);
      });
    },
    [setClipboard, settings.incognitoMode],
  );

  const maybeAutoCap = useCallback(
    (nextText: string, pos: number) => {
      if (!settings.autoCap || shiftMode === 'locked') return;
      const before = nextText.slice(0, pos);
      const shouldCap = before.length === 0 || /[.!?؟\n]\s*$/.test(before);
      setShiftMode(shouldCap ? 'auto' : 'unshifted');
    },
    [settings.autoCap, shiftMode],
  );

  const insertText = useCallback(
    (insertion: string, kind: 'char' | 'space' = 'char') => {
      playClick(kind);
      const start = Math.min(cursor.start, text.length);
      const end = Math.min(cursor.end, text.length);
      const nextText = text.slice(0, start) + insertion + text.slice(end);
      const nextPos = start + insertion.length;
      commitTextChange(nextText, nextPos);
      if (shiftMode === 'manual' || shiftMode === 'auto') {
        maybeAutoCap(nextText, nextPos);
      } else if (settings.autoCap && /[.!?؟\n]\s*$/.test(nextText.slice(0, nextPos))) {
        setShiftMode('auto');
      }
    },
    [commitTextChange, cursor.end, cursor.start, maybeAutoCap, playClick, settings.autoCap, shiftMode, text],
  );

  const handleVoiceFinal = useCallback(
    (spoken: string) => {
      const start = Math.min(cursor.start, text.length);
      const end = Math.min(cursor.end, text.length);
      const needsLeadingSpace = start > 0 && !/\s$/.test(text.slice(0, start));
      const payload = (needsLeadingSpace ? ' ' : '') + spoken;
      const nextText = text.slice(0, start) + payload + text.slice(end);
      commitTextChange(nextText, start + payload.length);
    },
    [commitTextChange, cursor.end, cursor.start, text],
  );

  const voice = useVoiceInput({
    lang: settings.voiceLangOverride || activeLayout.speechLang,
    continuous: settings.voiceContinuous,
    autoPunctuate: settings.voiceAutoPunctuate,
    autoSpace: settings.voiceAutoSpace,
    onFinalText: handleVoiceFinal,
  });

  const handleSpace = useCallback(() => {
    playClick('space');
    const now = Date.now();
    const start = Math.min(cursor.start, text.length);
    const end = Math.min(cursor.end, text.length);

    // Double-space period
    if (
      settings.doubleSpacePeriod &&
      start === end &&
      now - lastSpaceTapRef.current < 340 &&
      start >= 2 &&
      text[start - 1] === ' ' &&
      /[\p{L}\p{N}]/u.test(text[start - 2])
    ) {
      lastSpaceTapRef.current = 0;
      const nextText = text.slice(0, start - 1) + '. ' + text.slice(end);
      commitTextChange(nextText, start + 1);
      if (settings.autoCap) setShiftMode('auto');
      return;
    }

    lastSpaceTapRef.current = now;

    // Optional autocorrect & word learning on space
    let workingText = text;
    let workingPos = start;
    if (start === end) {
      const info = getCurrentWordInfo(text, start);
      if (info.word) {
        if (settings.autoCorrect) {
          const fix = getAutoCorrection(info.word, personalWords);
          if (fix && fix !== info.word) {
            workingText = text.slice(0, info.start) + fix + text.slice(info.end);
            workingPos = info.start + fix.length;
            learnWordIfAllowed(fix);
          } else {
            learnWordIfAllowed(info.word);
          }
        } else {
          learnWordIfAllowed(info.word);
        }
      }
    }

    const nextText = workingText.slice(0, workingPos) + ' ' + workingText.slice(end === start ? workingPos : end);
    const nextPos = workingPos + 1;
    commitTextChange(nextText, nextPos);
    if (shiftMode !== 'locked') {
      maybeAutoCap(nextText, nextPos);
    }
  }, [
    commitTextChange,
    cursor.end,
    cursor.start,
    learnWordIfAllowed,
    maybeAutoCap,
    personalWords,
    playClick,
    settings.autoCap,
    settings.autoCorrect,
    settings.doubleSpacePeriod,
    shiftMode,
    text,
  ]);

  const handleBackspace = useCallback(() => {
    playClick('delete');
    const start = Math.min(cursor.start, text.length);
    const end = Math.min(cursor.end, text.length);
    if (start !== end) {
      const nextText = text.slice(0, start) + text.slice(end);
      commitTextChange(nextText, start);
      maybeAutoCap(nextText, start);
      return;
    }
    if (start === 0) return;
    // Remove full surrogate pair / grapheme safely
    const prevSlice = text.slice(0, start);
    const chars = Array.from(prevSlice);
    chars.pop();
    const newBefore = chars.join('');
    const nextText = newBefore + text.slice(end);
    commitTextChange(nextText, newBefore.length);
    maybeAutoCap(nextText, newBefore.length);
  }, [commitTextChange, cursor.end, cursor.start, maybeAutoCap, playClick, text]);

  const handleEnter = useCallback(() => {
    playClick('func');
    const start = Math.min(cursor.start, text.length);
    const end = Math.min(cursor.end, text.length);
    const nextText = text.slice(0, start) + '\n' + text.slice(end);
    const nextPos = start + 1;
    commitTextChange(nextText, nextPos);
    if (settings.autoCap && shiftMode !== 'locked') setShiftMode('auto');
  }, [commitTextChange, cursor.end, cursor.start, playClick, settings.autoCap, shiftMode, text]);

  const handleMoveCursor = useCallback(
    (delta: number) => {
      const base = delta < 0 ? cursor.start : cursor.end;
      const next = Math.max(0, Math.min(text.length, base + delta));
      syncSelection(next);
    },
    [cursor.end, cursor.start, syncSelection, text.length],
  );

  const handleMoveLine = useCallback(
    (dir: -1 | 1) => {
      const pos = Math.min(cursor.start, text.length);
      const lines = text.split('\n');
      let acc = 0;
      let lineIdx = 0;
      let col = 0;
      for (let i = 0; i < lines.length; i++) {
        const len = lines[i].length;
        if (pos <= acc + len || i === lines.length - 1) {
          lineIdx = i;
          col = pos - acc;
          break;
        }
        acc += len + 1;
      }
      const targetLine = Math.max(0, Math.min(lines.length - 1, lineIdx + dir));
      let targetPos = 0;
      for (let i = 0; i < targetLine; i++) targetPos += lines[i].length + 1;
      targetPos += Math.min(col, lines[targetLine].length);
      syncSelection(targetPos);
    },
    [cursor.start, syncSelection, text],
  );

  const handlePickSuggestion = useCallback(
    (word: string) => {
      playClick('char');
      const info = getCurrentWordInfo(text, cursor.start);
      const needsTrailingSpace =
        info.end >= text.length || !/^\s/.test(text.slice(info.end));
      const inserted = needsTrailingSpace ? `${word} ` : word;
      const nextText = text.slice(0, info.start) + inserted + text.slice(info.end);
      commitTextChange(nextText, info.start + inserted.length);
      learnWordIfAllowed(word);
      if (shiftMode !== 'locked') setShiftMode('unshifted');
    },
    [commitTextChange, cursor.start, learnWordIfAllowed, playClick, shiftMode, text],
  );

  const handlePickEmoji = useCallback(
    (emoji: string) => {
      insertText(emoji, 'char');
      setRecentEmojis((prev) => [emoji, ...prev.filter((e) => e !== emoji)].slice(0, 32));
    },
    [insertText, setRecentEmojis],
  );

  const handleCycleLayout = useCallback(() => {
    playClick('func');
    const list = settings.enabledLayoutIds.length > 0 ? settings.enabledLayoutIds : ['qwerty'];
    const idx = list.indexOf(settings.activeLayoutId);
    const nextId = list[(idx + 1) % list.length];
    updateSettings({ activeLayoutId: nextId });
  }, [playClick, settings.activeLayoutId, settings.enabledLayoutIds, updateSettings]);

  const handleToolbarAction = useCallback(
    (key: ToolbarKey) => {
      playClick('func');
      switch (key) {
        case 'SETTINGS':
          setSettingsOpen(true);
          break;
        case 'VOICE':
          voice.toggle();
          break;
        case 'CLIPBOARD':
          setPanelMode((m) => (m === 'CLIPBOARD' ? 'ALPHA' : 'CLIPBOARD'));
          break;
        case 'EMOJI':
          setPanelMode((m) => (m === 'EMOJI' ? 'ALPHA' : 'EMOJI'));
          break;
        case 'NUMPAD':
          setPanelMode((m) => (m === 'NUMPAD' ? 'ALPHA' : 'NUMPAD'));
          break;
        case 'DPAD':
          setPanelMode((m) => (m === 'DPAD' ? 'ALPHA' : 'DPAD'));
          break;
        case 'UNDO': {
          const prev = undoStackRef.current.pop();
          if (prev !== undefined) {
            redoStackRef.current.push(text);
            commitTextChange(prev, Math.min(cursor.start, prev.length), Math.min(cursor.start, prev.length), false);
          }
          break;
        }
        case 'REDO': {
          const next = redoStackRef.current.pop();
          if (next !== undefined) {
            undoStackRef.current.push(text);
            commitTextChange(next, Math.min(cursor.start, next.length), Math.min(cursor.start, next.length), false);
          }
          break;
        }
        case 'SELECT_WORD': {
          const info = getCurrentWordInfo(text, cursor.start);
          if (info.start !== info.end) syncSelection(info.start, info.end);
          break;
        }
        case 'SELECT_ALL':
          syncSelection(0, text.length);
          break;
        case 'COPY': {
          const selected = text.slice(cursor.start, cursor.end) || text;
          if (selected) {
            navigator.clipboard?.writeText(selected).catch(() => {});
            addClipboardItem(selected);
            setCopiedToast(true);
            window.setTimeout(() => setCopiedToast(false), 1400);
          }
          break;
        }
        case 'CUT': {
          if (cursor.start !== cursor.end) {
            const selected = text.slice(cursor.start, cursor.end);
            navigator.clipboard?.writeText(selected).catch(() => {});
            addClipboardItem(selected);
            const nextText = text.slice(0, cursor.start) + text.slice(cursor.end);
            commitTextChange(nextText, cursor.start);
          }
          break;
        }
        case 'PASTE': {
          if (navigator.clipboard?.readText) {
            navigator.clipboard
              .readText()
              .then((clip) => {
                if (clip) insertText(clip, 'char');
                else if (clipboard[0]) insertText(clipboard[0].text, 'char');
              })
              .catch(() => {
                if (clipboard[0]) insertText(clipboard[0].text, 'char');
              });
          } else if (clipboard[0]) {
            insertText(clipboard[0].text, 'char');
          }
          break;
        }
        case 'LEFT':
          handleMoveCursor(-1);
          break;
        case 'RIGHT':
          handleMoveCursor(1);
          break;
        case 'UP':
          handleMoveLine(-1);
          break;
        case 'DOWN':
          handleMoveLine(1);
          break;
        case 'WORD_LEFT': {
          const before = text.slice(0, cursor.start).trimEnd();
          const m = before.match(/[\p{L}\p{N}'-]+$/u);
          syncSelection(m ? before.length - m[0].length : 0);
          break;
        }
        case 'WORD_RIGHT': {
          const after = text.slice(cursor.end);
          const m = after.match(/^\s*[\p{L}\p{N}'-]+/u);
          syncSelection(m ? cursor.end + m[0].length : text.length);
          break;
        }
        case 'PAGE_START':
          syncSelection(0);
          break;
        case 'PAGE_END':
          syncSelection(text.length);
          break;
        case 'ONE_HANDED':
          updateSettings({
            oneHandedSide:
              settings.oneHandedSide === 'off'
                ? 'right'
                : settings.oneHandedSide === 'right'
                  ? 'left'
                  : 'off',
          });
          break;
        case 'SPLIT':
          updateSettings({ splitKeyboard: !settings.splitKeyboard });
          break;
        case 'FLOATING':
          updateSettings({ floatingMode: !settings.floatingMode });
          break;
        case 'INCOGNITO':
          updateSettings({ incognitoMode: !settings.incognitoMode });
          break;
        case 'AUTOCORRECT':
          updateSettings({ autoCorrect: !settings.autoCorrect });
          break;
        case 'CLEAR_CLIPBOARD':
          setClipboard((prev) => prev.filter((item) => item.pinned));
          break;
      }
    },
    [
      addClipboardItem,
      clipboard,
      commitTextChange,
      cursor.end,
      cursor.start,
      handleMoveCursor,
      handleMoveLine,
      insertText,
      playClick,
      setClipboard,
      settings.autoCorrect,
      settings.incognitoMode,
      settings.oneHandedSide,
      settings.splitKeyboard,
      settings.floatingMode,
      syncSelection,
      text,
      updateSettings,
      voice,
    ],
  );

  const suggestions = useMemo(() => {
    if (!settings.showSuggestions) return [];
    const info = getCurrentWordInfo(text, cursor.start);
    return getSuggestions({
      word: info.word,
      prevWord: info.prevWord,
      personalWords,
      learnedWords,
      customWords,
      nextWordPrediction: settings.nextWordPrediction,
      limit: 3,
    });
  }, [
    cursor.start,
    customWords,
    learnedWords,
    personalWords,
    settings.nextWordPrediction,
    settings.showSuggestions,
    text,
  ]);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [text]);

  const availableLayouts = useMemo(() => {
    const list = BUILT_IN_LAYOUTS.filter((l) => settings.enabledLayoutIds.includes(l.id));
    if (settings.enabledLayoutIds.includes('custom')) {
      list.push(
        getLayoutById('custom', settings.customLayoutRaw, settings.customLayoutName),
      );
    }
    return list.length > 0 ? list : [BUILT_IN_LAYOUTS[0]];
  }, [settings.customLayoutName, settings.customLayoutRaw, settings.enabledLayoutIds]);

  const handleExportBackup = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      clipboard,
      personalWords,
      learnedWords,
      customWords,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'heliboard-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (json: string): boolean => {
    try {
      const data = JSON.parse(json);
      if (!data || typeof data !== 'object') return false;
      if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      if (Array.isArray(data.clipboard)) setClipboard(data.clipboard);
      if (Array.isArray(data.personalWords)) setPersonalWords(data.personalWords);
      if (data.learnedWords && typeof data.learnedWords === 'object') setLearnedWords(data.learnedWords);
      if (Array.isArray(data.customWords)) setCustomWords(data.customWords);
      return true;
    } catch {
      return false;
    }
  };

  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    setClipboard(DEFAULT_CLIPBOARD);
    setPersonalWords(DEFAULT_PERSONAL_WORDS);
    setLearnedWords({});
    setCustomWords([]);
  };

  const isAppDark = settings.nightMode || palette.isDark;
  const appBg = isAppDark ? '#0E1419' : '#F3F5F7';
  const editorBg = isAppDark ? '#161F26' : '#FFFFFF';
  const chromeBorder = isAppDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.09)';
  const chromeText = isAppDark ? '#F1F5F9' : '#0F172A';
  const chromeMuted = isAppDark ? '#94A3B8' : '#64748B';

  const keyboardFrameWidth =
    settings.oneHandedSide !== 'off'
      ? 'w-[86%] max-w-[460px]'
      : settings.floatingMode
        ? 'w-[94%] max-w-[680px] mx-auto mb-3 rounded-2xl shadow-2xl border'
        : 'w-full';

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden transition-colors duration-200"
      style={{ backgroundColor: appBg, color: chromeText }}
    >
      {/* Clean top navigation bar */}
      <header
        className="h-13 shrink-0 px-3 sm:px-5 flex items-center justify-between gap-2 border-b"
        style={{ backgroundColor: editorBg, borderColor: chromeBorder }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: palette.accent }}
          >
            <Keyboard className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="text-sm font-bold tracking-tight truncate">HeliBoard</h1>
            <p className="text-[11px] truncate hidden sm:block" style={{ color: chromeMuted }}>
              Privacy-first keyboard · {palette.name} ({settings.themeStyle})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Active layout selector */}
          <select
            aria-label="Active keyboard layout"
            value={activeLayout.id}
            onChange={(e) => updateSettings({ activeLayoutId: e.target.value })}
            className="h-8 px-2 rounded-md text-xs font-medium outline-none cursor-pointer max-w-[140px]"
            style={{
              backgroundColor: isAppDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)',
              color: chromeText,
              border: `1px solid ${chromeBorder}`,
            }}
          >
            {availableLayouts.map((l) => (
              <option key={l.id} value={l.id} style={{ color: '#0f172a', backgroundColor: '#ffffff' }}>
                {l.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => updateSettings({ incognitoMode: !settings.incognitoMode })}
            title={settings.incognitoMode ? 'Incognito mode ON' : 'Toggle incognito mode'}
            className="w-8 h-8 rounded-md flex items-center justify-center transition-colors hover:bg-black/10 cursor-pointer"
            style={{
              color: settings.incognitoMode ? palette.accent : chromeMuted,
              backgroundColor: settings.incognitoMode
                ? isAppDark
                  ? 'rgba(255,255,255,0.09)'
                  : 'rgba(15,23,42,0.06)'
                : 'transparent',
            }}
          >
            <EyeOff className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ nightMode: !settings.nightMode })}
            title={settings.nightMode ? 'Switch to day theme' : 'Switch to night theme'}
            className="w-8 h-8 rounded-md flex items-center justify-center transition-colors hover:bg-black/10 cursor-pointer"
            style={{ color: chromeMuted }}
          >
            {settings.nightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Open HeliBoard Settings"
            className="h-8 px-2.5 rounded-md flex items-center gap-1.5 text-xs font-semibold text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: palette.accent }}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Live text editor area */}
      <main className="flex-1 min-h-0 flex flex-col p-3 sm:p-5 overflow-hidden">
        <div
          className="flex-1 min-h-0 w-full max-w-4xl mx-auto rounded-2xl border flex flex-col overflow-hidden shadow-xs"
          style={{ backgroundColor: editorBg, borderColor: chromeBorder }}
        >
          <textarea
            ref={textareaRef}
            value={text}
            dir={activeLayout.direction === 'rtl' ? 'rtl' : 'ltr'}
            onChange={(e) => {
              const val = e.target.value;
              setText(val);
              setCursor({
                start: e.target.selectionStart ?? val.length,
                end: e.target.selectionEnd ?? val.length,
              });
            }}
            onSelect={(e) => {
              const el = e.currentTarget;
              setCursor({
                start: el.selectionStart ?? 0,
                end: el.selectionEnd ?? 0,
              });
            }}
            onCopy={(e) => {
              const sel = window.getSelection()?.toString();
              if (sel) addClipboardItem(sel);
            }}
            placeholder="Tap the virtual keyboard below or speak with the microphone…"
            className="flex-1 min-h-0 w-full resize-none bg-transparent outline-none p-4 sm:p-6 text-base sm:text-lg leading-relaxed placeholder:opacity-45"
            style={{ color: chromeText }}
          />

          {/* Subtle editor footer bar */}
          <div
            className="h-10 px-4 border-t flex items-center justify-between gap-2 text-xs shrink-0"
            style={{ borderColor: chromeBorder, color: chromeMuted }}
          >
            <div className="flex items-center gap-3">
              <span>{wordCount} words</span>
              <span>{text.length} chars</span>
              {activeLayout.direction === 'rtl' && <span>RTL</span>}
              {voice.isListening && (
                <span className="font-medium animate-pulse" style={{ color: palette.accent }}>
                  Dictating…
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleToolbarAction('COPY')}
                className="h-7 px-2 rounded flex items-center gap-1 hover:bg-black/10 transition-colors cursor-pointer"
                style={{ color: copiedToast ? palette.accent : chromeMuted }}
              >
                {copiedToast ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedToast ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => commitTextChange('', 0)}
                disabled={!text}
                className="h-7 px-2 rounded flex items-center gap-1 hover:bg-black/10 transition-colors disabled:opacity-35 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Anchored HeliBoard virtual keyboard shell */}
      <section
        aria-label="HeliBoard Virtual Keyboard"
        className={`shrink-0 w-full flex ${
          settings.oneHandedSide === 'left'
            ? 'justify-start'
            : settings.oneHandedSide === 'right'
              ? 'justify-end'
              : 'justify-center'
        }`}
      >
        <div
          className={`flex items-stretch transition-all duration-150 ${
            settings.oneHandedSide !== 'off' ? 'w-full max-w-[540px]' : settings.floatingMode ? 'w-full' : 'w-full'
          }`}
        >
          {/* Left one-handed side controls */}
          {settings.oneHandedSide === 'right' && (
            <div
              className="w-11 shrink-0 flex flex-col items-center justify-center gap-3 border-t border-r"
              style={{ backgroundColor: palette.background, borderColor: palette.keyBorder, color: palette.hintText }}
            >
              <button
                type="button"
                onClick={() => updateSettings({ oneHandedSide: 'left' })}
                title="Switch to left hand"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ oneHandedSide: 'off' })}
                title="Expand full width"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Keyboard body */}
          <div
            className={`relative overflow-hidden ${keyboardFrameWidth} ${
              settings.floatingMode ? '' : 'border-t'
            } flex-1`}
            style={{
              backgroundColor: palette.background,
              borderColor: palette.keyBorder,
            }}
          >
            {/* Optional custom background image */}
            {settings.backgroundImageDataUrl && (
              <img
                src={settings.backgroundImageDataUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ opacity: settings.backgroundImageOpacity }}
              />
            )}

            <div className="relative z-10 w-full max-w-[900px] mx-auto">
              <ToolbarStrip
                palette={palette}
                mode={settings.toolbarMode}
                toolbarKeys={settings.toolbarKeys}
                expanded={toolbarExpanded}
                onToggleExpand={() => setToolbarExpanded((v) => !v)}
                suggestions={suggestions}
                onPickSuggestion={handlePickSuggestion}
                onToolbarAction={handleToolbarAction}
                isVoiceListening={voice.isListening}
                voiceInterimText={voice.interimText}
                voiceError={voice.error}
                onDismissVoiceError={voice.clearError}
                incognitoMode={settings.incognitoMode}
                autoCorrect={settings.autoCorrect}
                oneHandedSide={settings.oneHandedSide}
                splitKeyboard={settings.splitKeyboard}
                floatingMode={settings.floatingMode}
                activePanel={panelMode}
              />

              {panelMode === 'EMOJI' ? (
                <EmojiPanel
                  palette={palette}
                  styleName={settings.themeStyle}
                  keyBorders={settings.keyBorders}
                  heightScale={settings.keyboardHeightScale}
                  recentEmojis={recentEmojis}
                  onPickEmoji={handlePickEmoji}
                  onBackspace={handleBackspace}
                  onSwitchAlpha={() => setPanelMode('ALPHA')}
                />
              ) : panelMode === 'CLIPBOARD' ? (
                <ClipboardPanel
                  palette={palette}
                  styleName={settings.themeStyle}
                  keyBorders={settings.keyBorders}
                  heightScale={settings.keyboardHeightScale}
                  entries={clipboard}
                  onPasteEntry={(clip) => {
                    insertText(clip, 'char');
                    setPanelMode('ALPHA');
                  }}
                  onTogglePin={(id) =>
                    setClipboard((prev) =>
                      prev.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)),
                    )
                  }
                  onDeleteEntry={(id) =>
                    setClipboard((prev) => prev.filter((e) => e.id !== id))
                  }
                  onClearUnpinned={() =>
                    setClipboard((prev) => prev.filter((e) => e.pinned))
                  }
                  onAddSnippet={(snippet) =>
                    setClipboard((prev) => [
                      {
                        id: `clip-${Date.now()}`,
                        text: snippet,
                        timestamp: Date.now(),
                        pinned: true,
                      },
                      ...prev,
                    ])
                  }
                  onBackspace={handleBackspace}
                  onSwitchAlpha={() => setPanelMode('ALPHA')}
                />
              ) : panelMode === 'NUMPAD' ? (
                <NumpadPanel
                  palette={palette}
                  styleName={settings.themeStyle}
                  keyBorders={settings.keyBorders}
                  heightScale={settings.keyboardHeightScale}
                  onText={(t) => insertText(t, 'char')}
                  onBackspace={handleBackspace}
                  onEnter={handleEnter}
                  onSwitchAlpha={() => setPanelMode('ALPHA')}
                  onSwitchSymbols={() => setPanelMode('SYMBOLS')}
                />
              ) : panelMode === 'DPAD' ? (
                <DpadPanel
                  palette={palette}
                  styleName={settings.themeStyle}
                  keyBorders={settings.keyBorders}
                  heightScale={settings.keyboardHeightScale}
                  onAction={handleToolbarAction}
                  onSwitchAlpha={() => setPanelMode('ALPHA')}
                />
              ) : (
                <KeyboardView
                  palette={palette}
                  styleName={settings.themeStyle}
                  keyBorders={settings.keyBorders}
                  accentShiftedIcon={settings.accentShiftedIcon}
                  layout={activeLayout}
                  rows={activeRows}
                  panelMode={panelMode}
                  shiftMode={shiftMode}
                  showNumberRow={settings.showNumberRow}
                  showPopupOnPress={settings.showPopupOnPress}
                  showHintLabels={settings.showHintLabels}
                  showLanguageOnSpacebar={settings.showLanguageOnSpacebar}
                  showEmojiKey={settings.showEmojiKey}
                  hasMultipleLayouts={availableLayouts.length > 1}
                  heightScale={settings.keyboardHeightScale}
                  fontSizeScale={settings.fontSizeScale}
                  spacebarCursorControl={settings.spacebarCursorControl}
                  splitKeyboard={settings.splitKeyboard}
                  onChar={(ch) => insertText(ch, 'char')}
                  onSpace={handleSpace}
                  onBackspace={handleBackspace}
                  onEnter={handleEnter}
                  onShiftTap={() =>
                    setShiftMode((prev) =>
                      prev === 'unshifted' ? 'manual' : 'unshifted',
                    )
                  }
                  onShiftDoubleTap={() => setShiftMode('locked')}
                  onCycleLayout={handleCycleLayout}
                  onSetPanelMode={setPanelMode}
                  onMoveCursor={handleMoveCursor}
                />
              )}
            </div>
          </div>

          {/* Right one-handed side controls */}
          {settings.oneHandedSide === 'left' && (
            <div
              className="w-11 shrink-0 flex flex-col items-center justify-center gap-3 border-t border-l"
              style={{ backgroundColor: palette.background, borderColor: palette.keyBorder, color: palette.hintText }}
            >
              <button
                type="button"
                onClick={() => updateSettings({ oneHandedSide: 'right' })}
                title="Switch to right hand"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ oneHandedSide: 'off' })}
                title="Expand full width"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        palette={palette}
        settings={settings}
        onUpdateSettings={updateSettings}
        personalWords={personalWords}
        onAddPersonalWord={(word, shortcut) =>
          setPersonalWords((prev) => [
            { id: `pw-${Date.now()}`, word, shortcut: shortcut || undefined, locale: activeLayout.locale },
            ...prev,
          ])
        }
        onDeletePersonalWord={(id) =>
          setPersonalWords((prev) => prev.filter((w) => w.id !== id))
        }
        learnedCount={Object.keys(learnedWords).length}
        onClearLearnedWords={() => setLearnedWords({})}
        customWordCount={customWords.length}
        onImportCustomWords={(words) =>
          setCustomWords((prev) => Array.from(new Set([...prev, ...words])).slice(0, 8000))
        }
        voiceSupported={voice.supported}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
