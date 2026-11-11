"""Bonus shop background (David, 11.11): «задний план белый и море внизу».
The sea and the sand of a real Red Sea beach sit at the bottom of the screen
and dissolve into the white above, as in his mockup shop_0911.

Source: src3/makadi_bay.jpg - "Red sea coast, Makadi bay", Dirgela, CC0,
https://commons.wikimedia.org/wiki/File:Red_sea_coast,_Makadi_bay.jpg
Writes assets/mockup/shop_beach.jpg.
"""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'excursion-art'))
src = open(os.path.join(ROOT, 'scripts', 'excursion-art', 'real_photos.py')).read()
ns = {}
exec('import os\nfrom PIL import Image, ImageEnhance\n' + src[src.index('def grade'):src.index('\n\nCRED')], ns)

im = Image.open(os.path.join(HERE, 'src3', 'makadi_bay.jpg')).convert('RGB')
W, H = im.size
top = int(H * 0.43)  # a little sky above the horizon, then sea and sand
im = im.crop((0, top, W, H))
# the sea gets the vivid grade; the sand stays pale (only blue hues are pushed)
import cv2
hsv = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2HSV).astype(np.float32)
hh = hsv[..., 0] * 2
cool = np.clip(1 - np.abs(hh - 200) / 45, 0, 1)
hsv[..., 0] = hsv[..., 0] - 9 * cool                 # deep blue -> Red Sea turquoise
hsv[..., 1] = np.clip(hsv[..., 1] * (1 + 0.7 * cool), 0, 255)
hsv[..., 2] = np.clip(hsv[..., 2] * (1 + 0.22 * cool), 0, 255)
im = Image.fromarray(cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB))
a = np.asarray(im).astype(np.float32)
a = a * 0.8 + 255 * 0.2                           # airy, a background not a photo
h = a.shape[0]
t = np.clip(np.arange(h) / (h * 0.62), 0, 1)      # 0 at the top edge, 1 from 62% down
t = (t * t * (3 - 2 * t))[:, None, None]           # smoothstep
a = a * t + 255 * (1 - t)
Image.fromarray(a.astype(np.uint8)).save(os.path.join(ROOT, 'assets', 'mockup', 'shop_beach.jpg'), quality=84)
print(im.size)
