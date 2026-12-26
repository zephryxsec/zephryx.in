'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { hash, isLight, noiseMap, onThemeChange } from '@/lib/waterfall';

/** How each signal moves on the waterfall. Every kind has its own shape and its own sound. */
export type SignalKind = 'carrier' | 'fsk' | 'chirp' | 'wide' | 'hop' | 'morse' | 'quiet';

export type Signal = {
  kind: SignalKind;
  /** Where it sits on the band, 0 to 1. */
  at: number;
  name: string;
  /** Its name in the strip, where there is less room. */
  short: string;
  /** What it says once you are tuned to it. */
  message: string;
  href: string;
  open: string;
  /** The section of this page the strip jumps to. */
  section: string;
};

const W = 720;
const H = 300;
const STRIP_H = 34;
const GLYPHS = '0123456789ABCDEF#%&/=+*<>?';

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

const CALL = key('CQ CQ DE ZEPHRYX');
const LISTEN = key('LISTEN');
/** Notes for the hopping signal, all from one scale so any order sounds fine. */
const HOPS = [262, 294, 330, 392, 440, 523];
/** The name in 8-bit ASCII, sent as two tones. */
const BITS = [...'ZEPHRYX'].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, '0')]).map(Number);

const bell = (d: number, s: number) => Math.exp((-d * d) / (2 * s * s));
const pick = (seq: number[], n: number) => seq[Math.floor(n) % seq.length];

/** Strength of a signal at distance `d` from its centre, on row `t`. */
const SHAPE: Record<SignalKind, (d: number, t: number) => number> = {
  carrier: (d, t) => 0.95 * bell(d, 1) + 0.45 * (bell(d - 9, 1) + bell(d + 9, 1)) * (0.7 + 0.3 * Math.sin(t * 0.35)),
  fsk: (d, t) => 0.9 * bell(d - (pick(BITS, t / 5) ? 9 : -9), 1.6),
  chirp: (d, t) => 0.85 * bell(d - (((t * 1.1) % 46) - 23), 1.7),
  wide: (d, t) => (Math.abs(d) < 24 && t % 74 < 52 ? 0.34 + 0.3 * Math.random() : 0),
  hop: (d, t) => 0.95 * bell(d - (hash(Math.floor(t / 6)) * 52 - 26), 2),
  morse: (d, t) => pick(CALL, t / 3) * 0.98 * bell(d, 1.3),
  quiet: (d, t) => pick(LISTEN, t / 4) * 0.3 * bell(d, 1.2),
};

/** The name, painted into the waterfall every so often. */
const BANNER = [
  '####### ####### ######  ##   ## ######  ##   ## ##   ##',
  '     ## ##      ##   ## ##   ## ##   ##  ## ##   ## ## ',
  '    ##  #####   ######  ####### ######    ###     ###  ',
  '   ##   ##      ##      ##   ## ##  ##     #      ###  ',
  '  ##    ##      ##      ##   ## ##   ##    #     ## ## ',
  '####### ####### ##      ##   ## ##   ##    #    ##   ##',
];
const PX = 11;
const ROWS = 12;
const EVERY = 330;
const LEFT = Math.floor((W - BANNER[0].length * PX) / 2);

/** The hero and the strip under it: one waterfall, a tuner, and a way to every signal on it. */
export default function SignalBand({
  signals,
  start,
  children,
}: {
  signals: readonly Signal[];
  start: number;
  children: React.ReactNode;
}) {
  const first = signals.reduce((a, b) => (Math.abs(b.at - start) < Math.abs(a.at - start) ? b : a));
  const hero = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLCanvasElement>(null);
  const thin = useRef<HTMLCanvasElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const tuner = useRef<{ tune: (v: number) => void; sound: () => void; pause: () => void } | null>(null);

  const [locked, setLocked] = useState<Signal | null>(first);
  const [found, setFound] = useState(1);
  const [sound, setSound] = useState(false);
  const [paused, setPaused] = useState(false);
  const [section, setSection] = useState('');

  useEffect(() => {
    const cx = main.current?.getContext('2d');
    const sx = thin.current?.getContext('2d');
    if (!cx || !sx) return;
    const stop = new AbortController();
    const on = { signal: stop.signal };

    /* ---- the waterfall: `level` is what was received, `pixels` is that in colour ---- */
    const level = new Uint8Array(W * H);
    const pixels = new Uint32Array(W * H);
    const image = new ImageData(new Uint8ClampedArray(pixels.buffer), W, H);
    const line = new Float32Array(W);
    let map = noiseMap(isLight());
    let t = 0;

    const row = () => {
      t++;
      for (let x = 0; x < W; x++) line[x] = 0.1 + Math.random() ** 2 * 0.27;
      for (const s of signals) {
        const c = s.at * W;
        for (let x = Math.max(0, Math.floor(c - 32)); x < Math.min(W, c + 32); x++) {
          const a = SHAPE[s.kind](x - c, t);
          if (a > 0.02) line[x] = Math.max(line[x], a * (0.82 + Math.random() * 0.2) + line[x] * 0.12);
        }
      }
      const p = (t + H - 24 - 6 * ROWS) % EVERY;
      if (p < 6 * ROWS && p % ROWS > 0) {
        const cells = BANNER[5 - Math.floor(p / ROWS)];
        for (let i = 0; i < cells.length * PX; i++) {
          if (cells[Math.floor(i / PX)] === '#') line[LEFT + i] = Math.max(line[LEFT + i], 0.62 + Math.random() * 0.38);
        }
      }
      level.copyWithin(W, 0, W * (H - 1));
      pixels.copyWithin(W, 0, W * (H - 1));
      for (let x = 0; x < W; x++) {
        level[x] = Math.min(255, line[x] * 255);
        pixels[x] = map[level[x]];
      }
    };
    let heroVisible = true;
    const paint = () => {
      if (heroVisible) cx.putImageData(image, 0, 0);
      sx.putImageData(image, 0, 0);
    };
    for (let i = 0; i < H; i++) row();
    paint();
    const offTheme = onThemeChange((light) => {
      map = noiseMap(light);
      for (let i = 0; i < level.length; i++) pixels[i] = map[level[i]];
      cx.putImageData(image, 0, 0);
      sx.putImageData(image, 0, 0);
    });

    /* ---- tuning ---- */
    let near = first;
    /** 1 when tuned to a signal, falling to 0 between them. */
    let clarity = 1;
    const seen = new Set<Signal>();

    const decode = () => {
      if (!title.current || !text.current) return;
      const lock = clarity > 0.95;
      title.current.textContent = lock ? near.name : clarity > 0 ? 'Something is here' : 'Noise';
      text.current.textContent = [...near.message]
        .map((c) =>
          lock || (c === ' ' && clarity > 0.2) || Math.random() < clarity ** 1.6
            ? c
            : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        )
        .join('');
    };
    const tune = (v: number) => {
      const f = Math.max(0, Math.min(1, v));
      if (band.current) band.current.style.left = `${f * 100}%`;
      if (range.current) range.current.value = String(Math.round(f * 1000));
      near = signals.reduce((a, b) => (Math.abs(b.at - f) < Math.abs(a.at - f) ? b : a));
      clarity = Math.max(0, 1 - Math.max(0, Math.abs(near.at - f) - 0.008) / 0.05);
      const lock = clarity > 0.95;
      if (lock) seen.add(near);
      setFound(seen.size);
      setLocked(lock ? near : null);
      decode();
      mix();
    };

    let running = false;
    /* ---- sound: made here with Web Audio, and only after someone asks for it ---- */
    let audio: { ctx: AudioContext; hiss: GainNode; tone: OscillatorNode; level: GainNode } | null = null;
    const mix = () => {
      if (!audio || audio.ctx.state !== 'running') return;
      const now = audio.ctx.currentTime;
      // While the picture is paused the sound keeps its own time, so Morse stays Morse.
      const beat = running ? t : Math.floor(now * 30);
      const sweep = (beat * 1.1) % 46;
      /** 1 while the signal is sounding. It dips at each change of note, so nothing clicks. */
      const on: Record<SignalKind, number> = {
        carrier: 1,
        fsk: beat % 5 ? 1 : 0,
        chirp: sweep < 1.1 ? 0 : 1,
        wide: beat % 74 < 52 ? 1 : 0,
        hop: beat % 6 ? 1 : 0,
        morse: pick(CALL, beat / 3),
        quiet: pick(LISTEN, beat / 4) * 0.45,
      };
      const pitch: Record<SignalKind, number> = {
        carrier: 220,
        fsk: pick(BITS, beat / 5) ? 440 : 330,
        chirp: 220 + sweep * 6.5,
        wide: 262,
        hop: HOPS[Math.floor(hash(Math.floor(beat / 6)) * HOPS.length)],
        morse: 392,
        quiet: 392,
      };
      audio.hiss.gain.setTargetAtTime(0.154 - 0.106 * clarity, now, 0.05);
      audio.level.gain.setTargetAtTime(on[near.kind] * clarity * 0.12, now, 0.009);
      audio.tone.frequency.setTargetAtTime(pitch[near.kind], now + 0.02, 0.004);
    };
    const startAudio = () => {
      const ctx = new AudioContext();
      const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      // Each sample leans on the one before it, which takes the sharp top off the hiss.
      for (let i = 0, y = 0; i < data.length; i++) {
        y = 0.985 * y + 0.015 * (Math.random() * 2 - 1);
        data[i] = y * 7;
      }
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const hiss = ctx.createGain();
      const tone = ctx.createOscillator();
      const volume = ctx.createGain();
      hiss.gain.value = 0;
      volume.gain.value = 0;
      source.connect(filter).connect(hiss).connect(ctx.destination);
      tone.connect(volume).connect(ctx.destination);
      source.start();
      tone.start();
      return { ctx, hiss, tone, level: volume };
    };
    let wantsSound = false;
    const applySound = async () => {
      if (wantsSound && !audio) audio = startAudio();
      if (!audio) return;
      const play = wantsSound && !document.hidden;
      await (play ? audio.ctx.resume() : audio.ctx.suspend()).catch(() => undefined);
      mix();
    };
    document.addEventListener('visibilitychange', () => void applySound(), on);

    /* ---- the loop: about 30 rows a second ---- */
    running = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = 0;
    let frames = 0;
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return;
      last = now;
      row();
      paint();
      if (++frames % 3 === 0 && clarity <= 0.95) decode();
      mix();
    };
    if (running) raf = requestAnimationFrame(loop);
    const metronome = window.setInterval(() => { if (!running) mix(); }, 33);
    setPaused(!running);

    tuner.current = {
      tune,
      sound: () => {
        wantsSound = !wantsSound;
        setSound(wantsSound);
        void applySound();
      },
      pause: () => {
        running = !running;
        setPaused(!running);
        if (running) raf = requestAnimationFrame(loop);
        else cancelAnimationFrame(raf);
      },
    };
    tune(start);

    /* ---- dragging anywhere on the hero tunes too ---- */
    const box = hero.current;
    let dragging = false;
    const follow = (e: PointerEvent) => {
      if (!box) return;
      const r = box.getBoundingClientRect();
      tune((e.clientX - r.left) / r.width);
    };
    box?.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (e.target as Element).closest('a, button, input')) return;
      dragging = true;
      follow(e);
    }, on);
    box?.addEventListener('pointermove', (e) => { if (dragging) follow(e); }, on);
    for (const end of ['pointerup', 'pointercancel']) window.addEventListener(end, () => { dragging = false; }, on);

    const shown = new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; });
    if (box) shown.observe(box);
    const spy = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setSection(e.target.id); }),
      // A line just under the strip, where a section lands when you jump to it.
      { rootMargin: '-25% 0px -74% 0px' },
    );
    document.querySelectorAll('.sg [data-spy]').forEach((el) => spy.observe(el));

    return () => {
      stop.abort();
      offTheme();
      cancelAnimationFrame(raf);
      clearInterval(metronome);
      shown.disconnect();
      spy.disconnect();
      void audio?.ctx.close();
      tuner.current = null;
    };
  }, [signals, start, first]);

  const external = locked?.href.startsWith('https://');
  return (
    <>
      <div className="sg-hero" id="top" ref={hero}>
        <canvas ref={main} width={W} height={H} aria-hidden="true" />
        <div className="sg-band sg-js" ref={band} style={{ left: `${start * 100}%` }} aria-hidden="true" />
        <div className="sg-low">
          <div className="sg-two">
            <div>{children}</div>
            <div className="sg-js">
              {/* The scramble is for eyes only. Screen readers get the message once it is clear. */}
              <p className={`sg-dec${locked ? ' is-on' : ''}`} aria-hidden="true">
                <b ref={title}>{first.name}</b>
                <span ref={text}>{first.message}</span>
              </p>
              <p className="sr-only" role="status">
                {locked ? `${locked.name}. ${locked.message}` : ''}
              </p>
              <div className="sg-actions">
                {locked && external ? (
                  <a className="sg-btn" href={locked.href} target="_blank" rel="noopener noreferrer external">
                    {locked.open}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : locked ? (
                  <Link className="sg-btn" href={locked.href}>
                    {locked.open}
                  </Link>
                ) : null}
                <button type="button" className="sg-btn sg-btn--line" onClick={() => tuner.current?.sound()}>
                  {sound ? 'Turn sound off' : 'Turn sound on'}
                </button>
              </div>
            </div>
          </div>
          <div className="sg-dial sg-js">
            <input
              ref={range}
              type="range"
              min="0"
              max="1000"
              defaultValue={start * 1000}
              aria-label="Tune across the band"
              aria-valuetext={locked ? locked.name : 'Noise'}
              onInput={(e) => tuner.current?.tune(Number(e.currentTarget.value) / 1000)}
            />
            <span>{found === signals.length ? `All ${found} found` : `${found} of ${signals.length} found`}</span>
            <button type="button" onClick={() => tuner.current?.pause()}>
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
      </div>

      <nav className="sg-strip" aria-label="Signals on this page">
        <canvas ref={thin} width={W} height={STRIP_H} aria-hidden="true" />
        {signals.map((s) => (
          <Link
            key={s.section}
            href={`#${s.section}`}
            style={{ left: `${s.at * 100}%` }}
            aria-current={section === s.section ? 'true' : undefined}
          >
            <span>{s.short}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
