import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  Globe,
  Info,
  Mic,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  SpellCheck,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import {
  ColorPalette,
  PersonalWord,
  SettingsTab,
  ThemeId,
  ThemeStyle,
  ToolbarMode,
  UserSettings,
} from '../types/heliboard';
import {
  BUILT_IN_THEMES,
  DARK_THEME_IDS,
  LIGHT_THEME_IDS,
  resolvePalette,
} from '../data/themes';
import { BUILT_IN_LAYOUTS, parseHeliBoardLayout } from '../data/layouts';
import { TOOLBAR_KEY_META } from '../data/toolbar';
import { parseWordlistFile } from '../data/dictionary';
import { ToolbarIcon } from './ToolbarStrip';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  palette: ColorPalette;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  personalWords: PersonalWord[];
  onAddPersonalWord: (word: string, shortcut: string) => void;
  onDeletePersonalWord: (id: string) => void;
  learnedCount: number;
  onClearLearnedWords: () => void;
  customWordCount: number;
  onImportCustomWords: (words: string[]) => void;
  voiceSupported: boolean;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
  onResetDefaults: () => void;
}

const VOICE_LANG_OPTIONS = [
  { code: '', label: 'Follow active layout' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'de-DE', label: 'Deutsch (DE)' },
  { code: 'fr-FR', label: 'Français (FR)' },
  { code: 'es-ES', label: 'Español (ES)' },
  { code: 'fa-IR', label: 'فارسی (IR)' },
  { code: 'ar-SA', label: 'العربية (SA)' },
  { code: 'ru-RU', label: 'Русский (RU)' },
  { code: 'tr-TR', label: 'Türkçe (TR)' },
  { code: 'el-GR', label: 'Ελληνικά (GR)' },
  { code: 'he-IL', label: 'עברית (IL)' },
  { code: 'zh-CN', label: '中文 (CN)' },
  { code: 'ja-JP', label: '日本語 (JP)' },
];

export function SettingsDrawer({
  open,
  onClose,
  palette,
  settings,
  onUpdateSettings,
  personalWords,
  onAddPersonalWord,
  onDeletePersonalWord,
  learnedCount,
  onClearLearnedWords,
  customWordCount,
  onImportCustomWords,
  voiceSupported,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}: SettingsDrawerProps) {
  const [tab, setTab] = useState<SettingsTab>('main');
  const [newWord, setNewWord] = useState('');
  const [newShortcut, setNewShortcut] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [layoutDraft, setLayoutDraft] = useState(settings.customLayoutRaw);
  const [layoutNameDraft, setLayoutNameDraft] = useState(settings.customLayoutName);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const wordlistFileRef = useRef<HTMLInputElement>(null);
  const backupFileRef = useRef<HTMLInputElement>(null);
  const themeFileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const isDark = palette.isDark;
  const surface = isDark ? '#182026' : '#FFFFFF';
  const cardBg = isDark ? '#222D35' : '#F4F6F8';
  const border = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)';
  const textMain = isDark ? '#F1F5F9' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2600);
  };

  const toggleSwitch = (checked: boolean, onChange: (val: boolean) => void) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative shrink-0 w-10 h-6 rounded-full transition-colors cursor-pointer"
      style={{
        backgroundColor: checked ? palette.accent : isDark ? '#334155' : '#CBD5E1',
      }}
    >
      <span
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform"
        style={{ left: checked ? '20px' : '4px' }}
      />
    </button>
  );

  const renderToggleRow = (
    title: string,
    description: string,
    checked: boolean,
    onChange: (val: boolean) => void,
  ) => (
    <div
      className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg"
      style={{ backgroundColor: cardBg }}
    >
      <div className="min-w-0">
        <div className="text-sm font-medium" style={{ color: textMain }}>{title}</div>
        <div className="text-xs leading-snug" style={{ color: textMuted }}>{description}</div>
      </div>
      {toggleSwitch(checked, onChange)}
    </div>
  );

  const renderMenuItem = (
    icon: React.ReactNode,
    title: string,
    subtitle: string,
    target: SettingsTab,
  ) => (
    <button
      type="button"
      onClick={() => setTab(target)}
      className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors hover:opacity-90 cursor-pointer"
      style={{ backgroundColor: cardBg, color: textMain }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', color: palette.accent }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs truncate" style={{ color: textMuted }}>{subtitle}</div>
      </div>
      <ChevronRight className="w-4 h-4 shrink-0 opacity-50" />
    </button>
  );

  const handleToggleLayout = (id: string) => {
    const exists = settings.enabledLayoutIds.includes(id);
    if (exists && settings.enabledLayoutIds.length === 1) {
      flash('Keep at least one layout enabled.');
      return;
    }
    const next = exists
      ? settings.enabledLayoutIds.filter((x) => x !== id)
      : [...settings.enabledLayoutIds, id];
    const patch: Partial<UserSettings> = { enabledLayoutIds: next };
    if (exists && settings.activeLayoutId === id) {
      patch.activeLayoutId = next[0];
    }
    onUpdateSettings(patch);
  };

  const handleMoveToolbarKey = (idx: number, dir: -1 | 1) => {
    const next = [...settings.toolbarKeys];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    onUpdateSettings({ toolbarKeys: next });
  };

  const handleSaveCustomLayout = () => {
    const parsed = parseHeliBoardLayout(layoutDraft, layoutNameDraft);
    if (!parsed || parsed.length < 2) {
      flash('Invalid layout. Use 2+ rows or valid HeliBoard JSON array.');
      return;
    }
    const nextEnabled = settings.enabledLayoutIds.includes('custom')
      ? settings.enabledLayoutIds
      : [...settings.enabledLayoutIds, 'custom'];
    onUpdateSettings({
      customLayoutRaw: layoutDraft,
      customLayoutName: layoutNameDraft.trim() || 'My Layout',
      enabledLayoutIds: nextEnabled,
      activeLayoutId: 'custom',
    });
    flash('Custom layout saved & activated.');
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ backgroundImageDataUrl: reader.result });
        flash('Background image applied.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleThemeExport = () => {
    const json = JSON.stringify(settings.customColors, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'heliboard-theme.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Exported theme JSON.');
  };

  const handleThemeImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (obj && typeof obj.background === 'string' && typeof obj.keys === 'string') {
          onUpdateSettings({
            customColors: { ...settings.customColors, ...obj },
            ...(settings.nightMode ? { themeDark: 'custom' } : { themeLight: 'custom' }),
          });
          flash('Custom theme imported.');
        } else {
          flash('Invalid theme JSON format.');
        }
      } catch {
        flash('Could not parse theme file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleWordlistUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const words = parseWordlistFile(String(reader.result));
      onImportCustomWords(words);
      flash(`Imported ${words.length} words into local dictionary.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result));
      flash(ok ? 'Backup restored successfully.' : 'Invalid backup JSON file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabTitle: Record<SettingsTab, string> = {
    main: 'HeliBoard Settings',
    languages: 'Languages & Layouts',
    preferences: 'Preferences',
    appearance: 'Appearance & Colors',
    toolbar: 'Toolbar',
    correction: 'Text Correction & Dictionary',
    voice: 'Voice Input (ASR)',
    backup: 'Backup & Restore',
    about: 'About HeliBoard',
  };

  const currentThemeId: ThemeId = settings.nightMode ? settings.themeDark : settings.themeLight;
  const themeChoices = settings.nightMode ? DARK_THEME_IDS : LIGHT_THEME_IDS;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div className="flex-1" onClick={onClose} />
      <aside
        className="w-full max-w-[420px] h-full flex flex-col shadow-2xl border-l animate-slide-up"
        style={{ backgroundColor: surface, borderColor: border, color: textMain }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-2 px-4 h-14 border-b shrink-0"
          style={{ borderColor: border }}
        >
          {tab !== 'main' && (
            <button
              type="button"
              onClick={() => setTab('main')}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <h2 className="text-base font-semibold flex-1 truncate">{tabTitle[tab]}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10"
            title="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast status */}
        {statusMsg && (
          <div
            className="px-4 py-2 text-xs font-medium text-white shrink-0"
            style={{ backgroundColor: palette.accent }}
          >
            {statusMsg}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {tab === 'main' && (
            <>
              {renderMenuItem(
                <Globe className="w-5 h-5" />,
                'Languages & Layouts',
                `${settings.enabledLayoutIds.length} enabled · active: ${settings.activeLayoutId}`,
                'languages',
              )}
              {renderMenuItem(
                <SlidersHorizontal className="w-5 h-5" />,
                'Preferences',
                'Number row, height, sounds, haptics, modes',
                'preferences',
              )}
              {renderMenuItem(
                <Palette className="w-5 h-5" />,
                'Appearance & Colors',
                `${settings.themeStyle} · ${currentThemeId} (${settings.nightMode ? 'Night' : 'Day'})`,
                'appearance',
              )}
              {renderMenuItem(
                <Wrench className="w-5 h-5" />,
                'Toolbar',
                `${settings.toolbarMode} · ${settings.toolbarKeys.filter((k) => k.enabled).length} keys active`,
                'toolbar',
              )}
              {renderMenuItem(
                <SpellCheck className="w-5 h-5" />,
                'Text Correction & Dictionary',
                `Suggestions ${settings.showSuggestions ? 'on' : 'off'} · ${personalWords.length} shortcuts`,
                'correction',
              )}
              {renderMenuItem(
                <Mic className="w-5 h-5" />,
                'Voice Input (ASR)',
                voiceSupported ? 'Browser SpeechRecognition ready' : 'Not supported in this browser',
                'voice',
              )}
              {renderMenuItem(
                <BookOpen className="w-5 h-5" />,
                'Backup & Restore',
                'Export / import settings, clips & dictionary JSON',
                'backup',
              )}
              {renderMenuItem(
                <Info className="w-5 h-5" />,
                'About HeliBoard',
                'Licenses, attribution & architecture',
                'about',
              )}
            </>
          )}

          {tab === 'languages' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wide px-1" style={{ color: textMuted }}>
                  Built-in HeliBoard Layouts
                </div>
                {BUILT_IN_LAYOUTS.map((l) => {
                  const enabled = settings.enabledLayoutIds.includes(l.id);
                  const active = settings.activeLayoutId === l.id;
                  return (
                    <div
                      key={l.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg"
                      style={{
                        backgroundColor: cardBg,
                        border: active ? `1px solid ${palette.accent}` : '1px solid transparent',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const nextEnabled = enabled
                            ? settings.enabledLayoutIds
                            : [...settings.enabledLayoutIds, l.id];
                          onUpdateSettings({ activeLayoutId: l.id, enabledLayoutIds: nextEnabled });
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-medium flex items-center gap-1.5">
                          <span className="truncate">{l.name}</span>
                          {active && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded font-semibold text-white"
                              style={{ backgroundColor: palette.accent }}
                            >
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[11px]" style={{ color: textMuted }}>
                          {l.locale} · {l.direction === 'rtl' ? 'RTL' : 'LTR'} · {l.format.toUpperCase()}
                        </div>
                      </button>
                      {toggleSwitch(enabled, () => handleToggleLayout(l.id))}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-2 border-t" style={{ borderColor: border }}>
                <div className="text-xs font-semibold uppercase tracking-wide px-1" style={{ color: textMuted }}>
                  Custom Layout Editor (.txt or HeliBoard .json)
                </div>
                <input
                  type="text"
                  value={layoutNameDraft}
                  onChange={(e) => setLayoutNameDraft(e.target.value)}
                  placeholder="Layout name"
                  className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                  style={{ backgroundColor: cardBg, color: textMain, border: `1px solid ${border}` }}
                />
                <textarea
                  value={layoutDraft}
                  onChange={(e) => setLayoutDraft(e.target.value)}
                  rows={5}
                  className="w-full p-2.5 rounded-lg font-mono text-xs outline-none"
                  style={{ backgroundColor: cardBg, color: textMain, border: `1px solid ${border}` }}
                  placeholder={'qwertyuiop\nasdfghjkl\nzxcvbnm'}
                />
                <button
                  type="button"
                  onClick={handleSaveCustomLayout}
                  className="w-full h-9 rounded-lg text-sm font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: palette.accent }}
                >
                  Save &amp; Use Custom Layout
                </button>
              </div>
            </div>
          )}

          {tab === 'preferences' && (
            <div className="space-y-2">
              {renderToggleRow('Number row', 'Show digits 1–0 above the letter rows', settings.showNumberRow, (v) => onUpdateSettings({ showNumberRow: v }))}
              {renderToggleRow('Popup on keypress', 'Show enlarged character preview while pressing', settings.showPopupOnPress, (v) => onUpdateSettings({ showPopupOnPress: v }))}
              {renderToggleRow('Show hint labels', 'Display top-row numbers & primary popup hint', settings.showHintLabels, (v) => onUpdateSettings({ showHintLabels: v }))}
              {renderToggleRow('Language on spacebar', 'Display active layout name on spacebar', settings.showLanguageOnSpacebar, (v) => onUpdateSettings({ showLanguageOnSpacebar: v }))}
              {renderToggleRow('Show emoji key', 'Keep dedicated emoji button on bottom row', settings.showEmojiKey, (v) => onUpdateSettings({ showEmojiKey: v }))}
              {renderToggleRow('Auto-capitalization', 'Capitalize first letter of sentences', settings.autoCap, (v) => onUpdateSettings({ autoCap: v }))}
              {renderToggleRow('Double-space period', 'Double-tap spacebar to insert a period', settings.doubleSpacePeriod, (v) => onUpdateSettings({ doubleSpacePeriod: v }))}
              {renderToggleRow('Spacebar cursor control', 'Drag horizontally on spacebar to move cursor', settings.spacebarCursorControl, (v) => onUpdateSettings({ spacebarCursorControl: v }))}
              {renderToggleRow('Keypress sound', 'Play subtle Web Audio tactile click', settings.soundOnKeypress, (v) => onUpdateSettings({ soundOnKeypress: v }))}
              {renderToggleRow('Vibration feedback', 'Use device haptic feedback when available', settings.vibrateOnKeypress, (v) => onUpdateSettings({ vibrateOnKeypress: v }))}
              {renderToggleRow('Split keyboard', 'Add center thumb gap across letter rows', settings.splitKeyboard, (v) => onUpdateSettings({ splitKeyboard: v }))}
              {renderToggleRow('Floating compact frame', 'Narrow centered card preview mode', settings.floatingMode, (v) => onUpdateSettings({ floatingMode: v }))}
              {renderToggleRow('Incognito mode', 'Pause word learning & clipboard capture', settings.incognitoMode, (v) => onUpdateSettings({ incognitoMode: v }))}

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Keyboard height</span>
                  <span style={{ color: palette.accent }}>{Math.round(settings.keyboardHeightScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.3}
                  step={0.05}
                  value={settings.keyboardHeightScale}
                  onChange={(e) => onUpdateSettings({ keyboardHeightScale: parseFloat(e.target.value) })}
                  className="w-full accent-teal-500"
                />
              </div>

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Key label scale</span>
                  <span style={{ color: palette.accent }}>{Math.round(settings.fontSizeScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.25}
                  step={0.05}
                  value={settings.fontSizeScale}
                  onChange={(e) => onUpdateSettings({ fontSizeScale: parseFloat(e.target.value) })}
                  className="w-full accent-teal-500"
                />
              </div>

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-sm font-medium">One-handed mode</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['off', 'left', 'right'] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => onUpdateSettings({ oneHandedSide: side })}
                      className="h-8 rounded-md text-xs font-medium capitalize cursor-pointer"
                      style={{
                        backgroundColor: settings.oneHandedSide === side ? palette.accent : surface,
                        color: settings.oneHandedSide === side ? '#fff' : textMain,
                        border: `1px solid ${border}`,
                      }}
                    >
                      {side}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'appearance' && (
            <div className="space-y-3">
              {/* Day / Night toggle */}
              {renderToggleRow('Night mode', 'Use dark palette set for keyboard and chrome', settings.nightMode, (v) => onUpdateSettings({ nightMode: v }))}
              {renderToggleRow('Key borders', 'Draw subtle key outlines around buttons', settings.keyBorders, (v) => onUpdateSettings({ keyBorders: v }))}
              {renderToggleRow('Accent shifted icon', 'Tint Shift/Caps icon with theme accent', settings.accentShiftedIcon, (v) => onUpdateSettings({ accentShiftedIcon: v }))}

              {/* Style selector */}
              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                  Keyboard Style
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Material', 'Rounded', 'Holo'] as ThemeStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateSettings({ themeStyle: st })}
                      className="h-9 rounded-md text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: settings.themeStyle === st ? palette.accent : surface,
                        color: settings.themeStyle === st ? '#FFFFFF' : textMain,
                        border: `1px solid ${border}`,
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color theme swatches */}
              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                  {settings.nightMode ? 'Night Themes' : 'Day Themes'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {themeChoices.map((id) => {
                    const p = id === 'custom'
                      ? resolvePalette('custom', settings.customColors)
                      : BUILT_IN_THEMES[id];
                    const selected = currentThemeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings(settings.nightMode ? { themeDark: id } : { themeLight: id })
                        }
                        className="flex items-center gap-2 p-2 rounded-lg text-left cursor-pointer"
                        style={{
                          backgroundColor: surface,
                          border: `2px solid ${selected ? palette.accent : border}`,
                        }}
                      >
                        <div
                          className="w-7 h-7 rounded-md shrink-0 flex items-center justify-center border"
                          style={{ backgroundColor: p.background, borderColor: p.keyBorder }}
                        >
                          <div className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: p.keys }} />
                        </div>
                        <span className="text-xs font-medium flex-1 truncate">{p.name}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom color overrides */}
              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                    Custom Color Palette
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={handleThemeExport}
                      className="text-[11px] px-2 py-1 rounded flex items-center gap-1 hover:bg-black/10"
                      style={{ color: palette.accent }}
                    >
                      <Download className="w-3 h-3" /> Export
                    </button>
                    <button
                      type="button"
                      onClick={() => themeFileRef.current?.click()}
                      className="text-[11px] px-2 py-1 rounded flex items-center gap-1 hover:bg-black/10"
                      style={{ color: palette.accent }}
                    >
                      <Upload className="w-3 h-3" /> Import
                    </button>
                    <input ref={themeFileRef} type="file" accept=".json" className="hidden" onChange={handleThemeImport} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['accent', 'Accent'],
                      ['background', 'Background'],
                      ['keys', 'Keys'],
                      ['functionalKeys', 'Functional'],
                      ['spacebar', 'Spacebar'],
                      ['text', 'Key Text'],
                    ] as const
                  ).map(([field, label]) => (
                    <label key={field} className="flex items-center justify-between gap-2 text-xs">
                      <span>{label}</span>
                      <input
                        type="color"
                        value={settings.customColors[field]}
                        onChange={(e) =>
                          onUpdateSettings({
                            customColors: { ...settings.customColors, [field]: e.target.value },
                            ...(settings.nightMode ? { themeDark: 'custom' } : { themeLight: 'custom' }),
                          })
                        }
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Background image */}
              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                  Keyboard Background Image
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => bgFileRef.current?.click()}
                    className="flex-1 h-8 rounded-md text-xs font-medium text-white cursor-pointer"
                    style={{ backgroundColor: palette.accent }}
                  >
                    Upload Image
                  </button>
                  {settings.backgroundImageDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ backgroundImageDataUrl: null })}
                      className="h-8 px-3 rounded-md text-xs font-medium cursor-pointer"
                      style={{ backgroundColor: surface, border: `1px solid ${border}` }}
                    >
                      Clear
                    </button>
                  )}
                  <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
                </div>
                {settings.backgroundImageDataUrl && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Opacity</span>
                      <span>{Math.round(settings.backgroundImageOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={0.8}
                      step={0.05}
                      value={settings.backgroundImageOpacity}
                      onChange={(e) => onUpdateSettings({ backgroundImageOpacity: parseFloat(e.target.value) })}
                      className="w-full accent-teal-500"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'toolbar' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                  Toolbar Mode
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['EXPANDABLE', 'TOOLBAR_KEYS', 'SUGGESTION_STRIP', 'HIDDEN'] as ToolbarMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onUpdateSettings({ toolbarMode: m })}
                      className="h-8 px-2 rounded-md text-[11px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: settings.toolbarMode === m ? palette.accent : surface,
                        color: settings.toolbarMode === m ? '#fff' : textMain,
                        border: `1px solid ${border}`,
                      }}
                    >
                      {m.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wide px-1" style={{ color: textMuted }}>
                  Reorder &amp; Toggle Toolbar Keys
                </div>
                {settings.toolbarKeys.map((item, idx) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg"
                    style={{ backgroundColor: cardBg }}
                  >
                    <ToolbarIcon keyName={item.key} className="w-4 h-4 shrink-0 opacity-80" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium">{TOOLBAR_KEY_META[item.key].label}</div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleMoveToolbarKey(idx, -1)}
                        disabled={idx === 0}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10 disabled:opacity-25"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveToolbarKey(idx, 1)}
                        disabled={idx === settings.toolbarKeys.length - 1}
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10 disabled:opacity-25"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {toggleSwitch(item.enabled, (val) => {
                      const next = settings.toolbarKeys.map((k, i) =>
                        i === idx ? { ...k, enabled: val } : k,
                      );
                      onUpdateSettings({ toolbarKeys: next });
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'correction' && (
            <div className="space-y-3">
              {renderToggleRow('Show suggestions', 'Display predictive candidates in toolbar strip', settings.showSuggestions, (v) => onUpdateSettings({ showSuggestions: v }))}
              {renderToggleRow('Auto-correct', 'Fix common typos automatically on space', settings.autoCorrect, (v) => onUpdateSettings({ autoCorrect: v }))}
              {renderToggleRow('Next-word prediction', 'Suggest likely next word after space', settings.nextWordPrediction, (v) => onUpdateSettings({ nextWordPrediction: v }))}
              {renderToggleRow('Learn typed words', 'Store frequently typed words locally (off in incognito)', settings.learnTypedWords, (v) => onUpdateSettings({ learnTypedWords: v }))}

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                    Learned &amp; Custom Words
                  </span>
                  <span style={{ color: textMuted }}>{learnedCount} learned · {customWordCount} imported</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => wordlistFileRef.current?.click()}
                    className="flex-1 h-8 rounded-md text-xs font-medium text-white cursor-pointer"
                    style={{ backgroundColor: palette.accent }}
                  >
                    Import .txt Wordlist
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearLearnedWords();
                      flash('Cleared learned words.');
                    }}
                    className="h-8 px-3 rounded-md text-xs font-medium cursor-pointer"
                    style={{ backgroundColor: surface, border: `1px solid ${border}` }}
                  >
                    Clear Learned
                  </button>
                  <input ref={wordlistFileRef} type="file" accept=".txt,.csv" className="hidden" onChange={handleWordlistUpload} />
                </div>
              </div>

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: textMuted }}>
                  Personal Dictionary &amp; Shortcuts
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    placeholder="Word or phrase"
                    className="flex-1 h-8 px-2.5 rounded text-xs outline-none"
                    style={{ backgroundColor: surface, color: textMain, border: `1px solid ${border}` }}
                  />
                  <input
                    type="text"
                    value={newShortcut}
                    onChange={(e) => setNewShortcut(e.target.value)}
                    placeholder="Shortcut"
                    className="w-20 h-8 px-2 rounded text-xs outline-none"
                    style={{ backgroundColor: surface, color: textMain, border: `1px solid ${border}` }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newWord.trim()) return;
                      onAddPersonalWord(newWord.trim(), newShortcut.trim());
                      setNewWord('');
                      setNewShortcut('');
                    }}
                    className="w-8 h-8 rounded flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: palette.accent }}
                    title="Add word"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {personalWords.map((pw) => (
                    <div
                      key={pw.id}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded text-xs"
                      style={{ backgroundColor: surface }}
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-medium">{pw.word}</span>
                        {pw.shortcut && (
                          <span className="ml-2 opacity-60">← {pw.shortcut}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeletePersonalWord(pw.id)}
                        className="opacity-60 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'voice' && (
            <div className="space-y-3">
              <div
                className="p-3 rounded-lg text-xs leading-relaxed"
                style={{ backgroundColor: cardBg, color: textMuted }}
              >
                {voiceSupported
                  ? 'Tap the microphone key in the toolbar to dictate text using your browser’s built-in SpeechRecognition engine. Dictation language syncs automatically with your active keyboard layout unless overridden below.'
                  : 'Your current browser does not expose the Web SpeechRecognition API. Try Chrome, Edge, or Safari for live voice dictation.'}
              </div>

              <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: cardBg }}>
                <div className="text-sm font-medium">Recognition Language</div>
                <select
                  value={settings.voiceLangOverride}
                  onChange={(e) => onUpdateSettings({ voiceLangOverride: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg text-sm outline-none"
                  style={{ backgroundColor: surface, color: textMain, border: `1px solid ${border}` }}
                >
                  {VOICE_LANG_OPTIONS.map((opt) => (
                    <option key={opt.code || 'auto'} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {renderToggleRow('Continuous dictation', 'Keep listening across pauses until stopped', settings.voiceContinuous, (v) => onUpdateSettings({ voiceContinuous: v }))}
              {renderToggleRow('Auto-punctuation', 'Capitalize sentences and append a period', settings.voiceAutoPunctuate, (v) => onUpdateSettings({ voiceAutoPunctuate: v }))}
              {renderToggleRow('Auto trailing space', 'Insert a space after each dictated phrase', settings.voiceAutoSpace, (v) => onUpdateSettings({ voiceAutoSpace: v }))}
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onExportBackup();
                  flash('Downloaded HeliBoard backup JSON.');
                }}
                className="w-full h-10 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: palette.accent }}
              >
                <Download className="w-4 h-4" />
                Export Settings &amp; Data
              </button>
              <button
                type="button"
                onClick={() => backupFileRef.current?.click()}
                className="w-full h-10 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: cardBg, color: textMain, border: `1px solid ${border}` }}
              >
                <Upload className="w-4 h-4" />
                Restore from Backup JSON
              </button>
              <input ref={backupFileRef} type="file" accept=".json" className="hidden" onChange={handleBackupImport} />
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  flash('Settings reset to HeliBoard defaults.');
                }}
                className="w-full h-10 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: cardBg, color: '#ef4444', border: `1px solid ${border}` }}
              >
                <RotateCcw className="w-4 h-4" />
                Reset All Defaults
              </button>
            </div>
          )}

          {tab === 'about' && (
            <div className="space-y-3 text-xs leading-relaxed" style={{ color: textMuted }}>
              <div className="p-3.5 rounded-lg space-y-1.5" style={{ backgroundColor: cardBg }}>
                <div className="text-base font-bold" style={{ color: textMain }}>HeliBoard (Web Studio)</div>
                <p>
                  Browser-native port of the privacy-conscious open-source Android keyboard
                  (<span className="font-medium" style={{ color: textMain }}>HeliBoard-TinyASR</span>).
                </p>
                <p>
                  Includes HeliBoard&apos;s authentic color themes, Material / Rounded / Holo styles,
                  real multilingual layout definitions, emoji assets, clipboard history, numpad,
                  D-pad navigation, local suggestions, and Web Speech API voice input.
                </p>
              </div>
              <div className="p-3.5 rounded-lg space-y-1.5" style={{ backgroundColor: cardBg }}>
                <div className="font-semibold" style={{ color: textMain }}>Storage &amp; Privacy</div>
                <p>
                  All settings, clipboard entries, personal dictionary shortcuts, learned words,
                  and draft text are stored locally in your browser&apos;s{' '}
                  <code className="font-mono">localStorage</code>.
                </p>
              </div>
              <div className="p-3.5 rounded-lg space-y-1" style={{ backgroundColor: cardBg }}>
                <div className="font-semibold" style={{ color: textMain }}>License</div>
                <p>GNU GPL v3.0 / Apache 2.0 (inherited from HeliBoard, OpenBoard &amp; AOSP LatinIME).</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
