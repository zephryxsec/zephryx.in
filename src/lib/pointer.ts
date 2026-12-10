/**
 * Pointer-reactive effects (hero spotlight, portrait tilt, card glow, name
 * decrypt) are enhancement only. They run for a real mouse and nobody else:
 * touch has no hover position to follow, and `prefers-reduced-motion` means
 * the reader asked for the page to hold still. Evaluated at call time so a
 * system setting change is honoured without a reload.
 */
export function canTrackPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
