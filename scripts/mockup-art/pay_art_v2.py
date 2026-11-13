"""Payments empty state, David 13.11: «между "Добавить рассрочку" и картинкой
не нужно пустое расстояние, чтобы сливалось всё». The illustration is cut
from just under the button on his mockup down to the card, with wide soft
edges (wider at the sides), so its sky melts into the page instead of
standing as a pale rectangle.
Writes assets/mockup/pay_empty_art_v2.png.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
m = cv2.imread(os.path.join(HERE, 'src', 'payments_0711.jpg'))
X0, Y0, X1, Y1 = 0, 316, 591, 690  # under «Добавить рассрочку» .. the card's top
c = m[Y0:Y1, X0:X1]
h, w = c.shape[:2]


def ramp(n, f):
    t = np.clip(np.arange(n) / f, 0, 1)
    return t * t * (3 - 2 * t)


ax = np.minimum(ramp(w, 120), ramp(w, 120)[::-1])  # sides: the sky goes wide
ay = np.minimum(ramp(h, 34), ramp(h, 60)[::-1])     # top/bottom: just soft
a = (ax[None, :] * ay[:, None] * 255).astype(np.uint8)
out = cv2.resize(np.dstack([c, a]), None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)
cv2.imwrite(os.path.join(ROOT, 'assets', 'mockup', 'pay_empty_art_v2.png'), out,
            [cv2.IMWRITE_PNG_COMPRESSION, 9])
print('pay_empty_art_v2', out.shape[1], 'x', out.shape[0])
