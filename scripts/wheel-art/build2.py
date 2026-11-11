"""
Wheel screen from Alex's high-quality art (11.11): source2/screen-{ru,uk,en}.png
(our own wheel screen redrawn; the wedge labels are drawn into the art in
each language). Run after build.py:  python3 scripts/wheel-art/build2.py

Everything is mapped into the old reference frame (1254 px artwork), so the
app keeps its layout code: one similarity transform puts the new wheel where
the old one was. Writes:
  wheel_bg.jpg            scene + rim + lamps, UI (back, balance, gift, ticker) painted out
  title_<lang>.png        title sign per language (opaque cut, soft edges)
  wheel_disc_<lang>.jpg   spinning disc with that language's labels, un-squashed
  wheel_hub.png  wheel_pointer.png  wheel_button.png (text painted out)
and updates art.generated.ts (geometry, sectors, lamps, layer boxes).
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

ru = cv2.imread(os.path.join(SRC, 'screen-ru.png'))
H, W = ru.shape[:2]


def load(lang):
    im = cv2.imread(os.path.join(SRC, f'screen-{lang}.png'))
    if im.shape[:2] != (H, W):  # uk/en came 4% larger: same picture, scaled
        im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    return im


SCREENS = {'ru': ru, 'uk': load('uk'), 'en': load('en')}

# ── geometry measured on screen-ru (ellipse fit of the disc edge) ──────────
NX, NY = 469.4, 764.3       # disc centre
NRX, NRY = 395.5, 381.6     # disc edge radii (slight perspective squash)
SQ = NRY / NRX
HUB_C, HUB_R = (469.5, 766.5), 93
# separators, degrees clockwise from 12 o'clock, measured on screen (squashed)
SEPS_SCREEN = [19.9, 62.6, 99.0, 137.0, 175.7, 219.8, 260.1, 297.1, 337.6]
ORDER = ['hotel7', 'twa1', 'twa001', 'twa5', 'tour3', 'excursion', 'gift', 'free_spin', 'empty']

# old frame (art.generated.ts): the wheel there is at CX, CY with radius RX
_t = open(GEN).read()
OLD = json.loads(_t[_t.index('{'):_t.rindex('}') + 1])
CX, CY = OLD['center']
K = OLD['rx'] / NRX                 # new px → old px


def to_old(x, y):
    return CX + (x - NX) * K, CY + (y - NY) * K


def box_old(x0, y0, x1, y1):
    a, b = to_old(x0, y0)
    c, d = to_old(x1, y1)
    return [round(a, 1), round(b, 1), round(c, 1), round(d, 1)]


def unsquash(a):
    t = np.radians(a)
    return float((np.degrees(np.arctan2(np.sin(t), np.cos(t) / SQ)) + 360) % 360)


SEPS = [unsquash(a) for a in SEPS_SCREEN]

# ── pointer: rounded triangle over the rim, its tip reaches into the disc ──
PTR = np.array([[427, 333], [526, 333], [477, 430]], np.float32)


def pointer_mask(shape, grow=0):
    S = 4
    m = np.zeros((shape[0] * S, shape[1] * S), np.uint8)
    c = PTR.mean(0)
    pts = ((PTR - c) * (1 + grow / 50) + c) * S
    cv2.fillPoly(m, [pts.astype(np.int32)], 255)
    r = 9 * S  # round the corners
    m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))
    return cv2.resize(m, (shape[1], shape[0]), interpolation=cv2.INTER_AREA)


# ── disc per language ───────────────────────────────────────────────────────
DISC_R = 397                     # px in new space; a touch past the edge
D = DISC_R * 2


def disc(img):
    ptr = pointer_mask(img.shape, grow=4)
    hub = np.zeros(img.shape[:2], np.uint8)
    clean = cv2.inpaint(img, ptr, 7, cv2.INPAINT_TELEA)
    yy, xx = np.mgrid[0:D, 0:D].astype(np.float32)
    mx = NX + (xx - DISC_R)
    my = NY + (yy - DISC_R) * SQ
    return cv2.remap(clean, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


for lang, img in SCREENS.items():
    cv2.imwrite(os.path.join(OUT, f'wheel_disc_{lang}.jpg'), disc(img), [cv2.IMWRITE_JPEG_QUALITY, 90])

# ── title per language: opaque cut with feathered edge ─────────────────────
T0, T1 = (40, 100), (935, 372)   # x0,y0 / x1,y1 around crown, stars, board
tm = np.zeros((H, W), np.float32)
cv2.rectangle(tm, (T0[0] + 14, T0[1] + 14), (T1[0] - 14, T1[1] - 14), 1, -1)
tm = cv2.GaussianBlur(tm, (0, 0), 7)
tm[pointer_mask((H, W), grow=2) > 0] = 0      # the pointer sits over the board
for lang, img in SCREENS.items():
    crop = img[T0[1]:T1[1], T0[0]:T1[0]]
    a = (tm[T0[1]:T1[1], T0[0]:T1[0]] * 255).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, f'title_{lang}.png'), np.dstack([crop, a]), [cv2.IMWRITE_PNG_COMPRESSION, 9])

# ── background: ru screen, UI painted out, extended up and down ────────────
bg = ru.copy()
UI = [(36, 16, 150, 128), (306, 14, 636, 132), (794, 16, 910, 128)]   # back, balance, gift
m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in UI:
    m[y0:y1, x0:x1] = 255
bg = cv2.inpaint(bg, m, 15, cv2.INPAINT_TELEA)
soft = cv2.GaussianBlur(bg, (0, 0), 14)
a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 8)[..., None]
bg = (bg * (1 - a) + soft * a).astype(np.uint8)
BOTTOM = 1366                    # ticker starts below; extend the floor instead
bg = bg[:BOTTOM]
TOP_EXT, BOT_EXT = 420, 820      # new px
top = cv2.GaussianBlur(cv2.flip(bg[:TOP_EXT], 0), (0, 0), 10)
strip = bg[1350:BOTTOM]  # floor under the button
bot = cv2.resize(strip, (W, BOT_EXT), interpolation=cv2.INTER_LINEAR)
bot = cv2.GaussianBlur(bot, (0, 0), 6)
full = np.vstack([top, bg, bot])
# soften the joins
for j in (TOP_EXT, TOP_EXT + BOTTOM):
    band = full[j - 20:j + 20]
    full[j - 20:j + 20] = cv2.GaussianBlur(band, (0, 0), 6)
cv2.imwrite(os.path.join(OUT, 'wheel_bg.jpg'), full, [cv2.IMWRITE_JPEG_QUALITY, 88])

# ── hub, pointer, button ────────────────────────────────────────────────────
def rgba(img, box, alpha):
    x0, y0, x1, y1 = box
    return np.dstack([img[y0:y1, x0:x1], alpha[y0:y1, x0:x1]])


hb = (int(HUB_C[0] - HUB_R - 6), int(HUB_C[1] - HUB_R - 6), int(HUB_C[0] + HUB_R + 7), int(HUB_C[1] + HUB_R + 7))
ha = np.zeros((H * 4, W * 4), np.uint8)
cv2.circle(ha, (int(HUB_C[0] * 4), int(HUB_C[1] * 4)), (HUB_R + 3) * 4, 255, -1)
ha = cv2.resize(ha, (W, H), interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(OUT, 'wheel_hub.png'), rgba(ru, hb, ha))

pa = pointer_mask((H, W), grow=3)
pb = (420, 326, 534, 438)
cv2.imwrite(os.path.join(OUT, 'wheel_pointer.png'), rgba(ru, pb, pa))

BB = (150, 1155, 796, 1347)      # whole pill
TXT = (230, 1172, 715, 1322)     # "КРУТИТЬ / 0.01 TWA" + coin
btn = ru.copy()
tmask = np.zeros((H, W), np.uint8)
tmask[TXT[1]:TXT[3], TXT[0]:TXT[2]] = 255
btn = cv2.inpaint(btn, tmask, 9, cv2.INPAINT_TELEA)
sm = cv2.GaussianBlur(btn, (0, 0), 18)
ta = cv2.GaussianBlur(tmask.astype(np.float32) / 255, (0, 0), 10)[..., None]
btn = (btn * (1 - ta) + sm * ta).astype(np.uint8)
ba = np.zeros((H * 4, W * 4), np.uint8)
x0, y0, x1, y1 = [v * 4 for v in BB]
r = (y1 - y0) // 2
cv2.rectangle(ba, (x0 + r, y0), (x1 - r, y1), 255, -1)
cv2.circle(ba, (x0 + r, y0 + r), r, 255, -1)
cv2.circle(ba, (x1 - r, y0 + r), r, 255, -1)
ba = cv2.resize(ba, (W, H), interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(OUT, 'wheel_button.png'), rgba(btn, BB, ba))

# ── lamps: bright spots on the rim ring ─────────────────────────────────────
g = cv2.cvtColor(ru, cv2.COLOR_BGR2GRAY)
yy, xx = np.mgrid[0:H, 0:W]
ring = np.hypot((xx - NX) / NRX, (yy - NY) / NRY)
cand = ((ring > 1.02) & (ring < 1.12) & (g > 245)).astype(np.uint8)
n, lab, st, cent = cv2.connectedComponentsWithStats(cand)
bulbs = []
for i in range(1, n):
    if st[i, 4] >= 25:
        bulbs.append(to_old(*cent[i]))
bulbs = [[round(x, 1), round(y, 1)] for x, y in sorted(bulbs, key=lambda p: np.arctan2(p[0] - CX, -(p[1] - CY)) % (2 * np.pi))]

# ── art.generated.ts ────────────────────────────────────────────────────────
art = dict(OLD)
art['ry'] = round(NRY * K, 1)
art['discR'] = round(DISC_R * K, 1)
art['bakedLabels'] = True
art['hubBox'] = box_old(*hb)
art['pointerBox'] = box_old(*pb)
art['buttonBox'] = box_old(*BB)
art['titleLayer'] = box_old(T0[0], T0[1], T1[0], T1[1])
bx0, by0 = to_old(0, -TOP_EXT)
art['bg'] = {'x0': round(bx0, 1), 'w': round(W * K, 1), 'topExt': round(-by0, 1),
             'botExt': 0, 'h': round(full.shape[0] * K, 1)}
secs = []
for i, sid in enumerate(ORDER):
    a0, a1 = SEPS[i], SEPS[(i + 1) % len(SEPS)]
    w = (a1 - a0) % 360
    secs.append({'id': sid, 'center': round((a0 + w / 2) % 360, 2), 'width': round(w, 2)})
art['sectors'] = secs
if len(bulbs) >= 12:
    art['bulbs'] = bulbs
open(GEN, 'w').write(
    '// Generated by scripts/wheel-art/build.py + build2.py — do not edit by hand.\n'
    '// All coordinates are reference pixels (the 1254 px artwork frame).\n'
    'export const ART = ' + json.dumps(art, indent=2, ensure_ascii=False) + ' as const;\n'
)
print('k', round(K, 4), 'sectors', [(s['id'], s['center'], s['width']) for s in secs])
print('bulbs', len(bulbs), 'bg', art['bg'], 'btn', art['buttonBox'])
