/** Shared by everything on the home page that is drawn as a radio waterfall. */

type Stop = [at: number, rgb: [number, number, number]];

/** A 256-step colour ramp, packed the way ImageData stores pixels. */
function ramp(stops: Stop[]): Uint32Array {
  const out = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let k = 0;
    while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
    const [p, a] = stops[k];
    const [n, b] = stops[k + 1];
    const c = a.map((x, j) => x + (b[j] - x) * Math.min(1, (v - p) / (n - p)));
    out[i] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
  }
  return out;
}

/** Noise stays grey. Only something strong enough to be a signal reaches red. */
const NOISE_DARK = ramp([
  [0, [6, 7, 10]], [0.12, [8, 10, 15]], [0.36, [30, 37, 51]], [0.5, [78, 46, 58]],
  [0.7, [150, 60, 72]], [0.88, [200, 92, 102]], [1, [238, 214, 214]],
]);
const NOISE_LIGHT = ramp([
  [0, [245, 246, 248]], [0.12, [241, 243, 246]], [0.36, [205, 211, 221]], [0.5, [214, 178, 184]],
  [0.7, [196, 104, 115]], [0.88, [163, 50, 63]], [1, [110, 24, 36]],
]);
/** For the portrait: no red at all. */
const TONE_DARK = ramp([[0, [6, 7, 10]], [0.12, [8, 10, 15]], [0.4, [38, 46, 62]], [0.7, [112, 124, 144]], [1, [232, 235, 239]]]);
const TONE_LIGHT = ramp([[0, [20, 22, 28]], [0.4, [62, 72, 92]], [0.7, [138, 150, 170]], [1, [236, 239, 243]]]);

export const noiseMap = (light: boolean) => (light ? NOISE_LIGHT : NOISE_DARK);
export const toneMap = (light: boolean) => (light ? TONE_LIGHT : TONE_DARK);

/** The same number for the same input, so a drawing does not change between builds. */
export function hash(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export const isLight = () => document.documentElement.dataset.theme === 'light';

export function onThemeChange(run: (light: boolean) => void): () => void {
  const watch = new MutationObserver(() => run(isLight()));
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => watch.disconnect();
}
