// Pure Web Audio API luxury sound synthesizer (zero external audio dependencies)

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

/** Soft, warm major-9th welcome tone for Customer entry */
export function playCustomerWelcomeTone(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Soft D-major 9th luxury chord arpeggio
  playTone(ctx, 293.66, 0.0, 1.35, 0.045, 'sine'); // D4
  playTone(ctx, 440.0, 0.08, 1.25, 0.032, 'sine'); // A4
  playTone(ctx, 554.37, 0.16, 1.2, 0.025, 'triangle'); // C#5
  playTone(ctx, 659.25, 0.24, 1.4, 0.02, 'sine'); // E5
}

/** Crisp champagne-gold ascending chime for verified Admin login */
export function playAdminLoginChime(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Refined metallic bell triad with shimmer harmonic
  playTone(ctx, 523.25, 0.0, 0.85, 0.055, 'triangle'); // C5
  playTone(ctx, 659.25, 0.09, 0.9, 0.045, 'sine'); // E5
  playTone(ctx, 783.99, 0.18, 1.1, 0.05, 'sine'); // G5
  playTone(ctx, 1046.5, 0.27, 1.45, 0.04, 'sine'); // C6
  playTone(ctx, 1567.98, 0.28, 1.2, 0.015, 'sine'); // G6 shimmer
}

/** Clean muted low thud when Admin credentials are invalid */
export function playErrorTone(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 175, 0.0, 0.22, 0.055, 'sawtooth');
  playTone(ctx, 140, 0.11, 0.25, 0.045, 'triangle');
}

/** Subtle crisp tap when adding an item to the bag */
export function playAddToBagTone(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 698.46, 0.0, 0.25, 0.028, 'sine');
  playTone(ctx, 1046.5, 0.055, 0.35, 0.02, 'sine');
}
