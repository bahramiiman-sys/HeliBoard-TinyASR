import { useState } from 'react';
import { Delete, Pin, PinOff, Plus, Search, Trash2, X } from 'lucide-react';
import { ClipboardEntry, ColorPalette, ThemeStyle } from '../types/heliboard';
import { getStyleTokens } from '../data/themes';

interface ClipboardPanelProps {
  palette: ColorPalette;
  styleName: ThemeStyle;
  keyBorders: boolean;
  heightScale: number;
  entries: ClipboardEntry[];
  onPasteEntry: (text: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearUnpinned: () => void;
  onAddSnippet: (text: string) => void;
  onBackspace: () => void;
  onSwitchAlpha: () => void;
}

export function ClipboardPanel({
  palette,
  styleName,
  keyBorders,
  heightScale,
  entries,
  onPasteEntry,
  onTogglePin,
  onDeleteEntry,
  onClearUnpinned,
  onAddSnippet,
  onBackspace,
  onSwitchAlpha,
}: ClipboardPanelProps) {
  const tokens = getStyleTokens(styleName, keyBorders);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const sorted = [...entries]
    .filter((e) => !search.trim() || e.text.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.timestamp - a.timestamp;
    });

  const panelHeight = Math.round(182 * heightScale);

  const handleSave = () => {
    const t = draft.trim();
    if (!t) return;
    onAddSnippet(t);
    setDraft('');
    setAdding(false);
  };

  return (
    <div className="flex flex-col select-none" data-testid="clipboard-panel">
      {/* Header row */}
      <div
        className="flex items-center gap-1.5 px-2 py-1.5 border-b"
        style={{ borderColor: palette.keyBorder }}
      >
        <div
          className={`flex-1 flex items-center gap-1.5 px-2.5 h-8 ${tokens.keyRadius}`}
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
            placeholder="Filter clipboard history…"
            className="flex-1 bg-transparent text-xs outline-none placeholder:opacity-55 min-w-0"
            style={{ color: palette.text }}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} className="opacity-60 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className={`h-8 px-2.5 ${tokens.keyRadius} flex items-center gap-1 text-xs font-medium transition-colors`}
          style={{
            backgroundColor: adding ? palette.accent : palette.functionalKeys,
            color: adding ? '#FFFFFF' : palette.text,
          }}
          title="Add clipboard snippet"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
        <button
          type="button"
          onClick={onClearUnpinned}
          className={`h-8 w-8 ${tokens.keyRadius} flex items-center justify-center hover:bg-black/10 transition-colors`}
          style={{ color: palette.hintText }}
          title="Clear unpinned items"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Add snippet form */}
      {adding && (
        <div
          className="flex items-center gap-1.5 px-2 py-1.5 border-b"
          style={{ borderColor: palette.keyBorder }}
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Type a reusable snippet to pin/save…"
            className={`flex-1 h-8 px-2.5 text-xs outline-none ${tokens.keyRadius}`}
            style={{
              backgroundColor: palette.keys,
              color: palette.text,
              border: `1px solid ${palette.keyBorder}`,
            }}
          />
          <button
            type="button"
            onClick={handleSave}
            className={`h-8 px-3 ${tokens.keyRadius} text-xs font-medium text-white`}
            style={{ backgroundColor: palette.accent }}
          >
            Save
          </button>
        </div>
      )}

      {/* Entries grid */}
      <div className="overflow-y-auto p-2" style={{ height: `${panelHeight}px` }}>
        {sorted.length === 0 ? (
          <div
            className="h-full flex flex-col items-center justify-center text-xs opacity-65 gap-1"
            style={{ color: palette.hintText }}
          >
            <span>Clipboard history is empty.</span>
            <span>Copy text from the editor or tap Add above.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {sorted.map((item) => (
              <div
                key={item.id}
                className={`group flex flex-col justify-between gap-1.5 p-2.5 ${tokens.keyRadius} transition-colors`}
                style={{
                  backgroundColor: palette.keys,
                  color: palette.text,
                  border: `1px solid ${item.pinned ? palette.accent : palette.keyBorder}`,
                }}
              >
                <button
                  type="button"
                  onClick={() => onPasteEntry(item.text)}
                  className="text-left text-xs leading-relaxed line-clamp-3 hover:opacity-85 cursor-pointer"
                >
                  {item.text}
                </button>
                <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: palette.keyBorder }}>
                  <span className="text-[10px] opacity-55">
                    {item.pinned ? 'Pinned' : new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10"
                      style={{ color: item.pinned ? palette.accent : palette.hintText }}
                      title={item.pinned ? 'Unpin' : 'Pin'}
                    >
                      {item.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(item.id)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10"
                      style={{ color: palette.hintText }}
                      title="Delete"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom row */}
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
          {entries.length} clip{entries.length === 1 ? '' : 's'}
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
