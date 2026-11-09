"""
Balance card art for the home screen (David's mockup 09.11: sky, a heart
drawn by a plane's trail on the left, the plane on the right).

    python3 scripts/home-art/balance.py

Everything comes from the app's own header art (assets/header.png): its sky
becomes the backdrop, the plane and a cloud are lifted from it with feathered
masks; the heart trail is drawn here. Text stays in code, so the art carries
none. Writes assets/home/balance_sky.jpg.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
src = cv2.imread(os.path.join(ROOT, 'assets', 'header.png'))[..., :3].astype(np.float32)

W, H = 1500, 440
rng = np.random.default_rng(7)

# ── sky: the header's own empty sky, stretched ──────────────────────────────
sky = cv2.resize(src[40:700, 20:560], (W, H), interpolation=cv2.INTER_CUBIC)
sky = cv2.GaussianBlur(sky, (0, 0), 6)
# deeper at the top, lighter towards the horizon, like the mockup
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
sky *= (0.86 + 0.22 * (yy / H))[..., None]
# warm sunset glow low on the right, under the plane
g = np.exp(-(((xx - W * 0.90) / (W * 0.34)) ** 2 + ((yy - H * 1.15) / (H * 0.50)) ** 2))
sunset = np.array([90, 170, 255], np.float32)  # BGR, warm orange
pink = np.array([190, 140, 255], np.float32)
glow = g[..., None]
sky = sky * (1 - 0.6 * glow) + (sunset * glow + pink * (1 - glow)) * 0.6 * glow
sky = np.clip(sky, 0, 255)


def paste(canvas, patch, cx, cy, scale, feather):
    """Lay a feathered elliptical patch so its sky melts into the canvas."""
    p = cv2.resize(patch, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    ph, pw = p.shape[:2]
    m = np.zeros((ph, pw), np.float32)
    cv2.ellipse(m, (pw // 2, ph // 2), (int(pw * 0.5 * (1 - feather)), int(ph * 0.5 * (1 - feather))),
                0, 0, 360, 1, -1)
    m = cv2.GaussianBlur(m, (0, 0), min(pw, ph) * feather * 0.35)
    # taper to exactly zero at the patch border, or the blur leaves a seam
    wy = np.sin(np.linspace(0, np.pi, ph)) ** 0.5
    wx = np.sin(np.linspace(0, np.pi, pw)) ** 0.5
    m *= wy[:, None] * wx[None, :]
    x0, y0 = int(cx - pw / 2), int(cy - ph / 2)
    xa, ya = max(0, x0), max(0, y0)
    xb, yb = min(W, x0 + pw), min(H, y0 + ph)
    sub = p[ya - y0:yb - y0, xa - x0:xb - x0]
    mm = m[ya - y0:yb - y0, xa - x0:xb - x0][..., None]
    # match the patch's sky to the canvas so the seam vanishes
    ring = (mm[..., 0] > 0.02) & (mm[..., 0] < 0.3)
    if ring.any():
        shift = canvas[ya:yb, xa:xb][ring].mean(0) - sub[ring].mean(0)
        sub = np.clip(sub + shift * 0.8, 0, 255)
    canvas[ya:yb, xa:xb] = canvas[ya:yb, xa:xb] * (1 - mm) + sub * mm


# clouds first (the plane flies over them)
CLOUD = src[255:540, 650:960]
paste(sky, CLOUD, W * 0.83, H * 0.92, 1.25, 0.28)
paste(sky, CLOUD[:, ::-1], W * 0.06, H * 1.0, 1.1, 0.28)
paste(sky, CLOUD, W * 0.33, H * 1.08, 1.0, 0.28)
paste(sky, src[0:310, 690:1130], W * 0.80, H * 0.40, 1.25, 0.16)

# ── heart trail on the left: soft white puffs along a heart curve ──────────
trail = np.zeros((H, W), np.float32)
t = np.linspace(0, 2 * np.pi, 900)
hx = 16 * np.sin(t) ** 3
hy = -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))
HX, HY, HS = W * 0.12, H * 0.42, 8.2
pts = np.stack([HX + hx * HS, HY + hy * HS], 1)
# the plane's exit: a long tail sweeping off to the lower right
tail_t = np.linspace(0, 1, 500)
p0 = pts[len(pts) // 2]  # the heart's bottom tip
tail = np.stack([p0[0] + tail_t * W * 0.13, p0[1] + 40 * tail_t - 70 * tail_t ** 2], 1)
for path, base in ((pts, 11), (tail, 8)):
    for i, (x, y) in enumerate(path):
        r = base * (1 + 0.35 * rng.standard_normal()) * (0.75 + 0.25 * np.sin(i * 0.21))
        cv2.circle(trail, (int(x), int(y)), max(3, int(abs(r))), float(0.55 + 0.25 * rng.random()), -1,
                   cv2.LINE_AA)
trail = cv2.GaussianBlur(trail, (0, 0), 5) * 0.75 + cv2.GaussianBlur(trail, (0, 0), 14) * 0.6
trail = np.clip(trail, 0, 1)[..., None]
sky = sky * (1 - trail) + 255 * trail

cv2.imwrite(os.path.join(ROOT, 'assets', 'home', 'balance_sky.jpg'), np.clip(sky, 0, 255).astype(np.uint8),
            [cv2.IMWRITE_JPEG_QUALITY, 88])
print('ok', W, H)
