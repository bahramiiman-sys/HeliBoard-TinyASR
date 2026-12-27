import { ToolbarKey, ToolbarKeyPref } from '../types/heliboard';

export interface ToolbarKeyMeta {
  key: ToolbarKey;
  label: string;
  description: string;
}

export const TOOLBAR_KEY_META: Record<ToolbarKey, ToolbarKeyMeta> = {
  SETTINGS: { key: 'SETTINGS', label: 'Settings', description: 'Open keyboard settings' },
  VOICE: { key: 'VOICE', label: 'Voice (ASR)', description: 'Start or stop voice dictation' },
  CLIPBOARD: { key: 'CLIPBOARD', label: 'Clipboard', description: 'Open clipboard history' },
  UNDO: { key: 'UNDO', label: 'Undo', description: 'Undo last edit' },
  REDO: { key: 'REDO', label: 'Redo', description: 'Redo undone edit' },
  SELECT_WORD: { key: 'SELECT_WORD', label: 'Select word', description: 'Select word at cursor' },
  SELECT_ALL: { key: 'SELECT_ALL', label: 'Select all', description: 'Select all text' },
  COPY: { key: 'COPY', label: 'Copy', description: 'Copy selected text' },
  CUT: { key: 'CUT', label: 'Cut', description: 'Cut selected text' },
  PASTE: { key: 'PASTE', label: 'Paste', description: 'Paste from clipboard' },
  LEFT: { key: 'LEFT', label: 'Cursor left', description: 'Move cursor one character left' },
  RIGHT: { key: 'RIGHT', label: 'Cursor right', description: 'Move cursor one character right' },
  UP: { key: 'UP', label: 'Cursor up', description: 'Move cursor one line up' },
  DOWN: { key: 'DOWN', label: 'Cursor down', description: 'Move cursor one line down' },
  WORD_LEFT: { key: 'WORD_LEFT', label: 'Word left', description: 'Move cursor to previous word' },
  WORD_RIGHT: { key: 'WORD_RIGHT', label: 'Word right', description: 'Move cursor to next word' },
  PAGE_START: { key: 'PAGE_START', label: 'Start', description: 'Move cursor to start' },
  PAGE_END: { key: 'PAGE_END', label: 'End', description: 'Move cursor to end' },
  NUMPAD: { key: 'NUMPAD', label: 'Numpad', description: 'Open numeric keypad' },
  DPAD: { key: 'DPAD', label: 'D-Pad', description: 'Open cursor navigation pad' },
  EMOJI: { key: 'EMOJI', label: 'Emoji', description: 'Open emoji picker' },
  ONE_HANDED: { key: 'ONE_HANDED', label: 'One-handed', description: 'Cycle one-handed mode' },
  SPLIT: { key: 'SPLIT', label: 'Split', description: 'Toggle split keyboard' },
  FLOATING: { key: 'FLOATING', label: 'Floating', description: 'Toggle compact floating frame' },
  INCOGNITO: { key: 'INCOGNITO', label: 'Incognito', description: 'Pause learning and clipboard save' },
  AUTOCORRECT: { key: 'AUTOCORRECT', label: 'Autocorrect', description: 'Toggle auto-correction' },
  CLEAR_CLIPBOARD: { key: 'CLEAR_CLIPBOARD', label: 'Clear clips', description: 'Clear unpinned clipboard history' },
};

// Matches HeliBoard ToolbarUtils.kt defaultToolbarPref ordering
const DEFAULT_ENABLED: ToolbarKey[] = [
  'SETTINGS',
  'VOICE',
  'CLIPBOARD',
  'UNDO',
  'REDO',
  'EMOJI',
  'NUMPAD',
  'DPAD',
  'SELECT_WORD',
  'COPY',
  'PASTE',
  'ONE_HANDED',
  'INCOGNITO',
];

export const ALL_TOOLBAR_KEYS: ToolbarKey[] = Object.keys(TOOLBAR_KEY_META) as ToolbarKey[];

export const DEFAULT_TOOLBAR_PREFS: ToolbarKeyPref[] = [
  ...DEFAULT_ENABLED.map((key) => ({ key, enabled: true })),
  ...ALL_TOOLBAR_KEYS.filter((k) => !DEFAULT_ENABLED.includes(k)).map((key) => ({
    key,
    enabled: false,
  })),
];
