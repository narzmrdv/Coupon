"""Alex, 12.11: the three tiles under the balance (Просмотр рекламы / Купить
TWA / Магазин) carried their glow inside a rectangle cut from the mockup, so
the shadow ended in a visible square and stuck to the bottom edge.

Here each tile keeps only its pill (the exact stadium shape found on the white
rim) and gets a new soft blue shadow on a larger canvas, faded to nothing well
before the canvas edge. The pill stays where it was: the extra margin is drawn
outside the card's layout box (ART.tile*.bleed), so text and sizes don't move.

Reads assets/mockup/tile_{ad,buy,shop}.png, writes tile_*_s.png next to them.
"""
import json
import os

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'mockup')
M = 44  # canvas margin, px: room for the shadow to fade out completely
SS = 4  # supersampling of the pill edge
meta = {}

for name in ('tile_ad', 'tile_buy', 'tile_shop'):
    a = np.asarray(Image.open(os.path.join(OUT, name + '.png')).convert('RGBA')).astype(np.float32)
    h, w = a.shape[:2]
    g = a[..., :3].mean(2)
    row = g[h // 2]
    col = g[:, w // 2 + 60]
    # the pill's outer edge is the thin darker line just outside its white rim
    left = int(np.argmin(row[:30]))
    right = w - 30 + int(np.argmin(row[-30:]))
    bottom = h - 30 + int(np.argmin(col[-30:]))
    top = int(np.argmin(col[:30]))
    # stadium mask, anti-aliased by supersampling
    H, W = (h + 2 * M) * SS, (w + 2 * M) * SS
    mk = np.zeros((H, W), np.uint8)
    l, r, t, b = [(v + M) * SS for v in (left, right, top, bottom)]
    rad = (b - t) / 2
    cv2.rectangle(mk, (int(l + rad), int(t)), (int(r - rad), int(b)), 255, -1)
    cv2.circle(mk, (int(l + rad), int(t + rad)), int(rad), 255, -1)
    cv2.circle(mk, (int(r - rad), int(t + rad)), int(rad), 255, -1)
    mask = cv2.resize(mk, (w + 2 * M, h + 2 * M), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    # pill pixels from the art, on the big canvas
    rgb = np.zeros((h + 2 * M, w + 2 * M, 3), np.float32)
    rgb[M:M + h, M:M + w] = a[..., :3]
    # shadow: a soft blue drop below plus a faint halo all round
    drop = cv2.GaussianBlur(np.roll(mask, 9, axis=0), (0, 0), 11) * 0.6
    halo = cv2.GaussianBlur(mask, (0, 0), 6) * 0.3
    sh_a = np.clip(drop + halo - drop * halo, 0, 1)
    sh_rgb = np.array([74, 142, 235], np.float32)
    out_a = mask + sh_a * (1 - mask)
    out_rgb = (rgb * mask[..., None] + sh_rgb * (sh_a * (1 - mask))[..., None]) / np.maximum(out_a, 1e-4)[..., None]
    # nothing may reach the canvas edge: that was the visible square
    edge = max(out_a[:2].max(), out_a[-2:].max(), out_a[:, :2].max(), out_a[:, -2:].max())
    assert edge < 0.01, (name, edge)
    img = np.dstack([np.clip(out_rgb, 0, 255), out_a * 255]).astype(np.uint8)
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name + '_s.png'), optimize=True)
    meta[name] = {'bleedX': round(M / w, 4), 'bleedY': round(M / h, 4), 'pill': [left, top, right, bottom], 'size': [w, h]}
    print(name, meta[name], 'edge alpha', round(float(edge), 4))
