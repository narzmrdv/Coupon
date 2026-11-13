"""Payment screens, David 12.11 (night): «низ голубее» - the blue waves at the
bottom of his payments mockup (payments_0711.jpg), cut as one strip (nothing
of the UI lies on them), doubled in size and faded in at the top.
Writes assets/mockup/pay_waves.png.
"""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
m = cv2.imread(os.path.join(HERE, 'src', 'payments_0711.jpg'))
strip = m[962:1121]  # under the empty-state card, above the tab bar
strip = cv2.resize(strip, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)
strip = cv2.GaussianBlur(strip, (0, 0), 0.8)  # soften the JPEG blocks of the source
h = strip.shape[0]
a = np.clip(np.arange(h) / (h * 0.22), 0, 1)
a = (a * a * (3 - 2 * a) * 255).astype(np.uint8)[:, None].repeat(strip.shape[1], 1)
cv2.imwrite(os.path.join(ROOT, 'assets', 'mockup', 'pay_waves.png'), np.dstack([strip, a]),
            [cv2.IMWRITE_PNG_COMPRESSION, 9])
print('pay_waves', strip.shape[1], 'x', h)
