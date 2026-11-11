"""
Alex's high-quality wheel (11.11, source2/screen-{ru,uk,en}.png) replaces
ONLY the spinning disc; background, title, rim, lamps, hub, pointer and
button stay the ones built by build.py (Alex: "просто заменить колесо").

    python3 scripts/wheel-art/build.py && python3 scripts/wheel-art/build2.py

Writes wheel_disc_<lang>.jpg in build.py's disc frame (744 px, radius 372,
un-squashed) and sets the sectors of the new disc + bakedLabels in
art.generated.ts; everything else there is build.py's.
"""
import json
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'wheel')
GEN = os.path.join(ROOT, 'src', 'features', 'prize-wheel', 'model', 'art.generated.ts')
SRC = os.path.join(HERE, 'source2')

_t = open(GEN).read()
ART = json.loads(_t[_t.index('{'):_t.rindex('}') + 1])
RC = ART['discR']                     # 372: disc radius in the old frame
EDGE_FRAC = RC / ART['rx']            # old disc cut sits this far towards the edge

# new art geometry (ellipse fit of the disc edge on screen-ru, 942 px wide)
NX, NY = 469.4, 764.3
NRX, NRY = 395.5, 381.6
SQ = NRY / NRX
SEPS_SCREEN = [19.9, 62.6, 99.0, 137.0, 175.7, 219.8, 260.1, 297.1, 337.6]
ORDER = ['hotel7', 'twa1', 'twa001', 'twa5', 'tour3', 'excursion', 'gift', 'free_spin', 'empty']


def unsquash(a):
    t = np.radians(a)
    return float((np.degrees(np.arctan2(np.sin(t), np.cos(t) / SQ)) + 360) % 360)


SEPS = [unsquash(a) for a in SEPS_SCREEN]


def load(lang):
    im = cv2.imread(os.path.join(SRC, f'screen-{lang}.png'))
    if im.shape[1] != 942:
        im = cv2.resize(im, (942, int(round(im.shape[0] * 942 / im.shape[1]))), interpolation=cv2.INTER_AREA)
    return im


D = int(RC * 2)
R_SRC = NRX * EDGE_FRAC               # new-art radius that maps to the old disc edge
yy, xx = np.mgrid[0:D, 0:D].astype(np.float32)
ang = (np.degrees(np.arctan2(xx - RC, -(yy - RC))) + 360) % 360
rad = np.hypot(xx - RC, yy - RC)


def sample(img, a_deg, r):
    """Pixel of the new art at un-squashed polar (angle, radius in disc px)."""
    t = np.radians(a_deg)
    k = R_SRC / RC
    mx = (NX + np.sin(t) * r * k).astype(np.float32)
    my = (NY - np.cos(t) * r * k * SQ).astype(np.float32)
    return cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def disc(img):
    out = sample(img, ang, rad)
    # the pointer of the new art covers the top of the white "Крути ещё"
    # wedge: replace that area with the same wedge a little to each side
    # (same radius, so the white keeps its shading); feathered edge
    a = np.minimum(ang, 360 - ang)            # distance from 12 o'clock
    # the pointer: gold/orange pixels near 12 o'clock over the white wedge
    # (the blue arrow and the cream wedge are left alone)
    hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV).astype(int)
    gold = (hsv[..., 0] >= 8) & (hsv[..., 0] <= 34) & (hsv[..., 1] > 110) & (hsv[..., 2] > 110)
    # ...and the pointer's soft shadow: cream pixels darker than the wedge
    blue = (hsv[..., 0] >= 90) & (hsv[..., 0] <= 130) & (hsv[..., 1] > 80)
    v = hsv[..., 2].astype(np.float32)
    blue = cv2.dilate(blue.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    shade = (v < cv2.blur(v, (41, 41)) - 4) | (hsv[..., 1] > 45)
    m = (gold | shade) & ~blue & (((a < 9) & (rad > RC * 0.84)) | ((a < 15) & (rad > RC * 0.9)))
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
    m = cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)[..., None]
    # fill: the white wedge's own colour at that radius, taken from the strips
    # 11-17 deg either side (clear of the pointer, inside the wedge)
    sa = (ang + 180) % 360 - 180
    band = (np.abs(sa) > 11) & (np.abs(sa) < 17)
    prof = np.zeros((RC + 2, 3), np.float32)
    ri = np.clip(rad.astype(int), 0, RC + 1)
    for r in range(int(RC * 0.8), RC + 2):
        sel = band & (ri == r)
        prof[r] = np.median(out[sel], axis=0) if sel.any() else prof[r - 1]
    prof = cv2.GaussianBlur(prof[None], (0, 0), 1.5)[0]
    side = prof[ri]
    rng = np.random.default_rng(3)
    side = side + rng.normal(0, 1.2, side.shape).astype(np.float32)   # keep a hint of grain
    # inside the wedge the pointer area is inpainted from its own neighbours
    # (right tone); the band profile only serves the rim end below
    # tone-match the wedge colour to the pixels around the hole (normalised
    # convolution over clean cream only: no blue from the arrow bleeds in)
    clean = ((m[..., 0] < 0.02) & ~blue & (np.abs(sa) < 19)).astype(np.float32)
    diff = (out.astype(np.float32) - side) * clean[..., None]
    num = cv2.GaussianBlur(diff, (0, 0), 10)
    den = cv2.GaussianBlur(clean, (0, 0), 10)[..., None] + 1e-4
    filled = side + num / den
    res = np.clip(out * (1 - m) + filled * m, 0, 255).astype(np.float32)

    # The app keeps the old pointer, which reaches ~20 px deeper than the new
    # art's: move the "Крути ещё" icon and words 36 px towards the hub so the
    # arrow stays clear of it. The wedge is plain cream near its edges, so
    # only the middle moves; the rim end is refilled with the wedge colour.
    SHIFT = 36
    t = np.clip((rad - 115) / 50, 0, 1)
    rs = rad + SHIFT * t * t * (3 - 2 * t)
    mx = (RC + np.sin(np.radians(ang)) * rs).astype(np.float32)
    my = (RC - np.cos(np.radians(ang)) * rs).astype(np.float32)
    moved = cv2.remap(res, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    top = np.clip((rad - (RC - SHIFT - 14)) / 14, 0, 1)[..., None]
    moved = moved * (1 - top) + side * top
    w = np.clip((17.5 - np.abs(sa)) / 3, 0, 1)[..., None]
    res = res * (1 - w) + moved * w
    return np.clip(res, 0, 255).astype(np.uint8)


for lang in ('ru', 'uk', 'en'):
    cv2.imwrite(os.path.join(OUT, f'wheel_disc_{lang}.jpg'), disc(load(lang)), [cv2.IMWRITE_JPEG_QUALITY, 92])

secs = []
for i, sid in enumerate(ORDER):
    a0, a1 = SEPS[i], SEPS[(i + 1) % len(SEPS)]
    w = (a1 - a0) % 360
    secs.append({'id': sid, 'center': round((a0 + w / 2) % 360, 2), 'width': round(w, 2)})
ART['sectors'] = secs
ART['bakedLabels'] = True
open(GEN, 'w').write(
    '// Generated by scripts/wheel-art/build.py + build2.py — do not edit by hand.\n'
    '// All coordinates are reference pixels (David\'s 1254×1254 artwork).\n'
    'export const ART = ' + json.dumps(ART, indent=2, ensure_ascii=False) + ' as const;\n'
)
print('ok', [(s['id'], s['center']) for s in secs])
