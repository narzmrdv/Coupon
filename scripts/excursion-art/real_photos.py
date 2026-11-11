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
    im = ImageEnhance.Color(im).enhance(1.15)        # "яркими" (Alex)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im.save(os.path.join(OUT, f'item_{item_id}.jpg'), quality=82)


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
