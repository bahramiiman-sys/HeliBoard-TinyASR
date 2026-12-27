import { useEffect, useState } from 'react';
import { DEFAULT_CUSTOM_COLORS } from '../data/themes';
import { DEFAULT_TOOLBAR_PREFS } from '../data/toolbar';
import { ClipboardEntry, PersonalWord, UserSettings } from '../types/heliboard';

export const STORAGE_KEYS = {
  settings: 'heliboard_settings_v1',
  clipboard: 'heliboard_clipboard_v1',
  personalDict: 'heliboard_personal_dict_v1',
  learnedWords: 'heliboard_learned_words_v1',
  customWords: 'heliboard_custom_words_v1',
  recentEmojis: 'heliboard_recent_emojis_v1',
  draftText: 'heliboard_draft_text_v1',
};

export const DEFAULT_SETTINGS: UserSettings = {
  themeStyle: 'Material',
  themeLight: 'light',
  themeDark: 'dark',
  nightMode: false,
  keyBorders: true,
  accentShiftedIcon: true,
  backgroundImageDataUrl: null,
  backgroundImageOpacity: 0.35,
  customColors: DEFAULT_CUSTOM_COLORS,

  activeLayoutId: 'qwerty',
  enabledLayoutIds: ['qwerty', 'qwertz', 'azerty', 'dvorak', 'colemak', 'farsi', 'arabic', 'russian'],
  customLayoutRaw: 'qwertyuiop\nasdfghjkl\nzxcvbnm',
  customLayoutName: 'My Layout',

  showNumberRow: false,
  showPopupOnPress: true,
  showHintLabels: true,
  showLanguageOnSpacebar: true,
  showEmojiKey: true,
  keyboardHeightScale: 1,
  fontSizeScale: 1,
  autoCap: true,
  doubleSpacePeriod: true,
  spacebarCursorControl: true,
  soundOnKeypress: false,
  vibrateOnKeypress: false,
  incognitoMode: false,
  oneHandedSide: 'off',
  splitKeyboard: false,
  floatingMode: false,

  toolbarMode: 'EXPANDABLE',
  toolbarKeys: DEFAULT_TOOLBAR_PREFS,

  showSuggestions: true,
  autoCorrect: true,
  nextWordPrediction: true,
  learnTypedWords: true,

  voiceLangOverride: '',
  voiceContinuous: false,
  voiceAutoPunctuate: true,
  voiceAutoSpace: true,
};

export const DEFAULT_CLIPBOARD: ClipboardEntry[] = [
  {
    id: 'clip-1',
    text: 'On my way — will be there in 10 minutes!',
    timestamp: Date.now() - 1000 * 60 * 15,
    pinned: true,
  },
  {
    id: 'clip-2',
    text: 'HeliBoard keeps your typing history, clipboard, and custom layouts strictly local.',
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    pinned: false,
  },
];

export const DEFAULT_PERSONAL_WORDS: PersonalWord[] = [
  { id: 'pw-1', word: 'HeliBoard', shortcut: 'hb', locale: 'en-US' },
  { id: 'pw-2', word: 'on my way', shortcut: 'omw', locale: 'en-US' },
];

export function usePersistedState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initialValue;
      const parsed = JSON.parse(raw) as T;
      if (
        typeof initialValue === 'object' &&
        initialValue !== null &&
        !Array.isArray(initialValue) &&
        typeof parsed === 'object' &&
        parsed !== null &&
        !Array.isArray(parsed)
      ) {
        return { ...initialValue, ...parsed };
      }
      return parsed;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }, [key, value]);

  return [value, setValue] as const;
}
