import { CornerDownLeft, Delete, Space } from 'lucide-react';
import { ColorPalette, ThemeStyle } from '../types/heliboard';
import { getStyleTokens } from '../data/themes';

interface NumpadPanelProps {
  palette: ColorPalette;
  styleName: ThemeStyle;
  keyBorders: boolean;
  heightScale: number;
  onText: (text: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onSwitchAlpha: () => void;
  onSwitchSymbols: () => void;
}

// Directly mirrors HeliBoard's app/src/main/assets/layouts/numpad/numpad.json
export function NumpadPanel({
  palette,
  styleName,
  keyBorders,
  heightScale,
  onText,
  onBackspace,
  onEnter,
  onSwitchAlpha,
  onSwitchSymbols,
}: NumpadPanelProps) {
  const tokens = getStyleTokens(styleName, keyBorders);
  const borderStyle =
    keyBorders || tokens.showBorderDefault
      ? { border: `1px solid ${palette.keyBorder}` }
      : undefined;
  const rowHeight = Math.round(48 * heightScale);

  const keyBtn = (
    label: string | React.ReactNode,
    onClick: () => void,
    kind: 'num' | 'func' | 'action' = 'num',
    flex = 1,
    keyId?: string,
  ) => (
    <button
      key={keyId}
      type="button"
      onClick={onClick}
      style={{
        flex,
        height: `${rowHeight}px`,
        backgroundColor:
          kind === 'action'
            ? palette.actionBg
            : kind === 'func'
              ? palette.functionalKeys
              : palette.keys,
        color: kind === 'action' ? palette.actionText : palette.text,
        ...borderStyle,
      }}
      className={`keyboard-key ${tokens.keyRadius} ${tokens.shadow} flex items-center justify-center ${
        kind === 'num' ? 'text-xl font-medium' : 'text-base font-medium'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className={`flex flex-col ${tokens.rowGap} p-1.5`} data-testid="numpad-panel">
      <div className={`flex ${tokens.keyGap}`}>
        {keyBtn('+', () => onText('+'), 'func', 0.9, '+')}
        {keyBtn('1', () => onText('1'), 'num', 1.2, '1')}
        {keyBtn('2', () => onText('2'), 'num', 1.2, '2')}
        {keyBtn('3', () => onText('3'), 'num', 1.2, '3')}
        {keyBtn('%', () => onText('%'), 'func', 0.9, '%')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        {keyBtn('-', () => onText('-'), 'func', 0.9, '-')}
        {keyBtn('4', () => onText('4'), 'num', 1.2, '4')}
        {keyBtn('5', () => onText('5'), 'num', 1.2, '5')}
        {keyBtn('6', () => onText('6'), 'num', 1.2, '6')}
        {keyBtn(<Space className="w-5 h-5" />, () => onText(' '), 'func', 0.9, 'space')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        {keyBtn('*', () => onText('*'), 'func', 0.9, '*')}
        {keyBtn('7', () => onText('7'), 'num', 1.2, '7')}
        {keyBtn('8', () => onText('8'), 'num', 1.2, '8')}
        {keyBtn('9', () => onText('9'), 'num', 1.2, '9')}
        {keyBtn(<Delete className="w-5 h-5" />, onBackspace, 'func', 0.9, 'del')}
      </div>
      <div className={`flex ${tokens.keyGap}`}>
        {keyBtn('ABC', onSwitchAlpha, 'func', 1, 'alpha')}
        {keyBtn(',', () => onText(','), 'func', 0.75, 'comma')}
        {keyBtn('?123', onSwitchSymbols, 'func', 0.9, 'sym')}
        {keyBtn('0', () => onText('0'), 'num', 1.25, '0')}
        {keyBtn('=', () => onText('='), 'func', 0.75, 'eq')}
        {keyBtn('.', () => onText('.'), 'func', 0.75, 'dot')}
        {keyBtn(<CornerDownLeft className="w-5 h-5" />, onEnter, 'action', 1, 'enter')}
      </div>
    </div>
  );
}
