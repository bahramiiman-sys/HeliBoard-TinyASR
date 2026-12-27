import { useCallback, useRef } from 'react';

export function useKeyboardFeedback(soundEnabled: boolean, vibrateEnabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const playClick = useCallback(
    (kind: 'char' | 'func' | 'delete' | 'space' = 'char') => {
      if (vibrateEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(kind === 'char' ? 12 : 18);
        } catch {
          // ignore on devices that restrict vibration
        }
      }

      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctxRef.current) ctxRef.current = new AudioCtx();
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const baseFreq =
          kind === 'delete' ? 210 : kind === 'space' ? 260 : kind === 'func' ? 320 : 410;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.032);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } catch {
        // ignore audio errors
      }
    },
    [soundEnabled, vibrateEnabled],
  );

  return { playClick };
}
