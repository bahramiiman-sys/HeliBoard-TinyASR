import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Copy,
  Redo2,
  Scissors,
  TextSelect,
  Undo2,
} from 'lucide-react';
import { ColorPalette, ThemeStyle, ToolbarKey } from '../types/heliboard';
import { getStyleTokens } from '../data/themes';

interface DpadPanelProps {
  palette: ColorPalette;
  styleName: ThemeStyle;
  keyBorders: boolean;
  heightScale: number;
  onAction: (action: ToolbarKey) => void;
  onSwitchAlpha: () => void;
}

// Directly mirrors HeliBoard's app/src/main/assets/layouts/dpad/dpad.json
export function DpadPanel({
  palette,
  styleName,
  keyBorders,
  heightScale,
  onAction,
  onSwitchAlpha,
}: DpadPanelProps) {
  const tokens = getStyleTokens(styleName, keyBorders);
  const borderStyle =
    keyBorders || tokens.showBorderDefault
      ? { border: `1px solid ${palette.keyBorder}` }
      : undefined;
  const rowHeight = Math.round(52 * heightScale);

  const btn = (
    key: string,
    label: React.ReactNode,
    onClick: () => void,
    kind: 'key' | 'func' = 'func',
    flex = 1,
    sublabel?: string,
  ) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      style={{
        flex,
        height: `${rowHeight}px`,
        backgroundColor: kind === 'key' ? palette.keys : palette.functionalKeys,
        color: palette.text,
        ...borderStyle,
      }}
      className={`keyboard-key ${tokens.keyRadius} ${tokens.shadow} flex flex-col items-center justify-center gap-0.5 text-xs font-medium`}
    >
      {label}
      {sublabel && (
        <span className="text-[10px] opacity-70">{sublabel}</span>
      )}
    </button>
  );

  return (
    <div className={`flex flex-col ${tokens.rowGap} p-1.5`} data-testid="dpad-panel">
      <div className={`flex ${tokens.keyGap}`}>
        {btn('copy', <Copy className="w-4 h-4" />, () => onAction('COPY'), 'func', 1, 'Copy')}
        {btn('start', <span className="text-xs font-semibold">⇤</span>, () => onAction('PAGE_START'), 'func', 1, 'Start')}
        {btn('up', <ArrowUp className="w-5 h-5" />, () => onAction('UP'), 'key', 1.3)}
        {btn('end', <span className="text-xs font-semibold">⇥</span>, () => onAction('PAGE_END'), 'func', 1, 'End')}
        {btn('paste', <Clipboard className="w-4 h-4" />, () => onAction('PASTE'), 'func', 1, 'Paste')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        {btn('cut', <Scissors className="w-4 h-4" />, () => onAction('CUT'), 'func', 1, 'Cut')}
        {btn('left', <ArrowLeft className="w-5 h-5" />, () => onAction('LEFT'), 'key', 1.1)}
        {btn('select', <TextSelect className="w-4 h-4" />, () => onAction('SELECT_WORD'), 'func', 1.2, 'Select')}
        {btn('right', <ArrowRight className="w-5 h-5" />, () => onAction('RIGHT'), 'key', 1.1)}
        {btn('all', <span className="text-xs font-semibold">ALL</span>, () => onAction('SELECT_ALL'), 'func', 1, 'All')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        {btn('undo', <Undo2 className="w-4 h-4" />, () => onAction('UNDO'), 'func', 1, 'Undo')}
        {btn('wleft', <ChevronLeft className="w-5 h-5" />, () => onAction('WORD_LEFT'), 'func', 1, 'Word')}
        {btn('down', <ArrowDown className="w-5 h-5" />, () => onAction('DOWN'), 'key', 1.3)}
        {btn('wright', <ChevronRight className="w-5 h-5" />, () => onAction('WORD_RIGHT'), 'func', 1, 'Word')}
        {btn('redo', <Redo2 className="w-4 h-4" />, () => onAction('REDO'), 'func', 1, 'Redo')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        <button
          type="button"
          onClick={onSwitchAlpha}
          style={{
            height: `${Math.round(40 * heightScale)}px`,
            backgroundColor: palette.actionBg,
            color: palette.actionText,
          }}
          className={`keyboard-key ${tokens.functionalRadius} flex-1 text-sm font-medium flex items-center justify-center`}
        >
          Back to Keyboard
        </button>
      </div>
    </div>
  );
}
