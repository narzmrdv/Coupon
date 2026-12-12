"""
Real, free-licensed photos for every TWA Market excursion (Alex, 11.11: the
excursion's own subject in the frame, real places, no repeats, bright).

Sources: Wikimedia Commons (licence and author per file in CREDITS.md) and
Unsplash (Unsplash License). Run: python3 scripts/excursion-art/real_photos.py
Writes assets/excursions/item_<id>.jpg (720×480) and the id → photo map.
"""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'excursions')
UA = {'User-Agent': 'TWAPreviewBot/1.0 (https://2brolab.com)'}

# catalog id → (Commons file title | unsplash:<photo id>)
PICKS = json.load(open(os.path.join(HERE, 'picks.json')))


def get(url):
    for i in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(40 * (i + 1))
    raise RuntimeError('rate limited: ' + url)


META = json.load(open(os.path.join(HERE, 'commons_meta.json')))


def commons(title):
    if title in META:  # thumbnail URL + credit saved at search time
        return META[title]['thumb'], META[title]['credit']
    p = {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'imageinfo',
         'iiprop': 'url|extmetadata', 'iiurlwidth': 1280}
    d = json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)))
    ii = next(iter(d['query']['pages'].values()))['imageinfo'][0]
    md = ii.get('extmetadata', {})
    artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()
    lic = md.get('LicenseShortName', {}).get('value', '')
    return ii['thumburl'], f"{artist or 'unknown'}, {lic}, {ii['descriptionurl']}"


def save(item_id, data):
    im = Image.open(io.BytesIO(data)).convert('RGB')
    w, h = im.size
    tw, th = 720, 480
    if w / h > tw / th:
        nw = int(h * tw / th)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * th / tw)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((tw, th), Image.LANCZOS)
    grade(im).save(os.path.join(OUT, f'item_{item_id}.jpg'), quality=86)


# Targets measured on the excursion pictures of David's shop mockup
# (shop_0911): mean lightness 66, highlights at 96, mean chroma 50.
# Our real photos measured 54 / 86 / 34 - "ярко и четко" means closing that.
TARGET_L, TARGET_P97, TARGET_CHROMA = 66.0, 96.5, 50.0


def _render(rgb, gamma, k, top):
    import cv2
    import numpy as np
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255
    a, b = lab[..., 1] - 128, lab[..., 2] - 128
    # levels: highlights to near white, shadows keep their depth
    lo, hi = np.percentile(L, 1.5), np.percentile(L, 97)
    L = np.clip((L - lo) / max(hi - lo, 1) * (top - 3) + 3, 0, 100)
    L = 100 * np.power(L / 100, gamma)
    # local contrast ("четко")
    cl = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(6, 6))
    L8 = cl.apply(np.clip(L * 2.55, 0, 255).astype(np.uint8)).astype(np.float32) / 2.55
    L = 0.55 * L + 0.45 * L8
    # colour: deep blue sits near -75 deg; violet/magenta (-50..0) is not
    # pushed, or blue water turns purple
    c = np.hypot(a, b)
    hue = np.degrees(np.arctan2(b, a))
    violet = np.clip(1 - np.abs(hue + 25) / 30, 0, 1)
    gain = 1 + (k - 1) * (1 - 0.8 * violet) / (1 + (c / 45) ** 2)  # vibrance: strong colours stay put
    a, b = a * gain, b * gain
    # sea and sky toward Red Sea turquoise
    blue = np.clip(1 - np.abs(hue + 70) / 40, 0, 1)
    ang = np.radians(-10 * blue)
    a, b = a * np.cos(ang) - b * np.sin(ang), a * np.sin(ang) + b * np.cos(ang)
    lab = np.dstack([np.clip(L * 2.55, 0, 255), np.clip(a + 128, 0, 255), np.clip(b + 128, 0, 255)])
    return cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2RGB)


def measure(rgb):
    import cv2
    import numpy as np
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    return lab[..., 0].mean() * 100 / 255, np.hypot(lab[..., 1] - 128, lab[..., 2] - 128).mean()


def grade(im):
    """David/Alex, 12.11: «идентично скринам» - every photo is brought to the
    numbers measured on his mockup pictures: mean lightness 66, highlights 96,
    mean chroma 50. Render, measure, correct, repeat - so a dull photo gets
    pushed harder than an already bright one, and each lands on the target.
    Then edges are crisped."""
    import numpy as np
    from PIL import ImageFilter
    rgb = np.asarray(im.convert('RGB'))
    gamma, k = 0.8, 1.6
    for _ in range(8):
        out = _render(rgb, gamma, k, TARGET_P97)
        L, C = measure(out)
        if abs(L - TARGET_L) < 0.8 and abs(C - TARGET_CHROMA) < 1.5:
            break
        gamma = float(np.clip(gamma * np.log(TARGET_L / 100) / np.log(max(L, 5) / 100), 0.35, 1.2))
        k = float(np.clip(k * (TARGET_CHROMA / max(C, 5)) ** 1.3, 1.0, 3.4))
    im = Image.fromarray(out)
    return im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=80, threshold=2))

CRED = os.path.join(HERE, 'credits.json')
cred = json.load(open(CRED)) if os.path.exists(CRED) else {}
only = set(sys.argv[1:])
for item_id, src in PICKS.items():
    if only and item_id not in only:
        continue
    if not only and os.path.exists(os.path.join(OUT, f'item_{item_id}.jpg')) and item_id in cred:
        continue
    if src.startswith('unsplash:'):
        pid = src.split(':', 1)[1]
        data = get(f'https://images.unsplash.com/photo-{pid}?w=1400&q=85')
        credit = f'Unsplash photo {pid}, Unsplash License, https://unsplash.com/photos/{pid}'
    else:
        url, credit = commons(src)
        data = get(url)
        time.sleep(4)
    save(item_id, data)
    cred[item_id] = credit
    json.dump(cred, open(CRED, 'w'), ensure_ascii=False, indent=1)
    print('ok', item_id, flush=True)
lines = ['# Excursion photos (assets/excursions/item_<catalog id>.jpg)', '', 'id | author, licence, source', '--- | ---']
lines += [f'{k} | {v}' for k, v in sorted(cred.items(), key=lambda kv: int(kv[0]))]
open(os.path.join(HERE, 'CREDITS.md'), 'w').write('\n'.join(lines) + '\n')
