import { KeySpec, LayoutDefinition } from '../types/heliboard';

// Common accent popups mirroring HeliBoard's locale_key_texts
export const DEFAULT_POPUPS: Record<string, string[]> = {
  a: ['à', 'á', 'â', 'ä', 'æ', 'ã', 'å', 'ā'],
  c: ['ç', 'ć', 'č'],
  d: ['ď', 'đ'],
  e: ['è', 'é', 'ê', 'ë', 'ē', 'ė', 'ę'],
  g: ['ğ', 'ġ'],
  i: ['ì', 'í', 'î', 'ï', 'ī', 'į'],
  l: ['ł'],
  n: ['ñ', 'ń'],
  o: ['ò', 'ó', 'ô', 'ö', 'œ', 'ø', 'õ', 'ō'],
  s: ['ß', 'ś', 'š', 'ş'],
  u: ['ù', 'ú', 'û', 'ü', 'ū'],
  y: ['ÿ', 'ý'],
  z: ['ž', 'ź', 'ż'],
  '0': ['∅', '°'],
  '1': ['¹', '½', '⅓', '¼', '⅛'],
  '2': ['²', '⅔'],
  '3': ['³', '¾', '⅜'],
  '4': ['⁴'],
  '5': ['⁵', '⅝'],
  '7': ['⁷', '⅞'],
  '.': [',', '?', '!', ':', ';', '-', '…', '(', ')'],
  ',': [';', ':', '"', "'", '(', ')'],
  '?': ['¿'],
  '!': ['¡'],
  '-': ['–', '—', '·'],
  '$': ['€', '£', '¥', '¢', '₹', '₩'],
};

export const NUMBER_ROW_KEYS: KeySpec[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map(
  (digit) => ({
    label: digit,
    type: 'numeric',
    popups: DEFAULT_POPUPS[digit],
  }),
);

export const SYMBOLS_ROWS: KeySpec[][] = [
  [
    { label: '1', type: 'numeric', popups: DEFAULT_POPUPS['1'] },
    { label: '2', type: 'numeric', popups: DEFAULT_POPUPS['2'] },
    { label: '3', type: 'numeric', popups: DEFAULT_POPUPS['3'] },
    { label: '4', type: 'numeric', popups: DEFAULT_POPUPS['4'] },
    { label: '5', type: 'numeric', popups: DEFAULT_POPUPS['5'] },
    { label: '6', type: 'numeric' },
    { label: '7', type: 'numeric', popups: DEFAULT_POPUPS['7'] },
    { label: '8', type: 'numeric' },
    { label: '9', type: 'numeric' },
    { label: '0', type: 'numeric', popups: DEFAULT_POPUPS['0'] },
  ],
  [
    { label: '@', type: 'letter' },
    { label: '#', type: 'letter' },
    { label: '$', type: 'letter', popups: DEFAULT_POPUPS['$'] },
    { label: '_', type: 'letter' },
    { label: '&', type: 'letter' },
    { label: '-', type: 'letter', popups: DEFAULT_POPUPS['-'] },
    { label: '+', type: 'letter', popups: ['±', '⁺'] },
    { label: '(', type: 'letter', popups: ['<', '{', '['] },
    { label: ')', type: 'letter', popups: ['>', '}', ']'] },
    { label: '/', type: 'letter', popups: ['\\'] },
  ],
  [
    { label: '*', type: 'letter', popups: ['†', '‡', '★'] },
    { label: '"', type: 'letter', popups: ['“', '”', '«', '»'] },
    { label: "'", type: 'letter', popups: ['‘', '’'] },
    { label: ':', type: 'letter' },
    { label: ';', type: 'letter' },
    { label: '!', type: 'letter', popups: ['¡'] },
    { label: '?', type: 'letter', popups: ['¿'] },
  ],
];

export const MORE_SYMBOLS_ROWS: KeySpec[][] = [
  [
    { label: '~', type: 'letter' },
    { label: '`', type: 'letter' },
    { label: '|', type: 'letter' },
    { label: '•', type: 'letter', popups: ['♪', '♥', '♠', '♦', '♣'] },
    { label: '√', type: 'letter' },
    { label: 'π', type: 'letter', popups: ['Π'] },
    { label: '÷', type: 'letter' },
    { label: '×', type: 'letter' },
    { label: '¶', type: 'letter', popups: ['§'] },
    { label: '∆', type: 'letter' },
  ],
  [
    { label: '£', type: 'letter' },
    { label: '¢', type: 'letter' },
    { label: '€', type: 'letter' },
    { label: '¥', type: 'letter' },
    { label: '^', type: 'letter', popups: ['↑', '↓', '←', '→'] },
    { label: '°', type: 'letter', popups: ['′', '″'] },
    { label: '=', type: 'letter', popups: ['≠', '≈', '∞'] },
    { label: '{', type: 'letter' },
    { label: '}', type: 'letter' },
    { label: '\\', type: 'letter' },
  ],
  [
    { label: '%', type: 'letter', popups: ['‰', '℅'] },
    { label: '©', type: 'letter' },
    { label: '®', type: 'letter' },
    { label: '™', type: 'letter' },
    { label: '✓', type: 'letter' },
    { label: '[', type: 'letter', popups: ['‹', '≤', '«'] },
    { label: ']', type: 'letter', popups: ['›', '≥', '»'] },
  ],
];

function makeRows(rowStrings: string[], hints?: string[]): KeySpec[][] {
  return rowStrings.map((row, rowIdx) =>
    [...row].map((ch, colIdx) => ({
      label: ch,
      type: 'letter',
      popups: DEFAULT_POPUPS[ch.toLowerCase()],
      hint: rowIdx === 0 && hints ? hints[colIdx] : undefined,
    })),
  );
}

const ROW_HINTS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const BUILT_IN_LAYOUTS: LayoutDefinition[] = [
  {
    id: 'qwerty',
    name: 'English (QWERTY)',
    locale: 'en-US',
    speechLang: 'en-US',
    assetPath: '/assets/layouts/main/qwerty.txt',
    format: 'txt',
    spacebarLabel: 'English',
    rows: makeRows(['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], ROW_HINTS),
  },
  {
    id: 'qwertz',
    name: 'Deutsch (QWERTZ)',
    locale: 'de-DE',
    speechLang: 'de-DE',
    assetPath: '/assets/layouts/main/qwertz.txt',
    format: 'txt',
    spacebarLabel: 'Deutsch',
    rows: makeRows(['qwertzuiop', 'asdfghjkl', 'yxcvbnm'], ROW_HINTS),
  },
  {
    id: 'azerty',
    name: 'Français (AZERTY)',
    locale: 'fr-FR',
    speechLang: 'fr-FR',
    assetPath: '/assets/layouts/main/azerty.json',
    format: 'json',
    spacebarLabel: 'Français',
    rows: makeRows(['azertyuiop', 'qsdfghjklm', "wxcvbn'"], ROW_HINTS),
  },
  {
    id: 'dvorak',
    name: 'Dvorak',
    locale: 'en-US',
    speechLang: 'en-US',
    assetPath: '/assets/layouts/main/dvorak.json',
    format: 'json',
    spacebarLabel: 'Dvorak',
    rows: makeRows(["',.pyfgcrl", 'aoeuidhtns', 'qjkxbmwvz'], ROW_HINTS),
  },
  {
    id: 'colemak',
    name: 'Colemak',
    locale: 'en-US',
    speechLang: 'en-US',
    assetPath: '/assets/layouts/main/colemak.json',
    format: 'json',
    spacebarLabel: 'Colemak',
    rows: makeRows(['qwfpgjluy;', 'arstdhneio', 'zxcvbkm'], ROW_HINTS),
  },
  {
    id: 'colemak_dh',
    name: 'Colemak-DH',
    locale: 'en-US',
    speechLang: 'en-US',
    assetPath: '/assets/layouts/main/colemak_dh.json',
    format: 'json',
    spacebarLabel: 'Colemak-DH',
    rows: makeRows(['qwfpbjluy;', 'arstgmneio', 'zxcdvkh'], ROW_HINTS),
  },
  {
    id: 'workman',
    name: 'Workman',
    locale: 'en-US',
    speechLang: 'en-US',
    assetPath: '/assets/layouts/main/workman.txt',
    format: 'txt',
    spacebarLabel: 'Workman',
    rows: makeRows(['qdrwbjfup;', 'ashtgyneoi', 'zxmcvkl'], ROW_HINTS),
  },
  {
    id: 'bepo',
    name: 'Bépo',
    locale: 'fr-FR',
    speechLang: 'fr-FR',
    assetPath: '/assets/layouts/main/bepo.txt',
    format: 'txt',
    spacebarLabel: 'Bépo',
    rows: makeRows(['bépoèvdljz', 'auie,ctsrn', 'àyx.k\'qghf'], ROW_HINTS),
  },
  {
    id: 'turkish',
    name: 'Türkçe',
    locale: 'tr-TR',
    speechLang: 'tr-TR',
    assetPath: '/assets/layouts/main/turkish.txt',
    format: 'txt',
    spacebarLabel: 'Türkçe',
    rows: makeRows(['qwertyuıop', 'asdfghjklş', 'zxcvbnmöç'], ROW_HINTS),
  },
  {
    id: 'russian',
    name: 'Русский',
    locale: 'ru-RU',
    speechLang: 'ru-RU',
    assetPath: '/assets/layouts/main/russian.txt',
    format: 'txt',
    spacebarLabel: 'Русский',
    rows: makeRows(['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'], ROW_HINTS),
  },
  {
    id: 'greek',
    name: 'Ελληνικά',
    locale: 'el-GR',
    speechLang: 'el-GR',
    assetPath: '/assets/layouts/main/greek.json',
    format: 'json',
    spacebarLabel: 'Ελληνικά',
    rows: makeRows([';ςερτυθιοπ', 'ασδφγηξκλ', 'ζχψωβνμ'], ROW_HINTS),
  },
  {
    id: 'farsi',
    name: 'فارسی (Farsi)',
    locale: 'fa-IR',
    speechLang: 'fa-IR',
    direction: 'rtl',
    assetPath: '/assets/layouts/main/farsi.txt',
    format: 'txt',
    spacebarLabel: 'فارسی',
    rows: makeRows(['ضصثقفغعهخحج', 'شسیبلاتنمکگ', 'ظطزرذدپو'], ROW_HINTS),
  },
  {
    id: 'arabic',
    name: 'العربية (Arabic)',
    locale: 'ar-SA',
    speechLang: 'ar-SA',
    direction: 'rtl',
    assetPath: '/assets/layouts/main/arabic.txt',
    format: 'txt',
    spacebarLabel: 'العربية',
    rows: makeRows(['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ئءؤرلاىةوزظ'], ROW_HINTS),
  },
  {
    id: 'hebrew',
    name: 'עברית (Hebrew)',
    locale: 'he-IL',
    speechLang: 'he-IL',
    direction: 'rtl',
    assetPath: '/assets/layouts/main/hebrew.json',
    format: 'json',
    spacebarLabel: 'עברית',
    rows: makeRows(['קראטוןםפ', 'שדגכעיחלךף', 'זסבהנמצתץ'], ROW_HINTS),
  },
];

// Parses HeliBoard's authentic .txt or .json main layout format
export function parseHeliBoardLayout(raw: string, fallbackName = 'Custom'): KeySpec[][] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown[][];
      if (!Array.isArray(parsed)) return null;
      return parsed.map((row, rowIdx) =>
        (Array.isArray(row) ? row : [])
          .map((item) => parseJsonKey(item, rowIdx))
          .filter((k): k is KeySpec => Boolean(k)),
      ).filter((r) => r.length > 0);
    } catch {
      return null;
    }
  }

  // HeliBoard .txt format: lines of space-separated keys OR plain rows of characters
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  if (!lines.length) return null;

  return lines.map((line, rowIdx) => {
    const tokens = line.includes(' ')
      ? line.split(/\s+/).filter(Boolean)
      : [...line];
    return tokens.map((tok, colIdx) => {
      // HeliBoard supports `label popup1 popup2` or simple single-char tokens
      const base = tok.split(' ')[0];
      return {
        label: base,
        type: 'letter' as const,
        popups: DEFAULT_POPUPS[base.toLowerCase()],
        hint: rowIdx === 0 && colIdx < 10 ? ROW_HINTS[colIdx] : undefined,
      };
    });
  }).filter((r) => r.length > 0);
}

function parseJsonKey(node: unknown, rowIdx: number): KeySpec | null {
  if (!node || typeof node !== 'object') return null;
  const obj = node as Record<string, unknown>;

  if (obj.$ === 'shift_state_selector') {
    const def = (obj.default ?? obj.unshifted) as Record<string, unknown> | undefined;
    const shifted = (obj.shiftedManual ?? obj.shifted) as Record<string, unknown> | undefined;
    const base = def ? parseJsonKey(def, rowIdx) : null;
    if (!base) return null;
    if (shifted && typeof shifted.label === 'string') {
      base.shiftedLabel = shifted.label;
    }
    return base;
  }

  if (obj.$ === 'variation_selector' && obj.default) {
    return parseJsonKey(obj.default, rowIdx);
  }

  if (typeof obj.label !== 'string') return null;
  const popups: string[] = [];
  if (obj.popup && typeof obj.popup === 'object') {
    const popup = obj.popup as Record<string, unknown>;
    const main = popup.main as Record<string, unknown> | undefined;
    if (main && typeof main.label === 'string') popups.push(main.label);
    if (Array.isArray(popup.relevant)) {
      for (const rel of popup.relevant) {
        if (rel && typeof rel === 'object' && typeof (rel as Record<string, unknown>).label === 'string') {
          popups.push((rel as Record<string, unknown>).label as string);
        }
      }
    }
  }
  const fallbackPopups = DEFAULT_POPUPS[obj.label.toLowerCase()] ?? [];
  const mergedPopups = Array.from(new Set([...popups, ...fallbackPopups]));

  return {
    label: obj.label,
    type: 'letter',
    popups: mergedPopups.length ? mergedPopups : undefined,
  };
}

export async function loadLayoutAsset(layout: LayoutDefinition): Promise<KeySpec[][] | null> {
  if (!layout.assetPath) return null;
  try {
    const res = await fetch(layout.assetPath);
    if (!res.ok) return null;
    const text = await res.text();
    const parsed = parseHeliBoardLayout(text, layout.name);
    if (!parsed || parsed.length < 2) return null;
    // Attach subtle top-row number hints
    if (parsed[0]) {
      parsed[0] = parsed[0].map((k, idx) => ({
        ...k,
        hint: k.hint ?? (idx < 10 ? ROW_HINTS[idx] : undefined),
      }));
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getLayoutById(id: string, customLayoutRaw?: string, customLayoutName?: string): LayoutDefinition {
  if (id === 'custom') {
    const parsed = customLayoutRaw ? parseHeliBoardLayout(customLayoutRaw, customLayoutName || 'Custom') : null;
    return {
      id: 'custom',
      name: customLayoutName || 'Custom Layout',
      locale: 'en-US',
      speechLang: 'en-US',
      format: customLayoutRaw?.trim().startsWith('[') ? 'json' : 'txt',
      spacebarLabel: customLayoutName || 'Custom',
      rows: parsed && parsed.length > 0 ? parsed : BUILT_IN_LAYOUTS[0].rows,
    };
  }
  return BUILT_IN_LAYOUTS.find((l) => l.id === id) ?? BUILT_IN_LAYOUTS[0];
}
