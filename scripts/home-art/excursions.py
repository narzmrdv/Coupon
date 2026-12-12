"""
Fallback photos for TWA Market excursions (David, 09.11: "фотографии под
каждую экскурсию ... яркими сделайте"). The catalog comes from the server and
has no pictures yet; the app matches each item to a theme by its name
(src/features/twa-rewards/model/excursionPhotos.ts) and shows this photo until
the manager uploads one in the admin (imageUrl always wins).

    python3 scripts/home-art/excursions.py

Photos: Unsplash, free licence (https://unsplash.com/license), downloaded by id.
A touch more saturation and contrast, so they read "bright" as asked.
"""
import os
import urllib.request

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'excursions')
CACHE = os.path.join(HERE, 'src', 'excursions')
os.makedirs(OUT, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)

THEMES = {
    'reef': '1583212292454-1fe6229603b7',        # glass-bottom boat, snorkelling
    'ras_mohammed': '1505142468610-359e7d316be0',
    'canyon': '1547234935-80c7145ec969',          # Sinai canyons, oasis, buggy
    'diving': '1544551763-46a013bb70d5',
    'dolphins': '1607153333879-c174d265f1d2',
    'boats_bay': '1506929562872-bb421503ef21',    # Discovery 5-in-1, island trips
    'rafting': '1530866495561-507c9faab2ed',
    'yacht': '1567899378494-47b22a2ae96a',
    'underwater': '1530053969600-caed2596d242',   # bathyscaphe
    'desert': '1542401886-65d6c61db217',          # quads, safari
    'parasailing': '1505228395891-9a51e7e86bf6',  # aerial sea
    'island': '1500514966906-fe245eea9344',       # Tiran
    'maldives': '1540202404-a2f29016b523',
    'aquapark': '1540541338287-41700207dee6',
    'aquarium': '1535591273668-578e31182c4f',
    'coral': '1546026423-cc4642628d2b',
    'pyramids': '1553913861-c0fddf2619ee',
    'ancient': '1568322445389-f64ac2515020',      # Luxor
    'paradise': '1516815231560-8f41ec531527',
    'premium': '1590523741831-ab7e8b8f9c7f',
    'sunset': '1507525428034-b723cf961d3e',       # El Gouna sunset
}

W, H = 720, 480
for theme, pid in THEMES.items():
    src = os.path.join(CACHE, f'unsplash-{pid}.jpg')
    if not os.path.exists(src):
        urllib.request.urlretrieve(f'https://images.unsplash.com/photo-{pid}?w=1200&q=85', src)
    im = cv2.imread(src)
    h, w = im.shape[:2]
    # cover-crop to 3:2 around the centre
    if w / h > W / H:
        nw = int(h * W / H)
        im = im[:, (w - nw) // 2:(w - nw) // 2 + nw]
    else:
        nh = int(w * H / W)
        im = im[(h - nh) // 2:(h - nh) // 2 + nh]
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.18, 0, 255)
    hsv[..., 2] = np.clip((hsv[..., 2] - 128) * 1.06 + 132, 0, 255)
    im = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    cv2.imwrite(os.path.join(OUT, f'{theme}.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 78])
print('ok', len(THEMES))
