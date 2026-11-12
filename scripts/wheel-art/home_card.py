"""
Home-screen wheel card with the real prizes in the wedges (David, 09.11:
"в самих слотах вывести рисунки, чтобы понимали какие призы").

    python3 scripts/wheel-art/home_card.py      (after build.py)

Takes the card art (assets/koleso.png: a tilted wheel on purple) and lays the
real disc (assets/wheel/wheel_disc.jpg: hotel, TWA coins, tour, excursion…)
into the wheel's inner ellipse with one affine warp, so it follows the tilt;
the card's own hub is put back on top. Writes assets/koleso_prizes.png.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
card = cv2.imread(os.path.join(ROOT, 'assets', 'koleso.png'), cv2.IMREAD_UNCHANGED)
disc = cv2.imread(os.path.join(ROOT, 'assets', 'wheel', 'wheel_disc_ru.jpg'))
# David, 11.11: the card stays the original one; its slots show the prizes of
# the game wheel (Alex's art). Icons cut from that disc: (x0, y0, x1, y1).
ICONS = {
    'empty': (338, 76, 408, 146), 'hotel7': (468, 52, 642, 152), 'twa1': (578, 262, 698, 348),
    'twa001': (552, 428, 668, 502), 'twa5': (412, 528, 522, 612), 'tour3': (228, 522, 378, 602),
    'excursion': (42, 422, 244, 500), 'gift': (58, 276, 182, 342), 'free_spin': (138, 76, 252, 162),
}
_t = open(os.path.join(ROOT, 'src', 'features', 'prize-wheel', 'model', 'art.generated.ts')).read()
import json as _json
_art = _json.loads(_t[_t.index('{'):_t.rindex('}') + 1])
SEPS_NEW = [(s_['center'] - s_['width'] / 2) % 360 for s_ in _art['sectors']]

# ── Alex 11.11: on the card every prize sits in the middle of its sector ────
# Each wedge is refilled with its own colours (sampled near its edges, by
# radius) and the prize picture (assets/wheel/prize_*.jpg) is laid upright
# in its centre with a soft round edge.
SEPS = [338.6, 24.3, 61.0, 96.7, 136.3, 179.9, 223.6, 264.5, 300.9]
ORDER = ['hotel7', 'twa1', 'twa001', 'twa5', 'tour3', 'excursion', 'gift', 'free_spin', 'empty']
HUB_R = 100


def centred(disc):
    D = disc.shape[0]
    RC = D / 2
    yy, xx = np.mgrid[0:D, 0:D].astype(np.float32)
    ang = (np.degrees(np.arctan2(xx - RC, -(yy - RC))) + 360) % 360
    rad = np.hypot(xx - RC, yy - RC)
    out = disc.copy()
    for i, sid in enumerate(ORDER):
        a0, a1 = SEPS[i], SEPS[(i + 1) % len(SEPS)]
        span = (a1 - a0) % 360
        rel = (ang - a0) % 360
        wedge = (rel < span) & (rad > HUB_R - 4) & (rad < RC + 10)
        edge = ((rel > 2.5) & (rel < 6)) | ((rel > span - 6) & (rel < span - 2.5))
        # colour by radius, from the strips along the wedge's own edges
        prof = np.zeros((int(RC) + 12, 3), np.float32)
        for r in range(HUB_R - 4, int(RC) + 12):
            sel = edge & (np.abs(rad - r) < 2)
            if sel.any():
                prof[r] = np.median(disc[sel], axis=0)
            else:
                prof[r] = prof[r - 1]
        if sid in ('hotel7', 'tour3', 'excursion'):
            # photo wedges: their edges hold the photo; carry the inner colour out
            k = int(RC * 0.42)
            for r in range(k, len(prof)):
                prof[r] = prof[k] * (1 - 0.25 * (r - k) / (len(prof) - k))
        prof = cv2.GaussianBlur(prof[None], (0, 0), 3)[0]
        # keep the separator lines and their glow from the art
        line = np.minimum(rel, span - rel) * np.pi / 180 * rad < 5
        fill = wedge & ~line
        ri = np.clip(rad.astype(int), 0, len(prof) - 1)
        out[fill] = prof[ri[fill]].astype(np.uint8)
        # the prize, upright, in the middle of the wedge
        x0_, y0_, x1_, y1_ = ICONS[sid]
        tile = disc_src[y0_:y1_, x0_:x1_]
        # Alex, 12.11: only «Крути ещё» is smaller, the rest keep their size
        tw = int(RC * (0.29 if sid == 'empty' else 0.5 if sid in ('hotel7', 'tour3', 'excursion') else 0.38))
        th = int(round(tw * (y1_ - y0_) / (x1_ - x0_)))
        tile = cv2.resize(tile, (tw, th), interpolation=cv2.INTER_AREA)
        mid = np.radians(a0 + span / 2)
        r = RC * 0.6
        cx, cy = RC + r * np.sin(mid), RC - r * np.cos(mid)
        x0, y0 = int(round(cx - tw / 2)), int(round(cy - th / 2))
        ty, tx = np.mgrid[0:th, 0:tw].astype(np.float32)
        d = np.hypot((tx - tw / 2) / (tw / 2), (ty - th / 2) / (th / 2))
        a = np.clip((1 - d) / 0.25, 0, 1)[..., None]
        reg = out[y0:y0 + th, x0:x0 + tw].astype(np.float32)
        out[y0:y0 + th, x0:x0 + tw] = (reg * (1 - a) + tile * a).astype(np.uint8)
    return out


disc_src = disc.copy()
SEPS = SEPS_NEW
disc = centred(disc)
H, W = card.shape[:2]
bgr = card[..., :3].copy()
hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
h, s, v = [hsv[..., i].astype(int) for i in range(3)]
orange = (h >= 8) & (h <= 24) & (s > 140) & (v > 170)

# ── inner edge of the orange rim: walk out from the hub, fit an ellipse ─────
CX0, CY0 = 1360, 440
pts = []
for a in np.linspace(0, 2 * np.pi, 360, endpoint=False):
    dx, dy = np.cos(a), np.sin(a)
    for r in range(150, 450):
        x, y = int(CX0 + dx * r), int(CY0 + dy * r)
        if not (0 <= x < W - 4 and 0 <= y < H - 4):
            break
        if orange[y, x] and orange[int(y + dy * 3), int(x + dx * 3)]:
            pts.append((x, y))
            break
P = np.array(pts, np.float32)
for _ in range(4):
    (ex, ey), (ea, eb), eang = cv2.fitEllipse(P)
    t = np.radians(eang)
    q = (P - [ex, ey]) @ np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
    k = np.hypot(q[:, 0] / (ea / 2), q[:, 1] / (eb / 2))  # 1 on the ellipse
    P = P[k > 0.985]  # old orange wedges stop the walk early: drop them
(ex, ey), (ea, eb), eang = cv2.fitEllipse(P)
th = np.radians(eang)
R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
SHRINK = 0.985  # stay just inside the rim


def ell(phi):
    return np.array([ex, ey]) + R @ np.array([ea / 2 * np.cos(phi), eb / 2 * np.sin(phi)]) * SHRINK


# the disc's top (hotel) goes under the card's pointer
POINTER = np.array([1420, 110])
phis = np.linspace(0, 2 * np.pi, 720, endpoint=False)
phi_top = phis[np.argmin([np.linalg.norm(ell(p) - POINTER) for p in phis])]
top = ell(phi_top)
c = np.array([ex, ey])
# keep the disc's handedness (top→right turns the same way on the card)
right = ell(phi_top + np.pi / 2)
if ((top - c)[0] * (right - c)[1] - (top - c)[1] * (right - c)[0]) < 0:
    right = ell(phi_top - np.pi / 2)

# the disc carries its own gold rim with lights; only the wedges go in, and
# they run a little past the fitted edge so they slide under the card's rim
D = disc.shape[0]
RC = D / 2
WEDGE = 0.90 * RC  # radius where the disc's own rim starts
GROW = 0.94        # wedges stop a bit short; the disc's own gold trim fills the rest
top_g, right_g = c + (top - c) * GROW, c + (right - c) * GROW
M = cv2.getAffineTransform(
    np.float32([[RC, RC], [RC, RC - WEDGE], [RC + WEDGE, RC]]),
    np.float32([c, top_g, right_g]),
)
warped = cv2.warpAffine(disc, M, (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)

mask = np.zeros((H, W), np.uint8)
cv2.ellipse(mask, ((ex, ey), (ea * SHRINK, eb * SHRINK), eang), 255, -1, cv2.LINE_AA)
mask = cv2.GaussianBlur(mask, (0, 0), 1.2).astype(np.float32)[..., None] / 255

# a touch of the card's lighting: darker towards the lower right, like the art
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
shade = 1 - 0.12 * np.clip(((xx - ex) + (yy - ey)) / (ea + eb) + 0.2, 0, 1)
warped = np.clip(warped.astype(np.float32) * shade[..., None], 0, 255)

out = bgr.astype(np.float32) * (1 - mask) + warped * mask

# put the card's own hub back on top
HUB_C, HUB_R = (1360, 428), 88
hub = np.zeros((H, W), np.uint8)
cv2.circle(hub, HUB_C, HUB_R, 255, -1, cv2.LINE_AA)
hub = cv2.GaussianBlur(hub, (0, 0), 2).astype(np.float32)[..., None] / 255
out = out * (1 - hub) + bgr.astype(np.float32) * hub

res = card.copy()
res[..., :3] = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(ROOT, 'assets', 'koleso_prizes.png'), res, [cv2.IMWRITE_PNG_COMPRESSION, 9])
print('ellipse', (round(ex), round(ey)), (round(ea), round(eb)), round(eang, 1))
