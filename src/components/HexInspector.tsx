'use client';

import { useEffect, useRef, useState } from 'react';
import { bytesOf, hex, printable } from '@/lib/hexdump';

const PER_ROW = 8;
const DESKTOP = 1080;

type View = { offset: number; bytes: number[]; from: number; to: number; first: number; rows: number };

/** Where in the text the pointer is. Firefox and Chrome have the first call, Safari the second. */
function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

/**
 * Where the character under the pointer starts, or -1. A caret sits between
 * two characters and snaps to the nearer edge, so over the right half of a
 * letter it already points at the next one. Checks both sides.
 */
function characterAt(text: Text, caret: number, x: number, y: number): number {
  const range = document.createRange();
  let start = 0;
  for (const char of text.data) {
    const end = start + char.length;
    if (end >= caret) {
      range.setStart(text, start);
      range.setEnd(text, end);
      for (const r of range.getClientRects()) {
        if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) return start;
      }
    }
    if (start > caret) break;
    start = end;
  }
  return -1;
}

/**
 * Shows the line under the pointer as UTF-8 bytes. Without a pointer it follows
 * the scroll. The lines are server-rendered inside `#hx-lines`: `data-offset`
 * holds a line's offset and `data-text` marks the text it was counted from.
 */
export default function HexInspector() {
  const [view, setView] = useState<View | null>(null);
  const [up, setUp] = useState(false);
  const current = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.getElementById('hx-lines');
    if (!root) return;
    const lines = [...root.querySelectorAll<HTMLElement>('[data-offset]')];
    const abort = new AbortController();
    const on = { signal: abort.signal, passive: true };

    const show = (line: HTMLElement, from = -1, length = 0) => {
      if (current.current !== line) {
        current.current?.classList.remove('is-on');
        line.classList.add('is-on');
        current.current = line;
      }
      const bytes = bytesOf(line.querySelector('[data-text]')?.textContent ?? '');
      const rows =
        window.innerWidth < DESKTOP ? 3 : Math.max(4, Math.min(26, Math.floor((window.innerHeight - 220) / 24)));
      const last = Math.ceil(bytes.length / PER_ROW) - rows;
      const first = Math.max(0, Math.min(Math.floor(from / PER_ROW) - Math.floor(rows / 2), last));
      setView({ offset: Number(line.dataset.offset), bytes, from, to: from + length, first, rows });
    };

    root.addEventListener(
      'pointermove',
      (e) => {
        const line = (e.target as Element).closest<HTMLElement>('[data-offset]');
        if (!line) return;
        const caret = caretAt(e.clientX, e.clientY);
        const text = line.querySelector('[data-text]')?.firstChild;
        if (!caret || !(text instanceof Text) || caret.node !== text) return show(line);
        const start = characterAt(text, caret.offset, e.clientX, e.clientY);
        if (start < 0) return show(line);
        const char = String.fromCodePoint(text.data.codePointAt(start) ?? 0);
        show(line, bytesOf(text.data.slice(0, start)).length, bytesOf(char).length);
      },
      on,
    );
    root.addEventListener(
      'focusin',
      (e) => {
        const line = (e.target as Element).closest<HTMLElement>('[data-offset]');
        if (line) show(line);
      },
      on,
    );

    const follow = () => {
      const middle = window.innerHeight * 0.42;
      let best: HTMLElement | null = null;
      let distance = Infinity;
      for (const line of lines) {
        const r = line.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - middle);
        if (d < distance) {
          distance = d;
          best = line;
        }
      }
      if (best) show(best);
      const box = root.getBoundingClientRect();
      setUp(box.top < window.innerHeight * 0.6 && box.bottom > window.innerHeight * 0.8);
    };
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    window.addEventListener('scroll', schedule, on);
    window.addEventListener('resize', schedule, on);
    follow();

    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      current.current?.classList.remove('is-on');
      current.current = null;
    };
  }, []);

  const rows = view
    ? Array.from({ length: view.rows }, (_, i) => (view.first + i) * PER_ROW).filter((at) => at < view.bytes.length)
    : [];

  return (
    <aside className={`hx-ins hx-js ${up ? 'is-up' : ''}`} aria-hidden="true">
      <div>
        <h2>Under your cursor</h2>
        <p>Point at any text to see it as UTF-8, one byte at a time.</p>
        <div className="hx-dump">
          {view
            ? rows.map((at) => {
                const slice = view.bytes.slice(at, at + PER_ROW);
                const hit = (i: number) => (at + i >= view.from && at + i < view.to ? 'is-hit' : '');
                return (
                  <div key={at}>
                    <s>{hex(view.offset + at, 6)}</s>
                    <u>
                      {slice.map((b, i) => (
                        <span key={i}>
                          <span className={hit(i)}>{hex(b)}</span>{' '}
                        </span>
                      ))}
                    </u>
                    <em>
                      {slice.map((b, i) => (
                        <span key={i} className={hit(i)}>
                          {printable(b)}
                        </span>
                      ))}
                    </em>
                  </div>
                );
              })
            : null}
        </div>
      </div>
    </aside>
  );
}
