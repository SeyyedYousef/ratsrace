export type SoundEventType =
  | 'tap'
  | 'click'
  | 'coin_collect'
  | 'upgrade'
  | 'box_tick'
  | 'box_shake'
  | 'jackpot'
  | 'success'
  | 'error'
  | 'levelup'
  | 'morse_dot'
  | 'morse_dash';

let sharedAudioCtx: AudioContext | null = null;
let masterDryBus: GainNode | null = null;
let masterWetBus: GainNode | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let unlockListenersAttached = false;

// Warm, non-fatiguing phone-speaker-friendly Pentatonic scale (E4 to G5 -> NEVER piercing!)
const TAP_MARIMBA_SCALE_HZ: readonly number[] = [
  329.63, // E4
  369.99, // F#4
  392.0,  // G4
  440.0,  // A4
  493.88, // B4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  783.99, // G5
  880.0,  // A5
  987.77, // B5
];

let tapComboIndex = 0;
let tapComboStreakCount = 0;
let lastTapAudioTimestamp = 0;
let boxTickStep = 0;

function ensureUnlockListeners(): void {
  if (unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = true;

  const unlock = () => {
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore WebView autoplay errors
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('click', unlock, { passive: true });
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Soft pink-tilted white noise for warm organic impacts & coin transients
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.6));
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function createWarmStudioImpulse(ctx: AudioContext): AudioBuffer {
  const durationSec = 0.34;
  const length = Math.floor(ctx.sampleRate * durationSec);
  const ir = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, 2.8);
      const raw = (Math.random() * 2 - 1) * env;
      // Gentle low-pass smoothing so reverb tail feels warm velvet, never metallic
      lp = lp * 0.72 + raw * 0.28;
      data[i] = lp * 0.6;
    }
  }
  return ir;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  ensureUnlockListeners();

  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }

  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }

  if (sharedAudioCtx && !masterDryBus) {
    try {
      const dryInput = sharedAudioCtx.createGain();
      dryInput.gain.value = 0.94;

      // Gentle low-mid body warmth + soft high rolloff so mobile speakers sound rich & smooth
      const lowShelf = sharedAudioCtx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 260;
      lowShelf.gain.value = 2.4;

      const highShelf = sharedAudioCtx.createBiquadFilter();
      highShelf.type = 'highshelf';
      highShelf.frequency.value = 3400;
      highShelf.gain.value = -3.8;

      const compressor = sharedAudioCtx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 20;
      compressor.ratio.value = 4.0;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.12;

      dryInput.connect(lowShelf);
      lowShelf.connect(highShelf);
      highShelf.connect(compressor);
      compressor.connect(sharedAudioCtx.destination);
      masterDryBus = dryInput;

      // Dedicated subtle studio-room reverb bus for rewards, upgrades & celebrations
      const wetInput = sharedAudioCtx.createGain();
      wetInput.gain.value = 0.24;
      const convolver = sharedAudioCtx.createConvolver();
      convolver.buffer = createWarmStudioImpulse(sharedAudioCtx);
      wetInput.connect(convolver);
      convolver.connect(highShelf);
      masterWetBus = wetInput;
    } catch {
      masterDryBus = null;
      masterWetBus = null;
    }
  }

  return sharedAudioCtx;
}

function getDryDest(ctx: AudioContext): AudioNode {
  return masterDryBus || ctx.destination;
}

function getWetDest(ctx: AudioContext): AudioNode | null {
  return masterWetBus;
}

function scheduleTone(params: {
  ctx: AudioContext;
  type: OscillatorType;
  startFreq: number;
  endFreq?: number;
  startTime: number;
  attackSec?: number;
  durationSec: number;
  peakGain: number;
  detuneCents?: number;
  lowpassHz?: number;
  sendToReverb?: boolean;
}): void {
  const {
    ctx,
    type,
    startFreq,
    endFreq,
    startTime,
    attackSec = 0.003,
    durationSec,
    peakGain,
    detuneCents = 0,
    lowpassHz,
    sendToReverb = false,
  } = params;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(24, startFreq), startTime);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(24, endFreq),
      startTime + Math.max(0.012, durationSec * 0.78)
    );
  }
  if (detuneCents !== 0) {
    osc.detune.setValueAtTime(detuneCents, startTime);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  let lastNode: AudioNode = osc;
  if (lowpassHz) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpassHz, startTime);
    filter.Q.value = 0.85;
    lastNode.connect(filter);
    lastNode = filter;
  }
  lastNode.connect(gain);
  gain.connect(getDryDest(ctx));
  if (sendToReverb) {
    const wet = getWetDest(ctx);
    if (wet) gain.connect(wet);
  }

  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.012);
}

/**
 * Plays a short, sculpted acoustic transient burst (wooden tap, tactile glass click,
 * metallic coin clink, or chest rattle) so sounds feel physical rather than synthetic.
 */
function scheduleNoiseBurst(params: {
  ctx: AudioContext;
  startTime: number;
  durationSec: number;
  peakGain: number;
  filterType: BiquadFilterType;
  filterFreqHz: number;
  filterQ?: number;
  sendToReverb?: boolean;
}): void {
  const {
    ctx,
    startTime,
    durationSec,
    peakGain,
    filterType,
    filterFreqHz,
    filterQ = 1.4,
    sendToReverb = false,
  } = params;

  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreqHz, startTime);
  filter.Q.value = filterQ;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.0018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(getDryDest(ctx));
  if (sendToReverb) {
    const wet = getWetDest(ctx);
    if (wet) gain.connect(wet);
  }

  src.start(startTime, Math.random() * 0.15, durationSec + 0.01);
}

/**
 * Plays a warm Rhodes-like musical bell/chime note (rich fundamental + soft 2nd harmonic + gentle shimmer).
 */
function scheduleWarmBellNote(params: {
  ctx: AudioContext;
  freq: number;
  startTime: number;
  durationSec: number;
  peakGain: number;
  sendToReverb?: boolean;
}): void {
  const { ctx, freq, startTime, durationSec, peakGain, sendToReverb = true } = params;
  // Warm velvet fundamental
  scheduleTone({
    ctx,
    type: 'sine',
    startFreq: freq,
    startTime,
    attackSec: 0.004,
    durationSec,
    peakGain,
    detuneCents: -3,
    sendToReverb,
  });
  // Slight stereo chorus twin
  scheduleTone({
    ctx,
    type: 'triangle',
    startFreq: freq,
    startTime,
    attackSec: 0.005,
    durationSec: durationSec * 0.78,
    peakGain: peakGain * 0.36,
    detuneCents: 4,
    lowpassHz: 2800,
    sendToReverb,
  });
  // Soft harmonic tine transient (decays quickly so tone stays sweet & warm)
  scheduleTone({
    ctx,
    type: 'sine',
    startFreq: freq * 2.0,
    startTime,
    attackSec: 0.002,
    durationSec: Math.min(0.09, durationSec * 0.35),
    peakGain: peakGain * 0.22,
    lowpassHz: 3600,
    sendToReverb: false,
  });
}

function triggerHapticFeedback(type: SoundEventType, hapticsEnabled: boolean): void {
  if (!hapticsEnabled || typeof window === 'undefined') return;
  try {
    const tgWebApp = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            isVersionAtLeast?: (v: string) => boolean;
            HapticFeedback?: {
              impactOccurred: (style: string) => void;
              notificationOccurred: (t: string) => void;
              selectionChanged?: () => void;
            };
          };
        };
      }
    ).Telegram?.WebApp;

    const tgHaptic = tgWebApp?.isVersionAtLeast?.('6.1') ? tgWebApp.HapticFeedback : undefined;

    if (tgHaptic) {
      if (type === 'error') {
        tgHaptic.notificationOccurred('warning');
      } else if (type === 'levelup' || type === 'jackpot') {
        tgHaptic.notificationOccurred('success');
      } else if (type === 'success' || type === 'coin_collect' || type === 'upgrade') {
        tgHaptic.impactOccurred('medium');
      } else if (type === 'morse_dash' || type === 'box_shake') {
        tgHaptic.impactOccurred('heavy');
      } else if (type === 'click' || type === 'box_tick') {
        if (typeof tgHaptic.selectionChanged === 'function') {
          tgHaptic.selectionChanged();
        } else {
          tgHaptic.impactOccurred('soft');
        }
      } else {
        tgHaptic.impactOccurred('light');
      }
    } else if (navigator.vibrate) {
      if (type === 'error') navigator.vibrate([16, 28, 16]);
      else if (type === 'levelup' || type === 'jackpot') navigator.vibrate([18, 22, 42]);
      else if (type === 'box_tick' || type === 'click') navigator.vibrate(5);
      else navigator.vibrate(9);
    }
  } catch {
    // Ignore haptic errors in restricted WebViews
  }
}

export function playSoundAndHaptic(
  type: SoundEventType,
  soundEnabled: boolean = true,
  hapticsEnabled: boolean = true
): void {
  if (typeof window === 'undefined') return;

  triggerHapticFeedback(type, hapticsEnabled);
  if (!soundEnabled) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime;

    // =========================================================================
    // 1. SATISFYING TACTILE MINING TAP (Warm Wood-Pop + Velvet Gold Coin)
    // =========================================================================
    if (type === 'tap') {
      const nowMs = performance.now();
      const deltaMs = nowMs - lastTapAudioTimestamp;
      lastTapAudioTimestamp = nowMs;

      if (deltaMs <= 650) {
        tapComboStreakCount += 1;
        tapComboIndex =
          tapComboIndex < TAP_MARIMBA_SCALE_HZ.length - 1
            ? tapComboIndex + 1
            : 5 + ((tapComboStreakCount - 1) % 7);
      } else if (deltaMs <= 1500) {
        tapComboIndex = Math.max(0, tapComboIndex - 2);
        tapComboStreakCount = Math.max(1, tapComboStreakCount - 2);
      } else {
        tapComboIndex = 0;
        tapComboStreakCount = 1;
      }

      const baseHz = TAP_MARIMBA_SCALE_HZ[tapComboIndex] || 392.0;
      const microPitch = (Math.random() - 0.5) * 14;

      // Layer A: Organic wooden/thumb tactile thump
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 148,
        endFreq: 54,
        startTime: t0,
        attackSec: 0.0018,
        durationSec: 0.038,
        peakGain: 0.16,
      });

      // Layer B: Micro crisp coin-contact transient (sounds tactile & real!)
      scheduleNoiseBurst({
        ctx,
        startTime: t0,
        durationSec: 0.014,
        peakGain: 0.045,
        filterType: 'bandpass',
        filterFreqHz: 2400,
        filterQ: 2.2,
      });

      // Layer C: Warm marimba-gold resonance body
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: baseHz,
        endFreq: baseHz * 1.008,
        startTime: t0,
        attackSec: 0.002,
        durationSec: 0.082,
        peakGain: 0.095,
        detuneCents: microPitch,
      });

      // Layer D: Subtle musical 5th chime every 10th streak tap
      if (tapComboStreakCount > 0 && tapComboStreakCount % 10 === 0) {
        scheduleWarmBellNote({
          ctx,
          freq: baseHz * 1.498,
          startTime: t0 + 0.018,
          durationSec: 0.17,
          peakGain: 0.068,
          sendToReverb: true,
        });
      }
      return;
    }

    // =========================================================================
    // 2. LUXURY TACTILE UI CLICK (Crisp iOS-style wooden/glass switch, zero beep)
    // =========================================================================
    if (type === 'click') {
      scheduleNoiseBurst({
        ctx,
        startTime: t0,
        durationSec: 0.011,
        peakGain: 0.065,
        filterType: 'bandpass',
        filterFreqHz: 1950,
        filterQ: 2.0,
      });
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 310,
        endFreq: 145,
        startTime: t0,
        attackSec: 0.0015,
        durationSec: 0.022,
        peakGain: 0.06,
        lowpassHz: 900,
      });
      return;
    }

    // =========================================================================
    // 3. LUCKY BOX TICK & AUTHENTIC CHEST RATTLE ('box_tick' | 'box_shake')
    // =========================================================================
    if (type === 'box_tick') {
      boxTickStep = (boxTickStep + 1) % 8;
      const tickHz = 620 + boxTickStep * 48;
      scheduleNoiseBurst({
        ctx,
        startTime: t0,
        durationSec: 0.014,
        peakGain: 0.07,
        filterType: 'bandpass',
        filterFreqHz: 2600 + boxTickStep * 140,
        filterQ: 2.8,
      });
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: tickHz,
        endFreq: tickHz * 0.72,
        startTime: t0,
        attackSec: 0.0015,
        durationSec: 0.028,
        peakGain: 0.075,
      });
      return;
    }

    if (type === 'box_shake') {
      // Heavy wooden chest thump + two quick metallic coin rattles inside!
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 125,
        endFreq: 46,
        startTime: t0,
        attackSec: 0.004,
        durationSec: 0.11,
        peakGain: 0.2,
      });
      scheduleNoiseBurst({
        ctx,
        startTime: t0 + 0.012,
        durationSec: 0.065,
        peakGain: 0.085,
        filterType: 'bandpass',
        filterFreqHz: 1600,
        filterQ: 1.5,
        sendToReverb: true,
      });
      scheduleTone({
        ctx,
        type: 'triangle',
        startFreq: 780,
        endFreq: 960,
        startTime: t0 + 0.045,
        attackSec: 0.002,
        durationSec: 0.055,
        peakGain: 0.045,
        lowpassHz: 2400,
        sendToReverb: true,
      });
      return;
    }

    // =========================================================================
    // 4. REALISTIC GOLD COIN CASCADE ('coin_collect')
    // =========================================================================
    if (type === 'coin_collect') {
      const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51]; // Warm E5..E6 golden cascade
      notes.forEach((freq, i) => {
        const st = t0 + i * 0.048;
        // Authentic metallic coin clink transient
        scheduleNoiseBurst({
          ctx,
          startTime: st,
          durationSec: 0.018,
          peakGain: 0.052,
          filterType: 'bandpass',
          filterFreqHz: 3200 + i * 220,
          filterQ: 3.5,
          sendToReverb: true,
        });
        scheduleWarmBellNote({
          ctx,
          freq,
          startTime: st,
          durationSec: 0.22,
          peakGain: 0.088,
          sendToReverb: true,
        });
      });
      return;
    }

    // =========================================================================
    // 5. CARD UPGRADE POWER-CHORD ('upgrade') & CLEAN AFFIRMATION ('success')
    // =========================================================================
    if (type === 'upgrade') {
      // Crisp vault lock click + warm ascending Maj9 arpeggio with velvet reverb
      scheduleNoiseBurst({
        ctx,
        startTime: t0,
        durationSec: 0.018,
        peakGain: 0.075,
        filterType: 'bandpass',
        filterFreqHz: 1500,
        filterQ: 1.8,
      });
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 165,
        endFreq: 82,
        startTime: t0,
        attackSec: 0.002,
        durationSec: 0.055,
        peakGain: 0.14,
      });

      const chord = [440.0, 554.37, 659.25, 880.0, 1108.73]; // A4 C#5 E5 A5 C#6
      chord.forEach((freq, idx) => {
        scheduleWarmBellNote({
          ctx,
          freq,
          startTime: t0 + 0.02 + idx * 0.044,
          durationSec: idx === chord.length - 1 ? 0.36 : 0.22,
          peakGain: idx === chord.length - 1 ? 0.1 : 0.082,
          sendToReverb: true,
        });
      });
      return;
    }

    if (type === 'success') {
      // Warm Duolingo/Apple-grade 3-note uplifting chime (C5 -> E5 -> G5)
      const notes = [
        { freq: 523.25, delay: 0, dur: 0.16, gain: 0.092 },
        { freq: 659.25, delay: 0.058, dur: 0.18, gain: 0.098 },
        { freq: 783.99, delay: 0.118, dur: 0.32, gain: 0.11 },
      ];
      for (const n of notes) {
        scheduleWarmBellNote({
          ctx,
          freq: n.freq,
          startTime: t0 + n.delay,
          durationSec: n.dur,
          peakGain: n.gain,
          sendToReverb: true,
        });
      }
      return;
    }

    // =========================================================================
    // 6. ROYAL LEVEL-UP & JACKPOT FANFARE ('levelup' | 'jackpot')
    // =========================================================================
    if (type === 'levelup' || type === 'jackpot') {
      // Warm deep bass foundation swell
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 130.81, // C3
        endFreq: 196.0,    // G3
        startTime: t0,
        attackSec: 0.015,
        durationSec: 0.48,
        peakGain: 0.16,
        sendToReverb: true,
      });
      // Soft confetti air pop
      scheduleNoiseBurst({
        ctx,
        startTime: t0 + 0.02,
        durationSec: 0.08,
        peakGain: 0.06,
        filterType: 'bandpass',
        filterFreqHz: 2200,
        filterQ: 0.9,
        sendToReverb: true,
      });

      const fanfare =
        type === 'jackpot'
          ? [392.0, 523.25, 659.25, 783.99, 987.77, 1318.51] // G4 C5 E5 G5 B5 E6
          : [392.0, 523.25, 659.25, 783.99, 1046.5];         // G4 C5 E5 G5 C6

      fanfare.forEach((freq, idx) => {
        const isFinal = idx === fanfare.length - 1;
        scheduleWarmBellNote({
          ctx,
          freq,
          startTime: t0 + idx * 0.062,
          durationSec: isFinal ? 0.62 : 0.26,
          peakGain: isFinal ? 0.125 : 0.092,
          sendToReverb: true,
        });
      });
      return;
    }

    // =========================================================================
    // 7. GENTLE LOW WOOD DOUBLE-THUD ('error')
    // =========================================================================
    if (type === 'error') {
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 210,
        endFreq: 155,
        startTime: t0,
        attackSec: 0.004,
        durationSec: 0.08,
        peakGain: 0.115,
        lowpassHz: 480,
      });
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: 162,
        endFreq: 118,
        startTime: t0 + 0.085,
        attackSec: 0.004,
        durationSec: 0.115,
        peakGain: 0.11,
        lowpassHz: 420,
      });
      return;
    }

    // =========================================================================
    // 8. WARM VINTAGE TELEGRAPH MORSE TONES ('morse_dot' | 'morse_dash')
    // =========================================================================
    if (type === 'morse_dot' || type === 'morse_dash') {
      const dur = type === 'morse_dash' ? 0.185 : 0.072;
      const baseHz = type === 'morse_dash' ? 540 : 587.33; // Warm D5/C#5 telegraph tone
      scheduleNoiseBurst({
        ctx,
        startTime: t0,
        durationSec: 0.009,
        peakGain: 0.032,
        filterType: 'bandpass',
        filterFreqHz: 1800,
        filterQ: 2.0,
      });
      scheduleTone({
        ctx,
        type: 'sine',
        startFreq: baseHz,
        startTime: t0,
        attackSec: 0.007,
        durationSec: dur,
        peakGain: 0.115,
        sendToReverb: true,
      });
      scheduleTone({
        ctx,
        type: 'triangle',
        startFreq: baseHz * 2,
        startTime: t0,
        attackSec: 0.007,
        durationSec: dur * 0.75,
        peakGain: 0.02,
        lowpassHz: 1800,
      });
    }
  } catch {
    // Ignore audio context autoplay restrictions in headless or restricted WebViews
  }
}
