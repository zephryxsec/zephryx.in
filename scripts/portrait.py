"""Make public/whoami/portrait.webp, the picture on the home page and About, from operator.webp.

Cuts out the background, turns the drawing grey-blue, keeps its own reds in the
site's red, and adds a red light on the side the signal is on.

    pip install numpy scipy pillow && python3 scripts/portrait.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

DIR = Path(__file__).parent.parent / 'public' / 'whoami'
A = np.asarray(Image.open(DIR / 'operator.webp').convert('RGB')).astype(float)
H, W = A.shape[:2]
RED = np.array([255, 45, 75])
TONE = [(0, (9, 11, 17)), (0.18, (28, 34, 48)), (0.42, (74, 86, 108)), (0.68, (158, 168, 184)), (1, (238, 241, 245))]


def ramp(v, stops):
    at = [p for p, _ in stops]
    return np.stack([np.interp(v, at, [c[k] for _, c in stops]) for k in range(3)], -1)


# Background: what is connected to the edges, and the two gaps beside the arms.
# Skin is nearly the same colour, so the gaps are named by a point inside each.
paper = np.array([228, 170, 112])
labels, _ = nd.label(np.linalg.norm(A - paper, axis=2) < 75)
keep = set(np.r_[labels[0], labels[:500, 0], labels[:500, -1]]) | {labels[680, 320], labels[680, 700]}
background = np.isin(labels, list(keep - {0}))
parts, n = nd.label(~nd.binary_dilation(background, iterations=1))
figure = parts == np.argmax(nd.sum(np.ones((H, W)), parts, range(1, n + 1))) + 1
alpha = np.clip(nd.gaussian_filter(figure.astype(float), 1.1) * 1.5 - 0.4, 0, 1)

# Hair is black on paper, so how dark a pixel is says how much hair covers it.
light = A @ [0.3, 0.59, 0.11] / 255
rows = np.arange(H)[:, None] < 262
edge = nd.binary_dilation(figure, iterations=9) & ~nd.binary_erosion(figure, iterations=5) & rows
# Bits of paper showing between the curls.
x, y = np.arange(W)[None], np.arange(H)[:, None]
curls = (y < 185) | ((y < 262) & (x < 428))
edge |= nd.binary_dilation(figure & curls & (light > 0.38), iterations=3)
hair = np.clip(1 - (light - 0.08) / 0.55, 0, 1)
alpha = np.where(edge, hair, alpha)

level = np.clip(light + (light - nd.gaussian_filter(light, 18)) * 0.4, 0, None) ** 0.88 * 1.02
level = np.where(edge, np.minimum(level, 0.12), np.clip(level, 0, 1))
grey = ramp(level, TONE)

r, g, b = A[..., 0], A[..., 1], A[..., 2]
red = np.clip((r - np.maximum(g, b) - 70) / 60, 0, 1) * np.clip(1 - (g - b - 10) / 45, 0, 1) * (g < 95)
red[:470] = 0
red = nd.gaussian_filter(red, 1)[..., None]
reds = ramp(np.clip(light * 2.6, 0, 1), [(0, (40, 4, 14)), (0.5, (190, 18, 48)), (1, (255, 70, 95))])
out = grey * (1 - red) + reds * red

# Light from the sides: red on the right, a faint cool one on the left so the hair shows.
solid = nd.binary_fill_holes(figure).astype(float)
slope = nd.sobel(nd.gaussian_filter(solid, 5), 1)
slope /= np.abs(slope).max()
right, left = np.clip(-slope * 1.35, 0, 1), np.clip(slope, 0, 1)
out += right[..., None] * RED * 0.8 + left[..., None] * np.array([110, 126, 155]) * 0.55

rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype('uint8')
Image.fromarray(rgba, 'RGBA').save(DIR / 'portrait.webp', quality=86, method=6)
