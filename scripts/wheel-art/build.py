"""
Builds the prize-wheel art from David's reference (source/wheel-ref.webp).

    pip install opencv-python-headless numpy pillow
    python3 scripts/wheel-art/build.py

The screen is the reference itself, split into layers so the disc can spin:

  wheel_bg.jpg       background scene, extended to phone height, title erased
  title_<lang>.png   the title sign (letters + board + subtitle) cut from David's
                     artwork in each language: source/wheel-ref.webp (ru),
                     wheel-ref-uk.webp, wheel-ref-en.webp — same scene, only the
                     lettering differs; laid over the erased title in the app
  wheel_disc.jpg     the spinning disc, un-squashed to a circle, labels erased
                     (drawn in the app); 'empty' wedge recoloured white + red cross
  prize_<id>.jpg     prize tiles for the result card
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
    'gift': ((294, 688, 459, 727), 1),      # 0.02 TWA since 09.11: where 0.01 TWA has its label
    'excursion': ((432, 882, 606, 920), 1),
    'tour3': ((652, 856, 818, 962), 3),
}
TITLE_BOX = (226, 28, 1060, 172)    # letter tops reach y≈40 (the crown is cut out below)
CROWN_BOX = (586, 0, 700, 54)
STAR_BOXES = [(258, 30, 326, 78), (836, 18, 884, 68)]   # gold stars by the title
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
cx0, cy0, cx1, cy1 = CROWN_BOX
mask_t[cy0:cy1, cx0:cx1] = 0                       # keep the crown
for sx0, sy0, sx1, sy1 in STAR_BOXES:
    mask_t[sy0:sy1, sx0:sx1] = 0                   # and the stars
x0, y0, x1, y1 = SUB_BOX
roi = hsv[y0:y1, x0:x1]
m = np.zeros((y1 - y0, x1 - x0), np.uint8)
m[(roi[..., 2] > 170) & (roi[..., 1] < 130)] = 255
mask_t[y0:y1, x0:x1] |= dil(m, 5, 2)
ref_intl_bg = inpaint(ref, mask_t, 15)



# ── 2b. the title sign per language, cut from each artwork ─────────────────
# A hand-drawn outline round the letters, the board and the subtitle (crown and
# stars inside), with a soft edge: outside the letters the three artworks show
# the same scene, so the edge melts into the background.
TITLE_POLY = np.array([
    (214, 150), (222, 70), (268, 26), (560, 20), (606, 0), (694, 0), (742, 20),
    (1018, 36), (1062, 68), (1068, 150), (1012, 192), (994, 234), (700, 250),
    (640, 254), (580, 250), (308, 234), (290, 192),
], np.int32)
TITLE_LANGS = {'ru': 'wheel-ref.webp', 'uk': 'wheel-ref-uk.webp', 'en': 'wheel-ref-en.webp'}
tx0, ty0 = TITLE_POLY.min(axis=0) - 12
tx1, ty1 = TITLE_POLY.max(axis=0) + 12
tx0, ty0 = max(0, int(tx0)), max(0, int(ty0))
TITLE_LAYER = (tx0, ty0, int(tx1), int(ty1))
_tm = np.zeros((H0, W0), np.uint8)
cv2.fillPoly(_tm, [TITLE_POLY], 255)
_tm = cv2.GaussianBlur(_tm, (0, 0), 5)[ty0:ty1, tx0:tx1]
for lang, fname in TITLE_LANGS.items():
    src = cv2.imread(os.path.join(HERE, 'source', fname))
    if src.shape[:2] != (H0, W0):
        src = cv2.resize(src, (W0, H0), interpolation=cv2.INTER_AREA)
    layer = cv2.cvtColor(src[ty0:ty1, tx0:tx1], cv2.COLOR_BGR2BGRA)
    layer[..., 3] = _tm
    cv2.imwrite(os.path.join(OUT, f'title_{lang}.png'), layer, [cv2.IMWRITE_PNG_COMPRESSION, 9])


# ── 3. erase the button label (all languages) ─────────────────────────────
mask_b = np.zeros((H0, W0), np.uint8)
x0, y0, x1, y1 = BTN_TEXT
roi = hsv[y0:y1, x0:x1]
m = np.zeros((y1 - y0, x1 - x0), np.uint8)
m[roi[..., 2] < 120] = 255
mask_b[y0:y1, x0:x1] = dil(m, 5, 2)
ref_btn = inpaint(ref, mask_b, 11)
ref_bg = inpaint(ref_intl_bg, mask_b, 11)   # title + subtitle + button label gone


# ── remove the pointer tip that is painted over the disc (it must not spin) ──
# The tip sits over the hotel photo's sky. Each row under it is redrawn as a
# straight blend between the sky colours just left and right of the tip —
# a clean gradient, no smeared triangle.
PTR_POLY = np.array([[580, 258], [670, 258], [632, 330], [618, 330]], np.int32)


def clear_pointer(img):
    out = img.copy().astype(np.float32)
    m = np.zeros((H0, W0), np.uint8)
    cv2.fillPoly(m, [PTR_POLY], 255)
    m = dil(m, 3, 2)
    for y in range(250, 340):
        xs = np.where(m[y] > 0)[0]
        if not len(xs):
            continue
        x0, x1 = xs[0] - 3, xs[-1] + 3
        L = out[y, x0 - 3:x0].mean(axis=0)
        R = out[y, x1:x1 + 3].mean(axis=0)
        for x in range(x0, x1):
            t = (x - x0) / max(1, x1 - x0)
            out[y, x] = L * (1 - t) + R * t
    # a whisper of grain so the patch doesn't read as flat paint
    noise = np.random.default_rng(7).normal(0, 1.6, out.shape).astype(np.float32)
    mm = (dil(m, 3, 1) > 0)[..., None]
    out = np.where(mm, out + noise, out)
    return np.clip(out, 0, 255).astype(np.uint8)


ref_intl_disc = clear_pointer(ref_intl_disc)

# ── disc: un-squash to a true circle ──────────────────────────────────────
def disc_from(img):
    D = RC * 2
    u, v = np.meshgrid(np.arange(D, dtype=np.float32), np.arange(D, dtype=np.float32))
    mx = CX + (u - RC + 0.5)
    my = CY + (v - RC + 0.5) * (RY / RX)
    return cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def recolor_empty(disc):
    """Grey 'empty' wedge → warm white with a round "again" arrow (Крути ещё)."""
    D = disc.shape[0]
    yy, xx = np.mgrid[0:D, 0:D].astype(np.float32)
    ang = (np.degrees(np.arctan2(xx - RC, -(yy - RC))) + 360) % 360
    rad = np.hypot(xx - RC, yy - RC)
    a0, a1 = SEPS[8], SEPS[0]                       # empty: 300.9 → 338.6
    wedge = (ang > a0) & (ang < a1) & (rad > HUB_R - 6) & (rad < RC)
    # whole wedge by geometry: everything between the two gold dividers,
    # keeping a fixed 4.5 px clear of each divider line (they stay gold)
    def dist_to_ray(deg):
        t = np.radians(deg)
        ux, uy = np.sin(t), -np.cos(t)
        return np.abs((xx - RC) * uy - (yy - RC) * ux)
    grey = wedge & (dist_to_ray(a0) > 4.5) & (dist_to_ray(a1) > 4.5)
    L = cv2.cvtColor(disc, cv2.COLOR_BGR2GRAY).astype(np.float32)
    xc, yc = 447 - CX + RC, (398 - CY) * RX / RY + RC   # old cross centre (ref 447,398)
    # warm white, a touch darker towards the rim and the hub like the other wedges
    k = rad / RC
    bgL = 250 - 14 * k ** 2
    bgL -= 40 * np.clip((rad - (RC - 16)) / 16, 0, 1) ** 1.5      # rim shadow
    bgL -= 22 * np.clip(((HUB_R + 18) - rad) / 24, 0, 1)           # hub shadow
    white = np.stack([bgL * 0.965, bgL * 0.985, bgL], -1)   # BGR, slightly warm
    out = disc.astype(np.float32)
    out[grey] = white[grey]
    out = np.clip(out, 0, 255).astype(np.uint8)
    # 09.11: the wedge reads "Крути ещё" now — a round "again" arrow instead of
    # the red cross, drawn at 4× then scaled down: soft shadow, dark rim, body
    S, R0, w = 4, 25, 10
    big = cv2.resize(out, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
    c = (xc * S, yc * S)

    def again(img, col, width, off=(0, 0), head=1.0):
        cx, cy = c[0] + off[0], c[1] + off[1]
        r = R0 * S
        # arc from 300° round to 30° (clockwise, gap at the top right)
        pts = []
        for d in np.linspace(-60, 230, 120):
            t = np.radians(d)
            pts.append((cx + r * np.cos(t), cy + r * np.sin(t)))
        cv2.polylines(img, [np.int32(pts)], False, col, int(width * S), cv2.LINE_AA)
        # arrow head at the 230° end, pointing on clockwise
        t = np.radians(230)
        end = np.array([cx + r * np.cos(t), cy + r * np.sin(t)])
        tang = np.array([-np.sin(t), np.cos(t)])           # direction of travel
        norm = np.array([np.cos(t), np.sin(t)])
        L = width * 1.9 * head * S
        tip = end + tang * L * 0.95
        p1 = end + norm * L * 0.85
        p2 = end - norm * L * 0.85
        cv2.fillPoly(img, [np.int32([p1, tip, p2])], col, cv2.LINE_AA)

    sh = big.copy()
    again(sh, (110, 70, 30), w + 3, off=(0, 4 * S))
    sh = cv2.GaussianBlur(sh, (0, 0), 3 * S)
    big = cv2.addWeighted(sh, 0.4, big, 0.6, 0)
    again(big, (140, 60, 10), w + 2, head=1.08)       # dark rim (BGR)
    again(big, (245, 140, 30), w)                     # blue body
    return cv2.resize(big, (out.shape[1], out.shape[0]), interpolation=cv2.INTER_AREA)


def gold_gift(disc):
    """09.11: 'Подарок-сюрприз' became '0.02 TWA' on a gold field like '0.01 TWA'.
    The 0.01 TWA wedge, with its coins painted out, is warped into the gift
    wedge in polar coordinates (whole wedge, edge lines included, so none of
    the old pink shows), then the coins are laid back in upright (Alex, 11.11:
    the warp had turned them upside down)."""
    D = disc.shape[0]
    yy, xx = np.mgrid[0:D, 0:D].astype(np.float32)
    ang = (np.degrees(np.arctan2(xx - RC, -(yy - RC))) + 360) % 360
    rad = np.hypot(xx - RC, yy - RC)
    g0, g1 = SEPS[6], SEPS[7]                       # gift: 223.6 → 264.5
    s0, s1 = SEPS[2], SEPS[3]                       # 0.01 TWA: 61.0 → 96.7

    # the coins of the 0.01 TWA wedge, and the same wedge without them
    CX0, CY0, CX1, CY1 = 574, 257, 694, 330
    hole = np.zeros((D, D), np.uint8)
    hole[CY0:CY1, CX0:CX1] = 255
    clean = cv2.inpaint(disc, hole, 9, cv2.INPAINT_NS)
    clean = np.where(hole[..., None] > 0, cv2.GaussianBlur(clean, (0, 0), 6), clean)
    diff = np.abs(disc.astype(int) - clean.astype(int)).sum(2)
    hsv = cv2.cvtColor(disc, cv2.COLOR_BGR2HSV)
    hue = hsv[..., 0].astype(int)
    golden = ((hue < 40) & (hsv[..., 1] > 70)) | (hsv[..., 2] < 90)  # coins: gold and their dark rims
    inside = (ang > s0 + 3.5) & (ang < s1 - 3.5)  # keep off the separator lines
    cm = ((diff > 38) & (hole > 0) & golden & inside).astype(np.uint8) * 255
    cm = cv2.morphologyEx(cm, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cm)
    keep = np.zeros_like(cm)
    big = 1 + int(np.argmax(st[1:, 4]))  # the coin cluster only
    keep[lab == big] = 255
    # fill its holes (coin faces), drop the glow fringe
    ff = keep.copy()
    cv2.floodFill(ff, np.zeros((D + 2, D + 2), np.uint8), (0, 0), 255)
    keep = keep | cv2.bitwise_not(ff)
    keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    cm = cv2.GaussianBlur(cv2.dilate(keep, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
    ys, xs = np.where(cm > 10)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    # second pass: paint out only the coins (not the whole rectangle, which
    # touched the white separator and smeared it into the gold)
    hole = cv2.dilate((cm > 10).astype(np.uint8) * 255, np.ones((11, 11), np.uint8))
    clean = cv2.inpaint(disc, hole, 11, cv2.INPAINT_TELEA)
    patch = disc[by0:by1, bx0:bx1]
    pa = cm[by0:by1, bx0:bx1].astype(np.float32)[..., None] / 255

    # warp the clean wedge (full width: its own edge lines come along)
    # out to the image edge: the old pink also sat under the rim's inner lip
    m = (ang >= g0) & (ang <= g1) & (rad > HUB_R - 6) & (rad < RC + 12)
    src_ang = np.radians(s0 + (ang - g0) / (g1 - g0) * (s1 - s0))
    mx = (RC + rad * np.sin(src_ang)).astype(np.float32)
    my = (RC - rad * np.cos(src_ang)).astype(np.float32)
    warped = cv2.remap(clean, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    out = disc.copy()
    out[m] = warped[m]
    # smooth where the painted-out coins landed, so no pale flakes remain
    wh = cv2.remap(cv2.dilate(hole, np.ones((15, 15), np.uint8)), mx, my, cv2.INTER_LINEAR)
    wh = (wh > 0) & m
    soft = cv2.GaussianBlur(out, (0, 0), 10)
    a = cv2.GaussianBlur(wh.astype(np.float32), (0, 0), 6)[..., None]
    out = (out * (1 - a) + soft * a).astype(np.uint8)

    # pale flakes (left from the erased "0.01 TWA" label) → plain gold
    oh = cv2.cvtColor(out, cv2.COLOR_BGR2HSV)
    sat = oh[..., 1].astype(int)
    local = cv2.medianBlur(oh[..., 1], 41).astype(int)
    pale = (sat < local - 30) & (oh[..., 2] > 190) & m & (rad < RC - 30)
    pale = cv2.dilate(pale.astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
    out = cv2.inpaint(out, pale, 9, cv2.INPAINT_TELEA)
    a = cv2.GaussianBlur(pale.astype(np.float32) / 255, (0, 0), 5)[..., None]
    out = (out * (1 - a) + cv2.GaussianBlur(out, (0, 0), 8) * a).astype(np.uint8)

    # coins back in, upright, at the same distance from the hub, mid-wedge
    pcx, pcy = (bx0 + bx1) / 2, (by0 + by1) / 2
    r = float(np.hypot(pcx - RC, pcy - RC))
    mid = np.radians((g0 + g1) / 2)
    tx, ty = RC + r * np.sin(mid), RC - r * np.cos(mid)
    x0, y0 = int(round(tx - (bx1 - bx0) / 2)), int(round(ty - (by1 - by0) / 2))
    reg = out[y0:y0 + (by1 - by0), x0:x0 + (bx1 - bx0)].astype(np.float32)
    out[y0:y0 + (by1 - by0), x0:x0 + (bx1 - bx0)] = (reg * (1 - pa) + patch * pa).astype(np.uint8)

    # pink glow of the old gift wedge that spilled over the separators: paint out
    def dist_to_ray(deg):
        t = np.radians(deg)
        return np.abs((xx - RC) * -np.cos(t) - (yy - RC) * np.sin(t))
    oh = cv2.cvtColor(out, cv2.COLOR_BGR2HSV)
    pink = (oh[..., 0] >= 140) & (oh[..., 0] <= 175) & (oh[..., 1] > 90)
    near = ((dist_to_ray(g0) < 9) | (dist_to_ray(g1) < 9)) & (rad > HUB_R)
    band = (ang > g0 - 12) & (ang < g1 + 12)
    fix = (pink & near & band).astype(np.uint8) * 255
    fix = cv2.dilate(fix, np.ones((3, 3), np.uint8))
    out = cv2.inpaint(out, fix, 5, cv2.INPAINT_TELEA)
    return out


DISC_FINAL = gold_gift(recolor_empty(disc_from(ref_intl_disc)))
cv2.imwrite(os.path.join(OUT, 'wheel_disc.jpg'), DISC_FINAL, [cv2.IMWRITE_JPEG_QUALITY, 92])


# ── prize tiles for the result card (from the final disc) ──────────────────
TILES = {
    'hotel7': (627, 350, 64), 'twa1': (818, 413, 58), 'twa001': (882, 557, 56),
    'twa5': (862, 718, 56), 'tour3': (712, 826, 60), 'excursion': (527, 836, 60),
    'gift': (395, 772, 56), 'free_spin': (360, 530, 54), 'empty': (447, 393, 46),
}
D = RC * 2
_yy, _xx = np.mgrid[0:D, 0:D].astype(np.float32)
_ang = (np.degrees(np.arctan2(_xx - RC, -(_yy - RC))) + 360) % 360
for i, sid in enumerate(ORDER):
    tx, ty, hh = TILES[sid]
    cx, cy = tx - CX + RC, (ty - CY) * RX / RY + RC
    if sid == 'empty':
        # centre the tile exactly on the cross we drew (recolor_empty)
        cx, cy = 447 - CX + RC, (398 - CY) * RX / RY + RC
    x0, y0 = int(cx - hh), int(cy - hh)
    tile = DISC_FINAL[y0:y0 + 2 * hh, x0:x0 + 2 * hh].copy()
    a0, a1 = SEPS[i], SEPS[(i + 1) % len(SEPS)]
    ang = _ang[y0:y0 + 2 * hh, x0:x0 + 2 * hh]
    inside = ((ang - a0) % 360 > 1.6) & ((ang - a0) % 360 < ((a1 - a0) % 360) - 1.6)
    outside = (~inside).astype(np.uint8) * 255
    if outside.any():
        tile = cv2.inpaint(tile, dil(outside, 3, 2), 9, cv2.INPAINT_TELEA)
    tile = cv2.resize(tile, (hh * 4, hh * 4), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(tile, (0, 0), 2.0)
    tile = cv2.addWeighted(tile, 1.45, blur, -0.45, 0)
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


# ── the gap between the spinning disc and the gold rim ──────────────────
# The app draws the disc as an ellipse of RC × RC·RY/RX, a little smaller than
# the painted one (RX × RY), so a thin ring of the ORIGINAL wedges stayed
# visible round the edge (purple, pink, green… under the rim). Paint that ring
# as the rim's own inner shadow: dark warm brown, lighter towards the gold.
def close_rim_gap(img):
    out = img.astype(np.float32)
    yy, xx = np.mgrid[0:H0, 0:W0].astype(np.float32)
    a, b = RC - 1.5, (RC - 1.5) * RY / RX               # inside edge = the app's disc
    inner = np.sqrt(((xx - CX) / a) ** 2 + ((yy - CY) / b) ** 2)
    outer = np.sqrt(((xx - CX) / (RX + 4)) ** 2 + ((yy - CY) / (RY + 4)) ** 2)
    ring = (inner >= 1.0) & (outer < 1.0)
    # 0 at the disc edge → 1 at the rim
    t = np.clip((inner - 1.0) / ((RX + 4) / a - 1.0), 0, 1)
    dark = np.array([8, 18, 38], np.float32)            # BGR, deep brown
    warm = np.array([20, 70, 140], np.float32)          # BGR, burnt gold
    col = dark[None, None] * (1 - t[..., None] ** 2) + warm[None, None] * t[..., None] ** 2
    out[ring] = col[ring]
    # soften only the outer edge into the rim (the inner edge is under the disc)
    soft = cv2.GaussianBlur(out, (0, 0), 1.2)
    edge = ring & (t > 0.8)
    out[edge] = soft[edge]
    return np.clip(out, 0, 255).astype(np.uint8)


def clear_rim_pointer(img):
    """Alex, 11.11: the app draws its own outlined pointer, so the reference's
    pointer is taken out of the rim behind it. The rim is concentric bands,
    so each pixel under the old pointer is blended between the rim at the
    same radius just left and just right of it."""
    out = img.astype(np.float32)
    m = np.zeros((H0, W0), np.uint8)
    cv2.fillPoly(m, [np.array([[572, 214], [685, 214], [628, 334]], np.int32)], 255)
    m = cv2.dilate(m, np.ones((19, 19), np.uint8))     # its soft shadow too
    # Row by row, between the rim just left and just right of the pointer,
    # each sampled on the arc: near the top the rim's bands drop by
    # (x - CX)^2 / 2R, so the sample row is shifted by that much.
    fill = out.copy()
    R = 395.0
    ys, xs = np.where(m > 0)
    xl, xr = int(xs.min()) - 3, int(xs.max()) + 3
    for y in range(int(ys.min()), int(ys.max()) + 1):
        row = np.where(m[y] > 0)[0]
        if not len(row):
            continue
        xl, xr = int(row[0]) - 3, int(row[-1]) + 3   # this row's own edges: no seam
        for x in range(row[0], row[-1] + 1):
            k = (x - xl) / (xr - xl)
            def arc(xe):
                return y + ((xe - CX) ** 2 - (x - CX) ** 2) / (2 * R)
            yl, yr = arc(xl), arc(xr)
            pl = cv2.getRectSubPix(img, (1, 1), (float(xl), float(yl)))[0, 0].astype(np.float32)
            pr = cv2.getRectSubPix(img, (1, 1), (float(xr), float(yr)))[0, 0].astype(np.float32)
            fill[y, x] = pl * (1 - k) + pr * k
    a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.5)[..., None]
    out = out * (1 - a) + fill * a
    return np.clip(out, 0, 255).astype(np.uint8)


cv2.imwrite(os.path.join(OUT, 'wheel_bg.jpg'), extend(close_rim_gap(clear_rim_pointer(ref_bg))), [cv2.IMWRITE_JPEG_QUALITY, 88])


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


def outlined_pointer():
    """Alex, 11.11: the whole triangle (not just its tip) with a gold outline
    all round. Rounded triangle measured on the reference; the outline is a
    gold gradient ring with a thin dark edge so it reads on the rim and on
    the disc alike."""
    S = 4
    TRI = np.array([[581, 223], [676, 223], [628.5, 321]], np.float32)
    PAD, RING = 10, 5
    x0, y0 = int(TRI[:, 0].min()) - PAD, int(TRI[:, 1].min()) - PAD
    x1, y1 = int(TRI[:, 0].max()) + PAD, int(TRI[:, 1].max()) + PAD
    w, h = x1 - x0, y1 - y0

    def shape(grow):
        m = np.zeros((h * S, w * S), np.uint8)
        c = TRI.mean(0)
        pts = (TRI - [x0, y0])
        d = pts - (c - [x0, y0])
        pts = pts + d / np.linalg.norm(d, axis=1, keepdims=True) * grow * 1.6
        cv2.fillPoly(m, [(pts * S).astype(np.int32)], 255)
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13 * S, 13 * S))
        m = cv2.dilate(cv2.erode(m, k), k)                    # round the corners
        return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255

    inner = shape(0)
    outer = shape(RING)
    edge = shape(RING + 1.2)
    body = ref[y0:y1, x0:x1].astype(np.float32)
    yy = np.linspace(0, 1, h)[:, None, None]
    top, mid, bot = np.array([128, 228, 255]), np.array([10, 170, 250]), np.array([0, 105, 200])  # BGR
    gold = np.where(yy < 0.5, top + (mid - top) * (yy / 0.5), mid + (bot - mid) * ((yy - 0.5) / 0.5))
    gold = np.broadcast_to(gold, (h, w, 3)).astype(np.float32)
    dark = np.array([10, 60, 120], np.float32)
    img = dark * (edge - outer)[..., None] + gold * (outer - inner)[..., None] + body * inner[..., None]
    alpha = np.clip(edge, 0, 1)
    img = img / np.maximum(alpha[..., None], 1e-3)
    out = np.dstack([np.clip(img, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(OUT, 'wheel_pointer.png'), out)
    return (x0, y0, x1, y1)


pb = outlined_pointer()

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

# ── bulbs: the yellow lamps on the rim, in order round the wheel ───────────
yy, xx = np.mgrid[0:H0, 0:W0]
rr = np.sqrt(((xx - CX) / RX) ** 2 + ((yy - CY) / RY) ** 2)
ring = (rr > 1.02) & (rr < 1.17)
score = cv2.GaussianBlur(hsv[..., 2].astype(np.float32), (0, 0), 4)
bright = ((score > 235) & (hsv[..., 1] < 110) & ring).astype(np.uint8)
n, lab, stats, cent = cv2.connectedComponentsWithStats(bright)
cand = []
for i, c in enumerate(cent[1:], 1):
    if stats[i, 4] < 25:
        continue
    a = (np.degrees(np.arctan2(c[0] - CX, -(c[1] - CY) * RX / RY)) + 360) % 360
    if a < 8 or a > 352:          # the pointer's own highlight, not a lamp
        continue
    cand.append((a, stats[i, 4], float(c[0]), float(c[1])))
cand.sort()
bulbs = []
for a, area, x, y in cand:
    if bulbs and a - bulbs[-1][0] < 7:
        if area > bulbs[-1][1]:
            bulbs[-1] = (a, area, x, y)
        continue
    bulbs.append((a, area, x, y))
bulbs = [(round(x, 1), round(y, 1)) for a, area, x, y in bulbs]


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
    'titleBox': TITLE_BOX, 'subBox': SUB_BOX, 'titleLayer': TITLE_LAYER,
    'sectors': sectors, 'labels': labels, 'bulbs': bulbs,
}
with open(GEN, 'w') as f:
    f.write('// Generated by scripts/wheel-art/build.py — do not edit by hand.\n')
    f.write('// All coordinates are reference pixels (David\'s 1254×1254 artwork).\n')
    f.write('export const ART = ' + json.dumps(art, ensure_ascii=False, indent=2) + ' as const;\n')
print('bulbs', len(bulbs), 'sectors', [(s['id'], s['center'], s['width']) for s in sectors])
