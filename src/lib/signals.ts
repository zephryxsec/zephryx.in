import { hash } from '@/lib/waterfall';

/** How each signal moves on the waterfall. Every kind has its own shape and its own sound. */
export type SignalKind = 'carrier' | 'fsk' | 'chirp' | 'wide' | 'hop' | 'morse' | 'quiet';

const MORSE: Record<string, string> = {
  C: '-.-.', D: '-..', E: '.', H: '....', I: '..', L: '.-..', N: '-.', P: '.--.', Q: '--.-', R: '.-.', S: '...',
  T: '-', X: '-..-', Y: '-.--', Z: '--..',
};

/** Text as on/off keying: a dash is three dots long, and there is a gap after each letter and word. */
function key(text: string): number[] {
  const out: number[] = [];
  for (const c of text) {
    if (c === ' ') out.push(0, 0, 0, 0);
    else {
      for (const e of MORSE[c]) out.push(1, ...(e === '-' ? [1, 1] : []), 0);
      out.push(0, 0);
    }
  }
  return [...out, 0, 0, 0, 0, 0, 0];
}

export const CALL = key('CQ CQ DE ZEPHRYX');
export const LISTEN = key('LISTEN');
/** ASCII text as bits, eight to a letter. */
export const bitsOf = (text: string): number[] =>
  [...text].flatMap((c) => [...(c.charCodeAt(0) & 255).toString(2).padStart(8, '0')]).map(Number);
/** The name, sent as two tones. */
export const BITS = bitsOf('ZEPHRYX');

const bell = (d: number, s: number) => Math.exp((-d * d) / (2 * s * s));
export const pick = (seq: number[], n: number) => seq[Math.floor(n) % seq.length];

/** Strength of a signal at distance `d` from its centre, on row `t`. */
export const SHAPE: Record<SignalKind, (d: number, t: number, bits?: number[]) => number> = {
  carrier: (d, t) => 0.95 * bell(d, 1) + 0.45 * (bell(d - 9, 1) + bell(d + 9, 1)) * (0.7 + 0.3 * Math.sin(t * 0.35)),
  fsk: (d, t, bits = BITS) => 0.9 * bell(d - (pick(bits, t / 5) ? 9 : -9), 1.6),
  chirp: (d, t) => 0.85 * bell(d - (((t * 1.1) % 46) - 23), 1.7),
  wide: (d, t) => (Math.abs(d) < 24 && t % 74 < 52 ? 0.34 + 0.3 * Math.random() : 0),
  hop: (d, t) => 0.95 * bell(d - (hash(Math.floor(t / 6)) * 52 - 26), 2),
  morse: (d, t) => pick(CALL, t / 3) * 0.98 * bell(d, 1.3),
  quiet: (d, t) => pick(LISTEN, t / 4) * 0.3 * bell(d, 1.2),
};
