'use client';

import { useEffect, useRef, useState } from 'react';
import { isLight, noiseMap, onThemeChange, toneMap } from '@/lib/waterfall';

const SRC = '/whoami/operator-720.webp';

/**
 * The portrait, received line by line. The plain background is found by filling
 * in from the edges, and becomes noise. Without JavaScript, or if the picture
 * cannot be read, the plain image is shown.
 *
 * `clean` is the same picture with the noise taken out and nothing behind it.
 */
export default function SignalPortrait({ alt, clean = false }: { alt: string; clean?: boolean }) {
  const N = clean ? 600 : 230;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let off = () => {};
    let gone = false;
    const photo = new Image();
    photo.onerror = () => setFailed(true);
    photo.onload = () => {
      const cx = canvas.current?.getContext('2d', { willReadFrequently: true });
      if (gone || !cx) return;
      cx.drawImage(photo, 0, 0, N, N);
      const image = cx.getImageData(0, 0, N, N);
      const px = image.data;
      const empty = new Uint8Array(N * N);
      const todo: number[] = [];
      for (let k = 0; k < N; k++) todo.push(k, k * N, k * N + N - 1);
      for (const k of todo) empty[k] = 1;
      while (todo.length) {
        const p = todo.pop() as number;
        const x = p % N;
        for (const q of [p - N, p + N, x ? p - 1 : -1, x < N - 1 ? p + 1 : -1]) {
          if (q < 0 || q >= N * N || empty[q]) continue;
          const diff = [0, 1, 2].reduce((d, c) => d + Math.abs(px[p * 4 + c] - px[q * 4 + c]), 0);
          if (diff < 20) {
            empty[q] = 1;
            todo.push(q);
          }
        }
      }
      const level = new Uint8Array(N * N);
      for (let y = 0; y < N; y++) {
        const line = clean ? 1 : 0.82 + Math.random() * 0.28;
        for (let i = y * N; i < (y + 1) * N; i++) {
          const grey = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
          const v = empty[i] ? 0.08 + Math.random() ** 2 * 0.3 : 0.3 + grey * 0.78;
          level[i] = Math.min(255, Math.max(0, v * line + (clean ? 0 : (Math.random() - 0.5) * 0.1)) * 255);
        }
      }
      const out = new Uint32Array(px.buffer);
      const draw = (light: boolean) => {
        const noise = noiseMap(light);
        const tone = toneMap(light);
        for (let i = 0; i < level.length; i++) out[i] = !empty[i] ? tone[level[i]] : clean ? 0 : noise[level[i]];
        cx.putImageData(image, 0, 0);
      };
      draw(isLight());
      off = onThemeChange(draw);
    };
    photo.src = SRC;
    return () => {
      gone = true;
      off();
    };
  }, [N, clean]);

  // eslint-disable-next-line @next/next/no-img-element
  const plain = <img src={SRC} alt={alt} width={720} height={720} />;
  return (
    <div className={clean ? 'pg-pic' : 'sg-pic'}>
      {failed ? (
        plain
      ) : (
        <>
          <canvas ref={canvas} className={clean ? undefined : 'sg-js'} width={N} height={N} role="img" aria-label={alt} />
          <noscript>{plain}</noscript>
        </>
      )}
    </div>
  );
}
