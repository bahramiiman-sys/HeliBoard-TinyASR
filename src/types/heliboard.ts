export type ThemeStyle = 'Material' | 'Rounded' | 'Holo';

export type ThemeId =
  | 'light'
  | 'dark'
  | 'darker'
  | 'black'
  | 'blue_gray'
  | 'brown'
  | 'chocolate'
  | 'cloudy'
  | 'forest'
  | 'indigo'
  | 'ocean'
  | 'pink'
  | 'sand'
  | 'violette'
  | 'custom';

export interface ColorPalette {
  id: ThemeId;
  name: string;
  isDark: boolean;
  accent: string;
  background: string;
  keys: string;
  functionalKeys: string;
  spacebar: string;
  text: string;
  hintText: string;
  suggestionText: string;
  gesture: string;
  keyBorder: string;
  actionBg: string;
  actionText: string;
}

export type ToolbarKey =
  | 'SETTINGS'
  | 'VOICE'
  | 'CLIPBOARD'
  | 'UNDO'
  | 'REDO'
  | 'SELECT_WORD'
  | 'SELECT_ALL'
  | 'COPY'
  | 'CUT'
  | 'PASTE'
  | 'LEFT'
  | 'RIGHT'
  | 'UP'
  | 'DOWN'
  | 'WORD_LEFT'
  | 'WORD_RIGHT'
  | 'PAGE_START'
  | 'PAGE_END'
  | 'NUMPAD'
  | 'DPAD'
  | 'EMOJI'
  | 'ONE_HANDED'
  | 'SPLIT'
  | 'FLOATING'
  | 'INCOGNITO'
  | 'AUTOCORRECT'
  | 'CLEAR_CLIPBOARD';

export type ToolbarMode = 'EXPANDABLE' | 'TOOLBAR_KEYS' | 'SUGGESTION_STRIP' | 'HIDDEN';

export interface ToolbarKeyPref {
  key: ToolbarKey;
  enabled: boolean;
}

export type ShiftMode = 'unshifted' | 'manual' | 'auto' | 'locked';

export type KeyboardPanelMode =
  | 'ALPHA'
  | 'SYMBOLS'
  | 'MORE_SYMBOLS'
  | 'NUMPAD'
  | 'DPAD'
  | 'EMOJI'
  | 'CLIPBOARD';

export type OneHandedSide = 'off' | 'left' | 'right';

export interface KeySpec {
  label: string;
  shiftedLabel?: string;
  code?: string;
  width?: number;
  type?: 'letter' | 'numeric' | 'function' | 'action' | 'space' | 'shift' | 'delete' | 'symbols' | 'emoji' | 'comma' | 'period';
  popups?: string[];
  hint?: string;
}

export interface LayoutDefinition {
  id: string;
  name: string;
  locale: string;
  speechLang: string;
  direction?: 'ltr' | 'rtl';
  assetPath?: string;
  format: 'txt' | 'json';
  rows: KeySpec[][];
  spacebarLabel: string;
  commaPopup?: string[];
  periodPopup?: string[];
}

export interface ClipboardEntry {
  id: string;
  text: string;
  timestamp: number;
  pinned: boolean;
}

export interface PersonalWord {
  id: string;
  word: string;
  shortcut?: string;
  locale: string;
}

export interface CustomColorOverrides {
  accent: string;
  background: string;
  keys: string;
  functionalKeys: string;
  spacebar: string;
  text: string;
  hintText: string;
}

export interface UserSettings {
  themeStyle: ThemeStyle;
  themeLight: ThemeId;
  themeDark: ThemeId;
  nightMode: boolean;
  keyBorders: boolean;
  accentShiftedIcon: boolean;
  backgroundImageDataUrl: string | null;
  backgroundImageOpacity: number;
  customColors: CustomColorOverrides;

  activeLayoutId: string;
  enabledLayoutIds: string[];
  customLayoutRaw: string;
  customLayoutName: string;

  showNumberRow: boolean;
  showPopupOnPress: boolean;
  showHintLabels: boolean;
  showLanguageOnSpacebar: boolean;
  showEmojiKey: boolean;
  keyboardHeightScale: number;
  fontSizeScale: number;
  autoCap: boolean;
  doubleSpacePeriod: boolean;
  spacebarCursorControl: boolean;
  soundOnKeypress: boolean;
  vibrateOnKeypress: boolean;
  incognitoMode: boolean;
  oneHandedSide: OneHandedSide;
  splitKeyboard: boolean;
  floatingMode: boolean;

  toolbarMode: ToolbarMode;
  toolbarKeys: ToolbarKeyPref[];

  showSuggestions: boolean;
  autoCorrect: boolean;
  nextWordPrediction: boolean;
  learnTypedWords: boolean;

  voiceLangOverride: string;
  voiceContinuous: boolean;
  voiceAutoPunctuate: boolean;
  voiceAutoSpace: boolean;
}

export type SettingsTab =
  | 'main'
  | 'languages'
  | 'preferences'
  | 'appearance'
  | 'toolbar'
  | 'correction'
  | 'voice'
  | 'backup'
  | 'about';
