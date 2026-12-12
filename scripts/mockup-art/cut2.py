"""
Alex's high-quality card art (11.11, src2/): the card cut off its white
backdrop with its own rounded edge as alpha. Text is drawn in the app.
Run: python3 scripts/mockup-art/cut2.py
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'mockup')


def cut(name, out, max_w=1400):
    im = cv2.imread(os.path.join(HERE, 'src2', name))
    h, w = im.shape[:2]
    # outside = near-white connected to the corners
    white = (im.min(2) > 236).astype(np.uint8) * 255
    ff = white.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for x, y in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if ff[y, x] == 255:
            cv2.floodFill(ff, mask, (x, y), 128)
    outside = (ff == 128).astype(np.uint8)
    inside = 1 - outside
    inside = cv2.morphologyEx(inside, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(inside)
    big = 1 + int(np.argmax(st[1:, 4]))
    inside = (lab == big).astype(np.uint8)
    # pull the edge 4 px inwards: the outermost pixels are mixed with the white
    # backdrop and showed as pale corners under the card (Alex, 11.11)
    inside = cv2.erode(inside, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    ys, xs = np.where(inside)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    a = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 1.0)
    rgba = np.dstack([im, (a * 255).astype(np.uint8)])[y0:y1, x0:x1]
    if rgba.shape[1] > max_w:
        f = max_w / rgba.shape[1]
        rgba = cv2.resize(rgba, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, out), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(out, rgba.shape[1], 'x', rgba.shape[0])


cut('market.png', 'market_v2.png')
cut('bonus_hero.png', 'shop_hero_v2.png')
cut('install_hero.png', 'install_hero_v2.png')
cut('wheel_card.png', 'wheel_card_v2.png')


# ── installment hero: the three round icons are cut out and the bottom strip
# cleared, so the app can lay icons + captions out with room to read (Alex,
# 11.11: at phone width the art leaves ~40 pt per caption between dividers).
def installment_parts():
    im = cv2.imread(os.path.join(OUT, 'install_hero_v2.png'), cv2.IMREAD_UNCHANGED)
    rgb, a = im[..., :3].copy(), im[..., 3]
    ICONS = {'cal': (195.5, 546.5), 'pct': (596.5, 545.5), 'bolt': (1010.5, 543.5)}
    R = 70
    hole = np.zeros(a.shape, np.uint8)
    for name, (cx, cy) in ICONS.items():
        x0, y0 = int(cx - R), int(cy - R)
        crop = rgb[y0:y0 + 2 * R, x0:x0 + 2 * R]
        S = 4
        m = np.zeros((2 * R * S, 2 * R * S), np.uint8)
        cv2.circle(m, (R * S, R * S), 62 * S, 255, -1)
        m = cv2.resize(m, (2 * R, 2 * R), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(OUT, f'install_icon_{name}.png'), np.dstack([crop, m]),
                    [cv2.IMWRITE_PNG_COMPRESSION, 9])
        cv2.circle(hole, (int(cx), int(cy)), 74, 255, -1)
    for x, y0, y1 in ((470, 500, 596), (877, 474, 596)):
        hole[y0:y1, x - 6:x + 7] = 255
    clean = cv2.inpaint(rgb, hole, 15, cv2.INPAINT_TELEA)
    soft = cv2.GaussianBlur(clean, (0, 0), 9)
    k = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 7)[..., None]
    clean = (clean * (1 - k) + soft * k).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, 'install_hero_v2_clean.png'), np.dstack([clean, a]),
                [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print('installment parts')


installment_parts()
