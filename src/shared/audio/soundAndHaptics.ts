export type SoundEventType =
  | 'tap'
  | 'click'
  | 'success'
  | 'error'
  | 'levelup'
  | 'morse_dot'
  | 'morse_dash';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playSoundAndHaptic(
  type: SoundEventType,
  soundEnabled: boolean = true,
  hapticsEnabled: boolean = true
): void {
  if (typeof window === 'undefined') return;

  // 1. Trigger Haptics
  if (hapticsEnabled) {
    try {
      const tgWebApp = (
        window as unknown as {
          Telegram?: {
            WebApp?: {
              isVersionAtLeast?: (v: string) => boolean;
              HapticFeedback?: {
                impactOccurred: (style: string) => void;
                notificationOccurred: (t: string) => void;
              };
            };
          };
        }
      ).Telegram?.WebApp;

      const tgHaptic = tgWebApp?.isVersionAtLeast?.('6.1') ? tgWebApp.HapticFeedback : undefined;

      if (tgHaptic) {
        if (type === 'error') tgHaptic.notificationOccurred('error');
        else if (type === 'levelup' || type === 'success') tgHaptic.notificationOccurred('success');
        else tgHaptic.impactOccurred(type === 'morse_dash' ? 'heavy' : 'light');
      } else if (navigator.vibrate) {
        if (type === 'error') navigator.vibrate([30, 40, 30]);
        else if (type === 'levelup') navigator.vibrate([25, 30, 50]);
        else navigator.vibrate(12);
      }
    } catch {
      // Ignore haptic errors in restricted webviews
    }
  }

  // 2. Synthesize WebAudio Tone
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (type === 'levelup' || type === 'success') {
      const notes = type === 'levelup' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.055);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.055 + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.055);
        osc.stop(ctx.currentTime + idx * 0.055 + 0.15);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
      return;
    }

    if (type === 'morse_dot' || type === 'morse_dash') {
      const dur = type === 'morse_dash' ? 0.18 : 0.07;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
      return;
    }

    // Default tap / click
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(type === 'tap' ? 490 : 620, ctx.currentTime);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}
