"""
Backgrounds for the two home banners (David's mockups 07.11 and 09.11):
TWA Market (pink-to-purple with a tropical beach on the right) and
"Рассрочка на тур" (light sky with a palm beach on the right).

    python3 scripts/home-art/banners.py

Photos: Unsplash (free licence, https://unsplash.com/license), kept in
scripts/home-art/src with their ids in the file names. Text, icons and
buttons are drawn in code; the art carries none.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'home')
os.makedirs(OUT, exist_ok=True)


def photo(name, crop, size):
    """crop = (x0, y0, x1, y1) as fractions of the photo."""
    im = cv2.imread(os.path.join(HERE, 'src', name)).astype(np.float32)
    h, w = im.shape[:2]
    x0, y0, x1, y1 = crop
    im = im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
    return cv2.resize(im, size, interpolation=cv2.INTER_AREA)


def hgrad(W, H, stops):
    """Horizontal gradient from (pos, BGR) stops."""
    xs = np.linspace(0, 1, W)
    out = np.zeros((W, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(xs, [p for p, _ in stops], [col[c] for _, col in stops])
    return np.repeat(out[None], H, 0)


def blend_right(base, ph, start, end):
    """Photo on the right, fading in between x=start and x=end (fractions)."""
    H, W = base.shape[:2]
    a = np.clip((np.linspace(0, 1, W) - start) / (end - start), 0, 1)
    a = a * a * (3 - 2 * a)
    pw = ph.shape[1]
    full = np.zeros_like(base)
    full[:, W - pw:] = ph
    a[: W - pw] = 0
    return base * (1 - a[None, :, None]) + full * a[None, :, None]


# ── TWA Market ───────────────────────────────────────────────────────────────
W, H = 1500, 420
bg = hgrad(W, H, [(0, (138, 18, 236)), (0.45, (210, 40, 150)), (0.75, (247, 60, 120))])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
glow = np.exp(-(((xx - W * 0.28) / (W * 0.30)) ** 2 + ((yy - H * 0.2) / (H * 0.7)) ** 2))[..., None]
bg = bg * (1 - 0.25 * glow) + np.array([255, 160, 240], np.float32) * 0.25 * glow
beach = photo('unsplash-1519046904884-53103b34b206.jpg', (0.0, 0.10, 0.56, 0.86), (760, H))
beach = np.clip((beach - 128) * 1.1 + 128 + 8, 0, 255)  # a touch more punch
m = blend_right(bg, beach, 0.50, 0.70)
# keep a faint pink veil over the photo so the card reads as one piece
veil = np.clip((np.linspace(0, 1, W) - 0.5) / 0.5, 0, 1)[None, :, None]
m = m * (1 - 0.12 * (1 - veil)) + np.array([200, 60, 240], np.float32) * 0.12 * (1 - veil)
cv2.imwrite(os.path.join(OUT, 'market_bg.jpg'), np.clip(m, 0, 255).astype(np.uint8),
            [cv2.IMWRITE_JPEG_QUALITY, 86])

# ── Рассрочка на тур ─────────────────────────────────────────────────────────
W, H = 1500, 520
bg = hgrad(W, H, [(0, (255, 248, 236)), (0.5, (255, 232, 206)), (1, (250, 214, 170))])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
bg *= (1.0 - 0.05 * (yy / H))[..., None]
palms = photo('unsplash-1506953823976-52e1fdc0149a.jpg', (0.0, 0.30, 1.0, 0.78), (620, H))
m = blend_right(bg, palms, 0.56, 0.74)
cv2.imwrite(os.path.join(OUT, 'install_bg.jpg'), np.clip(m, 0, 255).astype(np.uint8),
            [cv2.IMWRITE_JPEG_QUALITY, 86])
print('ok')

# ── Hero photos for the payment screens (text and gradient are drawn in code) ─
for name, crop, out in (
    ('unsplash-1519046904884-53103b34b206.jpg', (0.0, 0.05, 0.56, 0.95), 'tour_hero.jpg'),
    ('unsplash-1544550581-5f7ceaf7f992.jpg', (0.0, 0.18, 1.0, 0.62), 'install_hero.jpg'),
    ('unsplash-1506953823976-52e1fdc0149a.jpg', (0.0, 0.25, 1.0, 0.80), 'pay_empty.jpg'),
):
    im = photo(name, crop, (1200, int(1200 * (crop[3] - crop[1]) / (crop[2] - crop[0]) *
                                    (cv2.imread(os.path.join(HERE, 'src', name)).shape[0] /
                                     cv2.imread(os.path.join(HERE, 'src', name)).shape[1]))))
    cv2.imwrite(os.path.join(OUT, out), np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82])
