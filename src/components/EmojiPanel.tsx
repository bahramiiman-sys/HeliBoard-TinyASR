import { useEffect, useMemo, useState } from 'react';
import { Delete, Search, X } from 'lucide-react';
import {
  EMOJI_CATEGORIES_META,
  EMOJI_KEYWORDS,
  loadEmojiCategory,
} from '../data/emojis';
import { ColorPalette, ThemeStyle } from '../types/heliboard';
import { getStyleTokens } from '../data/themes';

interface EmojiPanelProps {
  palette: ColorPalette;
  styleName: ThemeStyle;
  keyBorders: boolean;
  heightScale: number;
  recentEmojis: string[];
  onPickEmoji: (emoji: string) => void;
  onBackspace: () => void;
  onSwitchAlpha: () => void;
}

export function EmojiPanel({
  palette,
  styleName,
  keyBorders,
  heightScale,
  recentEmojis,
  onPickEmoji,
  onBackspace,
  onSwitchAlpha,
}: EmojiPanelProps) {
  const tokens = getStyleTokens(styleName, keyBorders);
  const [activeCat, setActiveCat] = useState<string>(recentEmojis.length > 0 ? 'recent' : 'smileys');
  const [search, setSearch] = useState('');
  const [loadedMap, setLoadedMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const meta = EMOJI_CATEGORIES_META.find((c) => c.id === activeCat);
    if (!meta || !meta.assetPath || loadedMap[activeCat]) return;
    let cancelled = false;
    loadEmojiCategory(meta).then((items) => {
      if (!cancelled) {
        setLoadedMap((prev) => ({ ...prev, [activeCat]: items }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeCat, loadedMap]);

  const currentItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      const matched = Object.entries(EMOJI_KEYWORDS)
        .filter(([, kw]) => kw.includes(q))
        .map(([em]) => em);
      const allLoaded = Object.values(loadedMap).flat();
      const extra = allLoaded.filter((em) => em.includes(q));
      return Array.from(new Set([...matched, ...extra]));
    }
    if (activeCat === 'recent') return recentEmojis;
    const meta = EMOJI_CATEGORIES_META.find((c) => c.id === activeCat);
    return loadedMap[activeCat] ?? meta?.emojis ?? [];
  }, [activeCat, loadedMap, recentEmojis, search]);

  const panelHeight = Math.round(182 * heightScale);

  return (
    <div className="flex flex-col select-none" data-testid="emoji-panel">
      {/* Category tabs */}
      <div
        className="flex items-center gap-0.5 px-1.5 py-1 border-b overflow-x-auto no-scrollbar"
        style={{ borderColor: palette.keyBorder }}
      >
        {EMOJI_CATEGORIES_META.map((cat) => {
          const isActive = !search && activeCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCat(cat.id);
              }}
              title={cat.label}
              className={`shrink-0 px-2 h-7 ${tokens.keyRadius} flex items-center justify-center text-sm transition-colors`}
              style={{
                backgroundColor: isActive
                  ? palette.isDark
                    ? 'rgba(255,255,255,0.14)'
                    : 'rgba(0,0,0,0.09)'
                  : 'transparent',
                color: isActive ? palette.accent : palette.text,
              }}
            >
              {cat.icon}
            </button>
          );
        })}
      </div>

      {/* Inline search */}
      <div className="px-2 pt-1.5 pb-1">
        <div
          className={`flex items-center gap-1.5 px-2.5 h-8 ${tokens.keyRadius}`}
          style={{
            backgroundColor: palette.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
            color: palette.text,
          }}
        >
          <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search emojis (e.g. heart, rocket, smile)…"
            className="flex-1 bg-transparent text-xs outline-none placeholder:opacity-55 min-w-0"
            style={{ color: palette.text }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="opacity-60 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Emoji grid */}
      <div
        className="overflow-y-auto px-1.5 pb-1.5"
        style={{ height: `${panelHeight}px` }}
      >
        {currentItems.length === 0 ? (
          <div
            className="h-full flex items-center justify-center text-xs opacity-60"
            style={{ color: palette.hintText }}
          >
            {activeCat === 'recent' ? 'No recent emojis yet.' : 'No matching emojis.'}
          </div>
        ) : (
          <div
            className={
              activeCat === 'emoticons' && !search
                ? 'grid grid-cols-3 gap-1'
                : 'grid grid-cols-8 sm:grid-cols-10 gap-0.5'
            }
          >
            {currentItems.map((emoji, idx) => (
              <button
                key={`${emoji}-${idx}`}
                type="button"
                onClick={() => onPickEmoji(emoji)}
                className={`keyboard-key ${tokens.keyRadius} ${
                  activeCat === 'emoticons' && !search
                    ? 'h-9 px-2 text-xs font-mono'
                    : 'h-9 text-2xl'
                } flex items-center justify-center hover:bg-black/10 transition-colors`}
                style={{ color: palette.text }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom row matching HeliBoard emoji_bottom_row.json */}
      <div
        className="flex items-center justify-between gap-2 px-2 py-1.5 border-t"
        style={{ borderColor: palette.keyBorder }}
      >
        <button
          type="button"
          onClick={onSwitchAlpha}
          style={{
            backgroundColor: palette.functionalKeys,
            color: palette.text,
            border: keyBorders ? `1px solid ${palette.keyBorder}` : undefined,
          }}
          className={`keyboard-key ${tokens.functionalRadius} px-4 h-9 text-xs font-semibold`}
        >
          ABC
        </button>
        <span className="text-[11px] opacity-60" style={{ color: palette.hintText }}>
          {search
            ? `${currentItems.length} results`
            : EMOJI_CATEGORIES_META.find((c) => c.id === activeCat)?.label}
        </span>
        <button
          type="button"
          onClick={onBackspace}
          style={{
            backgroundColor: palette.functionalKeys,
            color: palette.text,
            border: keyBorders ? `1px solid ${palette.keyBorder}` : undefined,
          }}
          className={`keyboard-key ${tokens.functionalRadius} px-3.5 h-9 flex items-center justify-center`}
          title="Backspace"
        >
          <Delete className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
