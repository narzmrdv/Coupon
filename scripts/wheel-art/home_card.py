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
disc = cv2.imread(os.path.join(ROOT, 'assets', 'wheel', 'wheel_disc.jpg'))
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
