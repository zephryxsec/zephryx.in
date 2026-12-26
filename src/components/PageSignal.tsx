'use client';

import { useEffect, useRef, useState } from 'react';
import { SHAPE, type SignalKind, bitsOf } from '@/lib/signals';
import { isLight, noiseMap, onThemeChange } from '@/lib/waterfall';

const W = 180;
const H = 180;
/** Where the signal sits: right of the middle, clear of the title. */
const AT = 0.62;
const MOVES_FOR = 4500;

/**
 * One signal from the home page's band, large, at the top of an inner page.
 * `agent` sends the visitor's own user-agent string as two tones; `noise` has
 * no signal at all. It scrolls for a few seconds, then holds still.
 */
export default function PageSignal({ kind, caption }: { kind: SignalKind | 'agent' | 'noise'; caption?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cx = canvas.current?.getContext('2d');
    if (!cx) return;
    const level = new Uint8Array(W * H);
    const pixels = new Uint32Array(W * H);
    const image = new ImageData(new Uint8ClampedArray(pixels.buffer), W, H);
    const shape = kind === 'noise' ? null : SHAPE[kind === 'agent' ? 'fsk' : kind];
    const bits = kind === 'agent' ? bitsOf(navigator.userAgent) : undefined;
    let map = noiseMap(isLight());
    let t = 0;
    const row = () => {
      t++;
      level.copyWithin(W, 0, W * (H - 1));
      for (let x = 0; x < W; x++) {
        const noise = 0.1 + Math.random() ** 2 * 0.27;
        const a = shape ? shape(x - AT * W, t, bits) : 0;
        level[x] = 255 * Math.min(1, a > 0.02 ? Math.max(noise, a * (0.82 + Math.random() * 0.2) + noise * 0.12) : noise);
      }
    };
    const paint = () => {
      for (let i = 0; i < level.length; i++) pixels[i] = map[level[i]];
      cx.putImageData(image, 0, 0);
    };
    for (let i = 0; i < H; i++) row();
    paint();
    setReady(true);
    const offTheme = onThemeChange((light) => {
      map = noiseMap(light);
      paint();
    });

    let timer = 0;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const from = performance.now();
      timer = window.setInterval(() => {
        row();
        paint();
        if (performance.now() - from > MOVES_FOR) clearInterval(timer);
      }, 60);
    }
    return () => {
      clearInterval(timer);
      offTheme();
    };
  }, [kind]);

  return (
    <div className="pg-sig">
      <canvas ref={canvas} width={W} height={H} aria-hidden="true" />
      {ready && caption ? <p>{caption}</p> : null}
    </div>
  );
}
