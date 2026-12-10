'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/pointer';

/**
 * Tilts its child toward the cursor and exposes the pointer as CSS variables
 * (--tx/--ty in -1..1, --gx/--gy as % across the card) so descendants can
 * parallax or catch a glare without any more JS. Listens on the window because
 * the card should lean toward a cursor that is nowhere near it. Does nothing
 * for touch or reduced-motion readers; the card is simply static.
 */
export default function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.width === 0) return; // hidden below the lg breakpoint
        el.style.setProperty('--tx', String(clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2))));
        el.style.setProperty('--ty', String(clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2))));
        el.style.setProperty('--gx', `${clamp((e.clientX - r.left) / r.width) * 50 + 50}%`);
        el.style.setProperty('--gy', `${clamp((e.clientY - r.top) / r.height) * 50 + 50}%`);
        el.dataset.live = 'true';
      });
    };
    const reset = () => {
      cancelAnimationFrame(raf);
      el.style.removeProperty('--tx');
      el.style.removeProperty('--ty');
      delete el.dataset.live;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', reset);
    };
  }, []);

  return (
    <div ref={ref} className={`tilt ${className ?? ''}`}>
      {children}
    </div>
  );
}
