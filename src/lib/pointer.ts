/**
 * Pointer-reactive effects are enhancement only, and two checks gate them.
 *
 * - Callers already require `event.pointerType === 'mouse'`, which is the
 *   reliable "a real cursor exists" test. The `(hover: hover) and
 *   (pointer: fine)` media query this file used to add on top is dropped: it
 *   reports the *primary* input, so touch-capable laptops and some Windows
 *   setups failed it and got no effects at all.
 * - `prefers-reduced-motion` is split by what the effect does. Light that
 *   follows the cursor (spotlight, card glow) is not motion, so it stays.
 *   Anything that moves or rewrites the page (tilt, decrypt) honours it.
 *
 * Evaluated at call time so a system setting change applies without a reload.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
