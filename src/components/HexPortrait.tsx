'use client';

import { useEffect, useRef, useState } from 'react';
import { hex } from '@/lib/hexdump';
import { PORTRAIT_CELLS, PORTRAIT_COLS, PORTRAIT_ROWS } from '@/lib/portraitCells';

const SRC = '/whoami/operator-720.webp';
/** The part of the picture that scripts/portrait-cells.py mapped, scaled from 1000px to 720px. */
const CROP = [170, 85, 670, 750].map((n) => n * 0.72) as [number, number, number, number];
/** A monospace cell is 0.6 as wide as it is tall. */
const RATIO = (PORTRAIT_COLS * 0.6) / PORTRAIT_ROWS;
const GREYS = ['#1c2230', '#1c2230', '#768396', '#98a1af', '#e8ebef'];
const IDLE = 'Drawn with the image file’s own first bytes';

function mix(a: string, b: string, t: number): string {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const to = rgb(b);
  return `rgb(${rgb(a).map((v, i) => Math.round(v + (to[i] - v) * t)).join()})`;
}

function ink(cell: string): string {
  if (cell === '.') return '#1c1018';
  if (cell >= 'a') return mix('#4a0a17', '#ff2d4b', 0.25 + ((cell.charCodeAt(0) - 97) / 7) * 0.75);
  if (cell < '2') return '#2a3242';
  const v = (Number(cell) / 9) * 3.98 + 0.01;
  return mix(GREYS[Math.floor(v)], GREYS[Math.floor(v) + 1], v % 1);
}

/**
 * The portrait, drawn with hex digits. The digits are the bytes of the image
 * file this browser just fetched, in file order, so the caption is true by
 * construction. Pointing at it opens a lens on the picture itself. If the fetch
 * fails, the plain image is shown.
 */
export default function HexPortrait({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [caption, setCaption] = useState(IDLE);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const cv = canvas.current;
    const cx = cv?.getContext('2d');
    if (!cv || !cx) return;
    const abort = new AbortController();
    const photo = new Image();
    let digits = '';
    let size = 0;
    let base: HTMLCanvasElement | null = null;
    let W = 0;
    let H = 0;
    let dpr = 1;

    /** Where the drawing sits: it covers the box, and keeps the head in view. */
    const frame = () => {
      const w = Math.max(W, H * RATIO);
      const h = w / RATIO;
      return { w, h, x: (W - w) / 2, y: (H - h) * 0.06 };
    };

    const paint = (at?: { x: number; y: number }) => {
      if (!base) return;
      const f = frame();
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      cx.drawImage(base, f.x, f.y, f.w, f.h);
      if (!at) return;
      const r = Math.min(W, H) * 0.15;
      if (photo.complete && photo.naturalWidth) {
        cx.save();
        cx.beginPath();
        cx.arc(at.x, at.y, r, 0, 7);
        cx.clip();
        cx.drawImage(photo, ...CROP, f.x, f.y, f.w, f.h);
        cx.restore();
      }
      cx.strokeStyle = '#ff2d4b';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.arc(at.x, at.y, r, 0, 7);
      cx.stroke();
      const col = Math.floor(((at.x - f.x) / f.w) * PORTRAIT_COLS);
      const row = Math.floor(((at.y - f.y) / f.h) * PORTRAIT_ROWS);
      const i = (row * PORTRAIT_COLS + col) >> 1;
      const byte = digits.slice(i * 2, i * 2 + 2);
      if (byte) setCaption(`${SRC.split('/').pop()}, offset 0x${hex(i, 4)} = ${byte} (file: ${size.toLocaleString('en')} bytes)`);
    };

    const draw = () => {
      W = cv.clientWidth;
      H = cv.clientHeight;
      if (!W || !H || !digits) return;
      dpr = Math.min(3, window.devicePixelRatio || 1);
      const f = frame();
      const q = Math.max(dpr, 1.5);
      base = document.createElement('canvas');
      base.width = f.w * q;
      base.height = f.h * q;
      const b = base.getContext('2d');
      if (!b) return;
      b.scale(q, q);
      const cw = f.w / PORTRAIT_COLS;
      const ch = f.h / PORTRAIT_ROWS;
      b.font = `700 ${ch * 1.02}px ${getComputedStyle(cv).fontFamily}`;
      b.textBaseline = 'middle';
      for (let i = 0; i < PORTRAIT_CELLS.length; i++) {
        const cell = PORTRAIT_CELLS[i];
        const x = (i % PORTRAIT_COLS) * cw;
        const y = Math.floor(i / PORTRAIT_COLS);
        b.fillStyle = ink(cell);
        if (cell !== '.') {
          b.globalAlpha = cell >= 'a' ? 0.42 : 0.3 + Number(cell) * 0.022;
          b.fillRect(x, y * ch, cw + 0.4, ch + 0.4);
          b.globalAlpha = 1;
        }
        b.fillText(digits[i], x, (y + 0.55) * ch);
      }
      cv.width = W * dpr;
      cv.height = H * dpr;
      paint();
    };

    const load = async () => {
      const res = await fetch(SRC, { signal: abort.signal });
      if (!res.ok) throw new Error(`portrait http ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      const need = Math.ceil(PORTRAIT_CELLS.length / 2);
      if (bytes.length < need) throw new Error('portrait file is too short');
      photo.src = SRC;
      await document.fonts.load(`700 10px ${getComputedStyle(cv).fontFamily}`).catch(() => undefined);
      if (abort.signal.aborted) return;
      size = bytes.length;
      digits = Array.from(bytes.subarray(0, need), (b) => hex(b)).join('');
      draw();
    };
    load().catch(() => {
      if (!abort.signal.aborted) setFailed(true);
    });

    const on = { signal: abort.signal };
    const point = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      paint({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    cv.addEventListener('pointerdown', point, on);
    cv.addEventListener('pointermove', point, on);
    cv.addEventListener(
      'pointerleave',
      () => {
        paint();
        setCaption(IDLE);
      },
      on,
    );
    const resize = new ResizeObserver(() => {
      if (cv.clientWidth !== W || cv.clientHeight !== H) draw();
    });
    resize.observe(cv);
    return () => {
      abort.abort();
      resize.disconnect();
    };
  }, []);

  // eslint-disable-next-line @next/next/no-img-element
  const plain = <img src={SRC} alt={alt} width={720} height={720} />;

  return (
    <div className="hx-pic" style={{ aspectRatio: RATIO }}>
      {failed ? (
        plain
      ) : (
        <>
          <canvas ref={canvas} className="hx-js" role="img" aria-label={alt} />
          <p className="hx-js" aria-hidden="true">
            {caption}
          </p>
          <noscript>{plain}</noscript>
        </>
      )}
    </div>
  );
}
