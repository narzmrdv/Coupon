"""
One generated photo per TWA Market excursion (Alex, 10.11: the main subject
of each excursion must be in the picture, no repeats). Model: Gemini image
generation ("Nano Banana") through the OpenAI-compatible endpoint, key from
the environment (the session proxy injects it as Authorization: Bearer).

    python3 scripts/excursion-art/generate.py            # all missing
    python3 scripts/excursion-art/generate.py 36 43      # only these ids

Writes assets/excursions/item_<id>.jpg (720×480); the app picks it by the
catalog id (src/features/twa-rewards/model/excursionPhotos.ts). A photo the
manager uploads in the admin still wins.
"""
import base64
import io
import json
import os
import sys
import time
import urllib.request

from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'excursions')
MODEL = os.environ.get('IMAGE_MODEL', 'gemini-2.5-flash-image')
URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
KEY = os.environ.get('GEMINI_API_KEY', 'proxy-injected')

STYLE = (
    'Bright, vivid, sunny travel advertising photo, photorealistic, rich saturated colors, '
    'clear blue sky, wide 3:2 landscape framing, the main subject large and in sharp focus. '
    'No text, no letters, no logos, no watermarks, no borders.'
)

# id → what must be in the frame (the excursion's main subject first)
PROMPTS = {
    45: 'A glass-bottom boat on the turquoise Red Sea near Sharm el Sheikh; view from inside the boat through its clear glass floor onto a colorful coral reef with tropical fish, happy family looking down.',
    58: 'A white glass-bottom boat anchored near the sandbank "White Island" off Hurghada, people snorkeling over coral in crystal turquoise water, white sand strip in the background.',
    47: 'A modern white tourist coach bus parked on a desert road at Ras Mohammed National Park, Sinai; behind it turquoise Red Sea bays and coral-fringed cliffs.',
    37: 'Tourists walking through the narrow Coloured Canyon in Sinai, Egypt: towering sandstone walls in swirling red, pink, purple and yellow layers, sunlight from above.',
    38: 'Lake Wishwashi in the Sinai mountains: a small green-blue rock pool surrounded by tall granite cliffs, a hiker standing on the rocks, plus the edge of a dramatic desert canyon.',
    46: 'A scuba diver entering the Red Sea from a sandy beach and swimming over a bright coral reef just offshore, shallow clear water, sun rays, colorful fish.',
    65: 'A scuba diver with an instructor on a vivid coral reef near Magawish island, Hurghada; a white yacht floats on the turquoise surface above.',
    52: 'Dolphin show in a dolphinarium: two bottlenose dolphins leaping high out of a bright blue pool, splashing water, cheerful audience in the stands.',
    67: 'Wild dolphins swimming beside a white yacht in the open Red Sea, a pod of dolphins breaking the deep-blue surface, tourists watching from the deck.',
    44: 'Sinai adventure day: tourists riding quad bikes past a Bedouin camel caravan in the golden desert near Sharm el Sheikh, red mountains behind.',
    2: 'White-water rafting near Alanya, Turkey: a yellow raft full of laughing people in helmets crashing through foamy rapids in a green mountain river canyon.',
    41: 'Romantic dinner on the deck of a large white yacht at sunset on the Red Sea: candle-lit table set for two, golden sky and calm sea.',
    50: 'A private luxury white motor yacht anchored in crystal clear turquoise water off Sharm el Sheikh, people swimming and snorkeling off the back platform.',
    51: 'A private white yacht sailing on the calm Red Sea at sunset, orange and pink sky, sun touching the horizon, a couple on the bow.',
    66: 'A yellow semi-submarine (bathyscaphe) yacht on turquoise water near Hurghada with its underwater panoramic windows showing coral and fish, a sandy island in the background.',
    42: 'View from inside a semi-submarine through large panoramic underwater windows: colorful coral reef, schools of bright fish, a diver waving outside.',
    36: 'Tourists riding red quad bikes (ATVs) fast across golden desert dunes near Sharm el Sheikh, dust trail behind them, Sinai mountains in the distance.',
    55: 'A line of quad bikes (ATVs) with riders in scarves and goggles crossing the rocky desert near Hurghada in morning light.',
    57: 'Quad bikes driving through the desert toward the turquoise sea at Makadi Bay, Hurghada; rocky coast and blue water ahead.',
    43: 'Off-road dune buggies racing over sand dunes in the Egyptian desert, sand spraying from the wheels, two riders in helmets.',
    54: 'Parasailing over the Red Sea: a bright colorful parachute with two people flying high above turquoise water, pulled by a speedboat, resort coastline below.',
    39: 'Tiran Island in the Red Sea: a white yacht anchored over vivid coral reef in transparent turquoise water, the island mountain in the background.',
    40: 'The "Egyptian Maldives": a pristine white sandbank island in shallow crystal turquoise water of the Red Sea, a small boat moored, people relaxing on the sand.',
    3: 'Paradise Island near Hurghada: white sand beach with straw umbrellas and palm trees, crystal turquoise lagoon, a couple walking at the waterline.',
    4: 'Premium VIP excursion in Egypt: a luxury jeep at a desert viewpoint over the pyramids of Giza at golden hour, a stylish couple enjoying the view.',
    53: 'Albatros Aqua Park in Sharm el Sheikh: tall colorful water slides twisting into bright blue pools, families splashing, palm trees.',
    59: 'Makadi water park in Hurghada: huge colorful water slides and a pirate-ship play zone with kids, sparkling pools, sunny day.',
    60: 'Grand Aquarium Hurghada: visitors walking through a glass underwater tunnel while sharks, rays and tropical fish swim overhead in blue light.',
    61: 'A bright public aquarium with a large tank of Red Sea fish, a sea turtle and colorful corals, a child pressing hands to the glass.',
    49: 'The Great Pyramids of Giza and the Great Sphinx under a deep blue sky, tourists and camels in the foreground, sharp and sunny.',
    63: 'The Pyramids of Giza beside the modern Grand Egyptian Museum facade, golden light, tourists walking toward the pyramids.',
    64: 'Karnak Temple in Luxor: giant carved stone columns of the hypostyle hall bathed in warm sunlight, a tourist looking up.',
    56: 'A desert oasis near Hurghada at sunset: palm trees around a small spring, Bedouin tents with carpets, camels resting, jeeps parked nearby.',
    62: 'El Gouna at sunset: a gondola-style boat gliding along a palm-lined lagoon canal with colorful waterfront houses, golden-pink sky.',
}


def generate(item_id: int) -> None:
    body = json.dumps({
        'model': MODEL,
        'messages': [{'role': 'user', 'content': f'Generate an image. {PROMPTS[item_id]} {STYLE}'}],
    }).encode()
    req = urllib.request.Request(URL, body, {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {KEY}',
    })
    with urllib.request.urlopen(req, timeout=300) as r:
        d = json.load(r)
    msg = d['choices'][0]['message']
    b64 = None
    for img in msg.get('images') or []:  # OpenAI-compat image output
        url = img.get('image_url', {}).get('url', '')
        if url.startswith('data:'):
            b64 = url.split(',', 1)[1]
    if not b64:
        raise RuntimeError(f'no image in reply: {str(msg)[:300]}')
    im = Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB')
    w, h = im.size
    tw, th = 720, 480
    if w / h > tw / th:
        nw = int(h * tw / th)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * th / tw)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((tw, th), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.08)
    im.save(os.path.join(OUT, f'item_{item_id}.jpg'), quality=82)
    print('ok', item_id)


def write_map() -> None:
    """src/.../excursionItemPhotos.generated.ts: catalog id → bundled photo."""
    ids = sorted(int(f[5:-4]) for f in os.listdir(OUT) if f.startswith('item_') and f.endswith('.jpg'))
    lines = [f"  {i}: require('../../../../assets/excursions/item_{i}.jpg')," for i in ids]
    ts = (
        '// Generated by scripts/excursion-art/generate.py, do not edit.\n'
        "import type { ImageSourcePropType } from 'react-native';\n\n"
        'export const ITEM_PHOTOS: Record<number, ImageSourcePropType> = {\n'
        + '\n'.join(lines)
        + ('\n' if lines else '')
        + '};\n'
    )
    path = os.path.join(ROOT, 'src', 'features', 'twa-rewards', 'model', 'excursionItemPhotos.generated.ts')
    open(path, 'w').write(ts)
    print('map', len(ids))


if __name__ == '__main__':
    ids = [int(a) for a in sys.argv[1:]] or [
        i for i in PROMPTS if not os.path.exists(os.path.join(OUT, f'item_{i}.jpg'))
    ]
    for i in ids:
        for attempt in range(3):
            try:
                generate(i)
                break
            except Exception as e:  # rate limits: wait and retry
                print('fail', i, str(e)[:200])
                time.sleep(20)
    write_map()
