'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { canTrackPointer } from '@/lib/pointer';

/**
 * Hero <section> with a cursor spotlight: a red glow under the pointer, and the
 * grid brightening in a circle around it. The pointer position is written to
 * two CSS custom properties; everything else is CSS (`.hero-fx` in globals.css).
 * The layers stay at opacity 0 until the first real mouse move, so touch and
 * reduced-motion readers never see them, and server HTML has nothing to hide.
 */
export default function HeroStage({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);

  const onMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !canTrackPointer()) return;
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${clientX - r.left}px`);
      el.style.setProperty('--my', `${clientY - r.top}px`);
      el.dataset.active = 'true';
    });
  }, []);

  const onLeave = useCallback(() => {
    if (ref.current) delete ref.current.dataset.active;
  }, []);

  return (
    <section ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`hero-fx ${className ?? ''}`}>
      <div className="hero-fx__glow" aria-hidden />
      <div className="hero-fx__grid grid-bg" aria-hidden />
      {children}
    </section>
  );
}
