type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;

/**
 * Lazily creates or resumes a shared Web Audio `AudioContext`, returning `null`
 * if audio APIs are unavailable or blocked.
 */
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    const win = window as Window & { webkitAudioContext?: AudioContextCtor };
    const Ctor = window.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return null;

    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new Ctor();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Schedules a single oscillator tone with an attack/decay gain envelope and
 * automatic node disconnection on completion.
 */
function scheduleTone(
  ctx: AudioContext,
  options: {
    type: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    volume?: number;
  },
): void {
  try {
    const { type, startFreq, endFreq, startTime, duration, volume = 0.08 } = options;
    if (duration <= 0 || startFreq <= 0) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== undefined && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors on closed contexts
      }
    };

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  } catch {
    // Never let audio synthesis errors interrupt extension UI actions
  }
}

/**
 * Happy 8-bit coin / power-up chime when feeding Tabby or purging stale tabs.
 */
export function playFeedChime(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'square',
    startFreq: 987.77,
    startTime: now,
    duration: 0.075,
    volume: 0.06,
  });
  scheduleTone(ctx, {
    type: 'square',
    startFreq: 1318.51,
    startTime: now + 0.075,
    duration: 0.19,
    volume: 0.065,
  });
  scheduleTone(ctx, {
    type: 'triangle',
    startFreq: 659.25,
    startTime: now + 0.075,
    duration: 0.19,
    volume: 0.05,
  });
}

/**
 * Ascending 4-note retro arpeggio when Tabby evolves to a new stage.
 */
export function playEvolutionFanfare(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

  notes.forEach((freq, idx) => {
    const isFinal = idx === notes.length - 1;
    const startTime = now + idx * 0.085;
    const duration = isFinal ? 0.28 : 0.08;

    scheduleTone(ctx, {
      type: 'square',
      startFreq: freq,
      startTime,
      duration,
      volume: isFinal ? 0.075 : 0.06,
    });
    scheduleTone(ctx, {
      type: 'triangle',
      startFreq: freq / 2,
      startTime,
      duration,
      volume: 0.045,
    });
  });
}

/**
 * Quick retro laser zap when closing duplicate tabs.
 */
export function playLaserZap(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'square',
    startFreq: 960,
    endFreq: 150,
    startTime: now,
    duration: 0.14,
    volume: 0.07,
  });
  scheduleTone(ctx, {
    type: 'triangle',
    startFreq: 480,
    endFreq: 95,
    startTime: now + 0.015,
    duration: 0.12,
    volume: 0.05,
  });
}
