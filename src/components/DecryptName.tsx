'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/pointer';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01';

/**
 * The hero name. On hover its letters scramble and resolve left to right.
 * Server HTML and the accessible name are always the real text: the scrambled
 * string is aria-hidden and the final text sits in an sr-only span, so a screen
 * reader never hears noise. `data-text` follows the display because the
 * `.glitch` pseudo-elements draw from it.
 */
export default function DecryptName({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const raf = useRef(0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const run = () => {
    if (prefersReducedMotion()) return;
    cancelAnimationFrame(raf.current);
    let frame = 0;
    const step = () => {
      let out = '';
      let settled = 0;
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || frame > i * 3 + 6) {
          out += text[i];
          settled++;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setShown(out);
      frame++;
      if (settled < text.length) raf.current = requestAnimationFrame(step);
      else setShown(text);
    };
    step();
  };

  return (
    <span className="glitch text-glow block" data-text={shown} onPointerEnter={run}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
