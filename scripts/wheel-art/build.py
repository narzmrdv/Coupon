"""
Builds the prize-wheel art from David's reference (source/wheel-ref.webp).

    pip install opencv-python-headless numpy pillow
    python3 scripts/wheel-art/build.py

The screen is the reference itself, split into layers so the disc can spin:

  wheel_bg_ru.jpg / wheel_bg_intl.jpg  background scene, extended to phone height
                                       (intl: title + subtitle erased, drawn in code)
  wheel_disc_ru.jpg / wheel_disc_intl.jpg  the spinning disc, un-squashed to a circle
                                       (intl: labels erased, drawn in code)
  wheel_hub.png      static centre cap          wheel_pointer.png  static pointer tip
  wheel_button.png   spin button, text erased (label drawn in code, all languages)

and writes src/features/prize-wheel/model/art.generated.ts with every coordinate
the app needs (all in reference pixels; the app multiplies by one scale factor).
"""
import json
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'wheel')
GEN = os.path.join(ROOT, 'src', 'features', 'prize-wheel', 'model', 'art.generated.ts')
os.makedirs(OUT, exist_ok=True)

ref = cv2.imread(os.path.join(HERE, 'source', 'wheel-ref.webp'))
H0, W0 = ref.shape[:2]
hsv = cv2.cvtColor(ref, cv2.COLOR_BGR2HSV)

# ── geometry measured on the reference ─────────────────────────────────────
CX, CY = 623.5, 633.0        # wheel centre
RX, RY = 381.5, 373.0        # disc edge (slight perspective: a bit squashed)
RC = 372                     # disc radius we cut, in un-squashed px (inside the rim shadow)
HUB_R = 100
# separators, degrees clockwise from 12 o'clock (un-squashed space)
SEPS = [338.6, 24.3, 61.0, 96.7, 136.3, 179.9, 223.6, 264.5, 300.9]
ORDER = ['hotel7', 'twa1', 'twa001', 'twa5', 'tour3', 'excursion', 'gift', 'free_spin', 'empty']

LABELS = {  # bbox in reference px, line count
    'empty': ((396, 432, 510, 490), 2),
    'hotel7': ((562, 388, 700, 442), 2),
    'twa1': ((765, 456, 866, 492), 1),
    'twa001': ((800, 598, 965, 637), 1),
    'twa5': ((810, 754, 930, 792), 1),
    'free_spin': ((278, 564, 464, 632), 2),
    'gift': ((308, 750, 468, 812), 2),
    'excursion': ((432, 882, 606, 920), 1),
    'tour3': ((652, 856, 818, 962), 3),
}
TITLE_BOX = (236, 52, 1048, 168)
SUB_BOX = (360, 150, 900, 216)
BTN_BOX = (316, 1006, 934, 1199)       # whole pill incl. rim
BTN_TEXT = (380, 1028, 870, 1176)

# background canvas: 920 px wide around the wheel, extended up and down
BG_X0 = int(round(CX - 460))
BG_W = 920
TOP_EXT, BOT_EXT = 360, 760


def dil(m, k=5, it=2):
    return cv2.dilate(m, np.ones((k, k), np.uint8), iterations=it)


def inpaint(img, mask, r=9):
    return cv2.inpaint(img, mask, r, cv2.INPAINT_TELEA)


# ── 1. erase disc labels (intl variant) ────────────────────────────────────
mask_lab = np.zeros((H0, W0), np.uint8)
for sid, ((x0, y0, x1, y1), _) in LABELS.items():
    roi = hsv[y0:y1, x0:x1]
    h, s, v = roi[..., 0], roi[..., 1], roi[..., 2]
    if sid == 'twa001':
        txt = v < 95                                         # black text on yellow
    else:
        txt = (v > 185) & (s < 95)                           # white text
        if sid == 'tour3':
            txt |= (h >= 18) & (h <= 36) & (s > 140) & (v > 200)   # yellow "3%"
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    m[txt] = 255
    mask_lab[y0:y1, x0:x1] = dil(m, 5, 2)
ref_intl_disc = inpaint(ref, mask_lab, 9)

# ── 2. erase title + subtitle (intl background) ───────────────────────────
mask_t = np.zeros((H0, W0), np.uint8)
x0, y0, x1, y1 = TITLE_BOX
roi = hsv[y0:y1, x0:x1]
h, s, v = roi[..., 0], roi[..., 1], roi[..., 2]
letters = ((h >= 8) & (h <= 40) & (s > 70) & (v > 110)) | ((v < 120) & (h < 30)) | ((v > 225) & (s < 70))
m = np.zeros((y1 - y0, x1 - x0), np.uint8)
m[letters] = 255
m[:, :] = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
mask_t[y0:y1, x0:x1] = dil(m, 5, 2)
x0, y0, x1, y1 = SUB_BOX
roi = hsv[y0:y1, x0:x1]
m = np.zeros((y1 - y0, x1 - x0), np.uint8)
m[(roi[..., 2] > 170) & (roi[..., 1] < 130)] = 255
mask_t[y0:y1, x0:x1] |= dil(m, 5, 2)
ref_intl_bg = inpaint(ref, mask_t, 15)

# ── 3. erase the button label (all languages) ─────────────────────────────
mask_b = np.zeros((H0, W0), np.uint8)
x0, y0, x1, y1 = BTN_TEXT
roi = hsv[y0:y1, x0:x1]
m = np.zeros((y1 - y0, x1 - x0), np.uint8)
m[roi[..., 2] < 120] = 255
mask_b[y0:y1, x0:x1] = dil(m, 5, 2)
ref_btn = inpaint(ref, mask_b, 11)


# ── remove the pointer tip that is painted over the disc (it must not spin) ──
mask_ptr = np.zeros((H0, W0), np.uint8)
cv2.fillPoly(mask_ptr, [np.array([[586, 262], [664, 262], [630, 326], [622, 326]], np.int32)], 255)
mask_ptr = dil(mask_ptr, 5, 1)
ref_disc_src = inpaint(ref, mask_ptr, 7)
ref_intl_disc = inpaint(ref_intl_disc, mask_ptr, 7)

# ── disc: un-squash to a true circle ──────────────────────────────────────
def disc_from(img):
    D = RC * 2
    u, v = np.meshgrid(np.arange(D, dtype=np.float32), np.arange(D, dtype=np.float32))
    mx = CX + (u - RC + 0.5)
    my = CY + (v - RC + 0.5) * (RY / RX)
    return cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


cv2.imwrite(os.path.join(OUT, 'wheel_disc_ru.jpg'), disc_from(ref_disc_src), [cv2.IMWRITE_JPEG_QUALITY, 90])
cv2.imwrite(os.path.join(OUT, 'wheel_disc_intl.jpg'), disc_from(ref_intl_disc), [cv2.IMWRITE_JPEG_QUALITY, 90])


# ── prize tiles for the result card (from the label-free disc) ─────────────
TILES = {
    'hotel7': (627, 350, 66), 'twa1': (818, 413, 62), 'twa001': (882, 557, 60),
    'twa5': (862, 718, 60), 'tour3': (712, 826, 64), 'excursion': (527, 836, 64),
    'gift': (391, 712, 58), 'free_spin': (360, 530, 58), 'empty': (447, 398, 52),
}
for sid, (tx, ty, hh) in TILES.items():
    tile = ref_intl_disc[ty - hh:ty + hh, tx - hh:tx + hh]
    tile = cv2.resize(tile, (hh * 4, hh * 4), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(tile, (0, 0), 2.0)
    tile = cv2.addWeighted(tile, 1.5, blur, -0.5, 0)     # mild unsharp
    cv2.imwrite(os.path.join(OUT, f'prize_{sid}.jpg'), tile, [cv2.IMWRITE_JPEG_QUALITY, 90])

# ── background, extended to phone height ──────────────────────────────────
def extend(img):
    band = img[:, BG_X0:BG_X0 + BG_W]
    # Continue the scene by mirroring its edges (sky/palms on top, the tiled
    # floor at the bottom), softening only the far ends.
    def far(src, n, sigma):
        stretched = cv2.resize(src, (BG_W, n), interpolation=cv2.INTER_LINEAR)
        return cv2.GaussianBlur(stretched, (0, 0), sigma)
    # top: soft sky (no lettering lives in the first 40 px except the crown,
    # which the blur dissolves)
    top = far(band[0:40][::-1], TOP_EXT, 18)
    # bottom: the strip of floor under the button, mirrored back and forth so
    # the tiles keep going, then a soft fade
    strip = band[1202:H0]
    tiles = np.vstack([strip[::-1], strip, strip[::-1], strip])
    bot = np.vstack([tiles, far(strip[::-1], BOT_EXT - tiles.shape[0], 22)])
    canvas = np.vstack([top, band, bot]).astype(np.float32)
    Ht = canvas.shape[0]
    # soften the seams
    for y0, y1 in ((TOP_EXT - 40, TOP_EXT + 40), (TOP_EXT + H0 - 40, TOP_EXT + H0 + 40)):
        blur = cv2.GaussianBlur(canvas[y0 - 30:y1 + 30], (0, 0), 10)
        for y in range(y0, y1):
            a = 1 - abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2))
            canvas[y] = canvas[y] * (1 - a) + blur[y - (y0 - 30)] * a
    # darken the far ends: status bar on top, chips on the bottom
    navy = np.array([64, 26, 6], np.float32)  # BGR #061a40
    for y in range(Ht):
        if y < TOP_EXT:
            a = 0.7 * (1 - y / TOP_EXT) ** 1.2
        elif y > TOP_EXT + H0:
            a = 0.9 * ((y - TOP_EXT - H0) / BOT_EXT) ** 0.75
        else:
            a = 0
        if a:
            canvas[y] = canvas[y] * (1 - a) + navy * a
    return np.clip(canvas, 0, 255).astype(np.uint8)


cv2.imwrite(os.path.join(OUT, 'wheel_bg_ru.jpg'), extend(ref_btn), [cv2.IMWRITE_JPEG_QUALITY, 86])
intl = ref_intl_bg.copy()
intl[mask_b > 0] = ref_btn[mask_b > 0]
cv2.imwrite(os.path.join(OUT, 'wheel_bg_intl.jpg'), extend(intl), [cv2.IMWRITE_JPEG_QUALITY, 86])


# ── static layers with alpha ──────────────────────────────────────────────
def rgba(img, box, alpha):
    x0, y0, x1, y1 = box
    out = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2BGRA)
    out[..., 3] = alpha
    return out


# hub
hb = (int(CX - HUB_R - 4), int(CY - HUB_R - 4), int(CX + HUB_R + 4), int(CY + HUB_R + 4))
a = np.zeros((hb[3] - hb[1], hb[2] - hb[0]), np.uint8)
cv2.circle(a, (int(CX - hb[0]), int(CY - hb[1])), HUB_R, 255, -1, cv2.LINE_AA)
a = cv2.GaussianBlur(a, (0, 0), 1.5)
cv2.imwrite(os.path.join(OUT, 'wheel_hub.png'), rgba(ref, hb, a))

# pointer tip (the part that overlaps the disc; the rest is static background)
pb = (570, 226, 682, 332)
roi = hsv[pb[1]:pb[3], pb[0]:pb[2]]
poly = np.zeros(roi.shape[:2], np.uint8)
cv2.fillPoly(poly, [np.array([[6, 0], [106, 0], [58, 100], [54, 100]], np.int32)], 255)
goldish = ((roi[..., 0] >= 8) & (roi[..., 0] <= 40) & (roi[..., 1] > 60) & (roi[..., 2] > 120)) | (
    (roi[..., 2] > 225) & (roi[..., 1] < 70))
col = np.zeros(roi.shape[:2], np.uint8)
col[goldish] = 255
col = cv2.morphologyEx(col, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
a = cv2.bitwise_and(poly, col)
a = cv2.GaussianBlur(a, (0, 0), 0.8)
cv2.imwrite(os.path.join(OUT, 'wheel_pointer.png'), rgba(ref, pb, a))

# button pill
bb = BTN_BOX
w, h = bb[2] - bb[0], bb[3] - bb[1]
a = np.zeros((h, w), np.uint8)
r = h // 2 - 2
cv2.rectangle(a, (r + 2, 2), (w - r - 2, h - 2), 255, -1)
cv2.circle(a, (r + 2, h // 2), r, 255, -1, cv2.LINE_AA)
cv2.circle(a, (w - r - 2, h // 2), r, 255, -1, cv2.LINE_AA)
a = cv2.GaussianBlur(a, (0, 0), 1.6)
cv2.imwrite(os.path.join(OUT, 'wheel_button.png'), rgba(ref_btn, bb, a))

# ── bulbs: bright spots on the rim ────────────────────────────────────────
yy, xx = np.mgrid[0:H0, 0:W0]
rr = np.sqrt(((xx - CX) / RX) ** 2 + ((yy - CY) / RY) ** 2)
ring = (rr > 1.03) & (rr < 1.16)
bright = ((hsv[..., 2] > 245) & (hsv[..., 1] < 90) & ring).astype(np.uint8)
n, lab, stats, cent = cv2.connectedComponentsWithStats(bright)
bulbs = [(round(float(c[0]), 1), round(float(c[1]), 1)) for i, c in enumerate(cent[1:], 1) if stats[i, 4] >= 12]


# ── label anchors in disc space (un-squashed, origin = disc centre) ───────
def disc_xy(x, y):
    return round(x - CX, 1), round((y - CY) * RX / RY, 1)


labels = {}
for sid, ((x0, y0, x1, y1), lines) in LABELS.items():
    cx, cy = disc_xy((x0 + x1) / 2, (y0 + y1) / 2)
    labels[sid] = {'cx': cx, 'cy': cy, 'w': x1 - x0, 'h': round((y1 - y0) * RX / RY, 1), 'lines': lines}

sectors = []
for i, sid in enumerate(ORDER):
    a0, a1 = SEPS[i], SEPS[(i + 1) % len(SEPS)]
    width = (a1 - a0) % 360
    sectors.append({'id': sid, 'center': round((a0 + width / 2) % 360, 2), 'width': round(width, 2)})

art = {
    'refSize': W0,
    'center': [CX, CY], 'rx': RX, 'ry': RY, 'discR': RC, 'hubR': HUB_R,
    'bg': {'x0': BG_X0, 'w': BG_W, 'topExt': TOP_EXT, 'botExt': BOT_EXT, 'h': TOP_EXT + H0 + BOT_EXT},
    'hubBox': hb, 'pointerBox': pb, 'buttonBox': bb,
    'titleBox': TITLE_BOX, 'subBox': SUB_BOX,
    'sectors': sectors, 'labels': labels, 'bulbs': bulbs,
}
with open(GEN, 'w') as f:
    f.write('// Generated by scripts/wheel-art/build.py — do not edit by hand.\n')
    f.write('// All coordinates are reference pixels (David\'s 1254×1254 artwork).\n')
    f.write('export const ART = ' + json.dumps(art, ensure_ascii=False, indent=2) + ' as const;\n')
print('bulbs', len(bulbs), 'sectors', [(s['id'], s['center'], s['width']) for s in sectors])
