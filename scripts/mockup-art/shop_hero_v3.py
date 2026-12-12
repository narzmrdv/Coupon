"""Bonus shop banner, Alex 12.11: the same card with a white gift box and a
blue ribbon (src3/bonus_hero_white_gift.png). The card is cut on its blue rim
(the picture sits on a light-blue backdrop, so cut2.py's white-backdrop cut
does not apply) and its baked-in Russian lines are painted out: the app draws
the title and subtitle live, in the user's language.
Writes assets/mockup/shop_hero_v3.png.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
im = cv2.imread(os.path.join(HERE, 'src3', 'bonus_hero_white_gift.png'))
H, W = im.shape[:2]

# the card's outer edge, read off its rim (see the commit for the zoomed corners)
X0, Y0, X1, Y1, R = 90, 103, 2083, 589, 152
SS = 4
mk = np.zeros((H * SS, W * SS), np.uint8)
cv2.rectangle(mk, ((X0 + R) * SS, Y0 * SS), ((X1 - R) * SS, Y1 * SS), 255, -1)
cv2.rectangle(mk, (X0 * SS, (Y0 + R) * SS), (X1 * SS, (Y1 - R) * SS), 255, -1)
for cx, cy in ((X0 + R, Y0 + R), (X1 - R, Y0 + R), (X0 + R, Y1 - R), (X1 - R, Y1 - R)):
    cv2.circle(mk, (cx * SS, cy * SS), R * SS, 255, -1)
alpha = cv2.resize(mk, (W, H), interpolation=cv2.INTER_AREA)

# the two lines of text: navy pixels inside their boxes, grown a little
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
navy = ((hsv[..., 2] < 175) & (hsv[..., 0] >= 105) & (hsv[..., 0] <= 130)).astype(np.uint8) * 255
txt = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in ((815, 200, 1855, 300), (925, 300, 1745, 368)):
    txt[y0:y1, x0:x1] = navy[y0:y1, x0:x1]
txt = cv2.dilate(txt, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
clean = cv2.inpaint(im, txt, 9, cv2.INPAINT_TELEA)
soft = cv2.GaussianBlur(clean, (0, 0), 6)
k = cv2.GaussianBlur(txt.astype(np.float32) / 255, (0, 0), 5)[..., None]
clean = (clean * (1 - k) + soft * k).astype(np.uint8)

rgba = np.dstack([clean, alpha])[Y0:Y1 + 1, X0:X1 + 1]
f = 1400 / rgba.shape[1]
rgba = cv2.resize(rgba, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(ROOT, 'assets', 'mockup', 'shop_hero_v3.png'), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
print('shop_hero_v3', rgba.shape[1], 'x', rgba.shape[0])
