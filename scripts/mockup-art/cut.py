"""
Art cut straight from David's mockups (Alex, 10.11: "в точности так, как он
прислал"). Each piece is cropped from the mockup, its words are painted out
(the app draws them as real text, so they translate and stay sharp) and it is
saved to assets/mockup. Run: python3 scripts/mockup-art/cut.py
"""
import os
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'mockup')
os.makedirs(OUT, exist_ok=True)


def load(name):
    return cv2.imread(os.path.join(HERE, 'src', name))


def card_box(im, y0, y1, x0=0, x1=None, sat=55):
    """Bounding box of the saturated card inside a band of the mockup."""
    band = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(band, cv2.COLOR_BGR2HSV)
    m = (hsv[..., 1] > sat).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    ys, xs = np.where(m > 0)
    return x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1


def text_mask(im, boxes, light=True, thr=None, grow=3):
    """Pixels of light (or dark) text inside the given boxes, grown a little."""
    m = np.zeros(im.shape[:2], np.uint8)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    for x0, y0, x1, y1 in boxes:
        h, s, v = (hsv[y0:y1, x0:x1, i].astype(int) for i in range(3))
        if light:
            sel = (v > (thr or 225)) & (s < 60)
        else:
            sel = v < (thr or 110)
        m[y0:y1, x0:x1][sel] = 255
    return cv2.dilate(m, np.ones((grow * 2 + 1, grow * 2 + 1), np.uint8))


def erase(im, mask, r=6):
    return cv2.inpaint(im, mask, r, cv2.INPAINT_NS)


def rects(im, boxes):
    """Whole rectangles to paint out (text sitting on a smooth background)."""
    m = np.zeros(im.shape[:2], np.uint8)
    for x0, y0, x1, y1 in boxes:
        m[y0:y1, x0:x1] = 255
    return m


def soften(im, mask, k=9):
    """Blur the painted-out area a touch so the fill has no streaks."""
    b = cv2.GaussianBlur(im, (0, 0), k)
    a = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 4)[..., None]
    return (im * (1 - a) + b * a).astype(np.uint8)


def rounded(im, box, r):
    """Cut a rounded-rectangle card out, the corners as soft alpha."""
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1]
    h, w = c.shape[:2]
    S = 4  # supersample the mask for smooth corners
    m = np.zeros((h * S, w * S), np.uint8)
    R = r * S
    cv2.rectangle(m, (R, 0), (w * S - R, h * S), 255, -1)
    cv2.rectangle(m, (0, R), (w * S, h * S - R), 255, -1)
    for cx, cy in ((R, R), (w * S - R, R), (R, h * S - R), (w * S - R, h * S - R)):
        cv2.circle(m, (cx, cy), R, 255, -1)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([c, m])


def with_alpha(im, box, sat=55):
    """Cut the card out with its own rounded corners as alpha."""
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 1] > sat) | (hsv[..., 2] < 200)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    ff = m.copy()
    h, w = m.shape
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (w // 2, h // 2), 128)
    m = np.where(ff == 128, 255, m).astype(np.uint8)
    m = cv2.erode(m, np.ones((3, 3), np.uint8))
    m = cv2.GaussianBlur(m, (0, 0), 0.8)
    return np.dstack([c, m])


def upscale(im, f):
    if f == 1:
        return im
    big = cv2.resize(im, None, fx=f, fy=f, interpolation=cv2.INTER_LANCZOS4)
    if big.shape[2] == 4:
        rgb = big[..., :3]
        blur = cv2.GaussianBlur(rgb, (0, 0), 1.2)
        return np.dstack([cv2.addWeighted(rgb, 1.5, blur, -0.5, 0), big[..., 3]])
    blur = cv2.GaussianBlur(big, (0, 0), 1.2)
    return cv2.addWeighted(big, 1.5, blur, -0.5, 0)  # gentle unsharp mask


def save(name, im, q=90):
    path = os.path.join(OUT, name)
    if name.endswith('.png'):
        cv2.imwrite(path, im, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    else:
        cv2.imwrite(path, im, [cv2.IMWRITE_JPEG_QUALITY, q])
    print(name, im.shape[1], 'x', im.shape[0])


JOBS = {}


def job(f):
    JOBS[f.__name__] = f
    return f


@job
def balance():
    im = load('home_balance_0911.jpg')
    box = card_box(im, 250, 452)
    m = rects(im, [(212, 290, 472, 396)])
    im = soften(erase(im, m, 9), m)
    # card edges measured on the mockup: 14..838 x 261..443, corner radius 70
    save('balance.png', upscale(rounded(im, (15, 264, 837, 441), 66), 2))


def feathered(im, box, f=6):
    """Rectangle crop whose outer f px fade out, so the page shows through."""
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1]
    h, w = c.shape[:2]
    a = np.ones((h, w), np.float32)
    ramp = np.linspace(0, 1, f)
    a[:f, :] *= ramp[:, None]
    a[-f:, :] *= ramp[::-1][:, None]
    a[:, :f] *= ramp[None, :]
    a[:, -f:] *= ramp[::-1][None, :]
    return np.dstack([c, (a * 255).astype(np.uint8)])


# the three tiles under the balance: crop (with 6 px of glow), text to paint out
TILES = {
    'tile_ad': ((20, 461, 298, 599), [(134, 494, 252, 573)]),
    'tile_buy': ((292, 461, 561, 599), [(420, 499, 527, 568)]),
    'tile_shop': ((558, 461, 834, 599), [(664, 499, 806, 565)]),
}


@job
def tiles():
    im = load('home_balance_0911.jpg')
    for name, (box, txt) in TILES.items():
        m = rects(im, txt)
        clean = soften(erase(im, m, 7), m, 5)
        save(name + '.png', upscale(feathered(clean, box), 2))


@job
def market():
    # "TWA Market" is the brand, the same in every language: it stays in the art.
    im = load('home_market_0711.jpg')
    m = rects(im, [(188, 822, 460, 888)])
    im = soften(erase(im, m, 7), m, 4)
    save('market.png', upscale(rounded(im, (22, 735, 774, 903), 28), 2))


@job
def installment_banner():
    im = load('install_banner_0911.jpg')
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    sat = hsv[..., 1] > 40
    ys = [y for y in range(0, im.shape[0]) if sat[y, 300:1000].mean() > 0.85]
    xs = [x for x in range(0, im.shape[1]) if sat[150:300, x].mean() > 0.85]
    print('install box', xs[0], ys[0], xs[-1], ys[-1])
    m = rects(im, [(268, 70, 790, 140), (282, 140, 725, 248), (428, 284, 862, 346)])
    im = soften(erase(im, m, 9), m, 6)
    save('installment.png', rounded(im, (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1), 52))


@job
def quick():
    im = load('home_tourbtn_0811.jpg')
    for name, box, txt in (
        ('quick_fb', (40, 506, 624, 694), [(240, 528, 566, 660)]),
        ('quick_tops', (641, 506, 1215, 694), [(856, 528, 1150, 664)]),
    ):
        m = rects(im, txt)
        clean = soften(erase(im, m, 7), m, 5)
        save(name + '.png', feathered(clean, box))
    # the button is all lettering: Russian keeps David's own art word for word,
    # the other languages get the painted-out button with live text on top
    box = (48, 719, 1205, 886)
    save('tour_button_ru.png', rounded(im, box, 40))
    m = rects(im, [(250, 730, 1000, 880)])
    clean = soften(erase(im, m, 15), m, 14)
    save('tour_button.png', rounded(clean, box, 40))


def sat_box(im, y0, y1, sat=70, frac=0.8):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = hsv[..., 1] > sat
    ys = [y for y in range(y0, y1) if m[y, 60:im.shape[1] - 60].mean() > frac]
    xs = [x for x in range(im.shape[1]) if m[ys[0] + 20:ys[-1] - 20, x].mean() > frac]
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1


def soft_edges(im, box, f):
    """Crop whose edges fade out over f px (an illustration on the sky)."""
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1]
    h, w = c.shape[:2]
    a = np.ones((h, w), np.float32)
    r = np.linspace(0, 1, f) ** 1.5
    a[:f] *= r[:, None]
    a[-f:] *= r[::-1][:, None]
    a[:, :f] *= r[None, :]
    a[:, -f:] *= r[::-1][None, :]
    return np.dstack([c, (a * 255).astype(np.uint8)])


@job
def payment_heroes():
    # 07.11 screens are 591 px wide: everything is upscaled 2x
    im = load('tour_0711.jpg')
    box = (6, 126, 588, 452)  # measured on the mockup
    m = rects(im, [(40, 262, 332, 438)])
    im = soften(erase(im, m, 9), m, 6)
    save('tour_hero.png', upscale(rounded(im, box, 30), 2))

    im = load('installment_0711.jpg')
    box = (2, 112, 589, 404)
    m = rects(im, [(38, 170, 332, 332), (100, 344, 182, 388), (268, 344, 380, 388), (462, 344, 566, 388)])
    im = soften(erase(im, m, 9), m, 6)
    save('install_hero.png', upscale(rounded(im, box, 30), 2))

    im = load('payments_0711.jpg')
    save('pay_empty_art.png', upscale(soft_edges(im, (0, 300, 591, 700), 46), 2))

    im = load('shop_0911.jpg')
    box = (14, 114, 573, 241)  # measured: the card ends at 574 x 242
    m = rects(im, [(214, 136, 536, 206)])
    im = soften(erase(im, m, 9), m, 6)
    save('shop_hero.png', upscale(rounded(im, box, 26), 2))


if __name__ == '__main__':
    for name in sys.argv[1:] or JOBS:
        JOBS[name]()
