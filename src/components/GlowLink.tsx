'use client';

import type { AnchorHTMLAttributes } from 'react';
import { canTrackPointer } from '@/lib/pointer';

/**
 * An <a> whose border and fill glow where the cursor is (`.glow-card` in
 * globals.css reads --cx/--cy). Plain anchor semantics are untouched.
 */
export default function GlowLink({ className, onPointerMove, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...rest}
      className={`glow-card ${className ?? ''}`}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (e.pointerType !== 'mouse' || !canTrackPointer()) return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--cx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--cy', `${e.clientY - r.top}px`);
      }}
    />
  );
}
