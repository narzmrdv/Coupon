import type { ImageSourcePropType } from 'react-native';
import { ITEM_PHOTOS } from './excursionItemPhotos.generated';

/**
 * Bright fallback photos for TWA Market excursions (David, 09.11). The server
 * catalog has no pictures yet, so each item is matched to a theme by its name
 * (all three languages are checked, the raw JSON name included) and shows a
 * bundled photo. A picture uploaded by the manager (imageUrl) always wins.
 * Photos: Unsplash, built by scripts/home-art/excursions.py.
 */
const PHOTOS = {
  reef: require('../../../../assets/excursions/reef.jpg'),
  ras_mohammed: require('../../../../assets/excursions/ras_mohammed.jpg'),
  canyon: require('../../../../assets/excursions/canyon.jpg'),
  diving: require('../../../../assets/excursions/diving.jpg'),
  dolphins: require('../../../../assets/excursions/dolphins.jpg'),
  boats_bay: require('../../../../assets/excursions/boats_bay.jpg'),
  rafting: require('../../../../assets/excursions/rafting.jpg'),
  yacht: require('../../../../assets/excursions/yacht.jpg'),
  underwater: require('../../../../assets/excursions/underwater.jpg'),
  desert: require('../../../../assets/excursions/desert.jpg'),
  parasailing: require('../../../../assets/excursions/parasailing.jpg'),
  island: require('../../../../assets/excursions/island.jpg'),
  maldives: require('../../../../assets/excursions/maldives.jpg'),
  aquapark: require('../../../../assets/excursions/aquapark.jpg'),
  aquarium: require('../../../../assets/excursions/aquarium.jpg'),
  coral: require('../../../../assets/excursions/coral.jpg'),
  pyramids: require('../../../../assets/excursions/pyramids.jpg'),
  ancient: require('../../../../assets/excursions/ancient.jpg'),
  paradise: require('../../../../assets/excursions/paradise.jpg'),
  premium: require('../../../../assets/excursions/premium.jpg'),
  sunset: require('../../../../assets/excursions/sunset.jpg'),
} as const;

type Theme = keyof typeof PHOTOS;

/** First match wins, so specific words go before generic ones. */
const RULES: [RegExp, Theme][] = [
  [/прозрачн|прозор|glass/, 'reef'],
  [/батискаф|bathyscaph|submarine|підводн/, 'underwater'],
  [/аквапарк|aquapark|water ?park/, 'aquapark'],
  [/жемчуж|перлин|pearl/, 'coral'],
  [/аквариум|акваріум|aquarium/, 'aquarium'],
  [/дельфин|дельфін|dolphin/, 'dolphins'],
  [/рас[ -]?мохаммед|рас[ -]?мохаммед|ras ?mohammed/, 'ras_mohammed'],
  [/каньон|canyon|чудеса синая|дива синаю|вишваши|оазис|oasis/, 'canyon'],
  [/дайвинг|дайвінг|diving|магавиш|magawish/, 'diving'],
  [/рафтинг|рафтінг|rafting/, 'rafting'],
  [/яхт|yacht/, 'yacht'],
  [/парасейл|parasail/, 'parasailing'],
  [/мальдив|maldiv/, 'maldives'],
  [/тиран|tiran/, 'island'],
  [/парадайз|paradise|hula/, 'paradise'],
  [/пирамид|піраміде|піраміди|pyramid|каир|каїр|cairo|музей|museum/, 'pyramids'],
  [/луксор|luxor|храм|temple/, 'ancient'],
  [/багги|баггі|buggy|квадро|quad|сафари|сафарі|safari/, 'desert'],
  [/гун[аы]|gouna|закат|захід|sunset/, 'sunset'],
  [/дискавери|діскавері|discovery|снорклинг|снорклінг|snorkel/, 'boats_bay'],
  [/премиум|преміум|premium|vip/, 'premium'],
  [/остров|острів|island/, 'island'],
];

/** Photo for a catalog item: the uploaded one, else the matching theme. */
export function excursionPhoto(item: {
  id?: string;
  imageUrl?: string;
  title?: string;
  description?: string;
  rawName?: string;
}): ImageSourcePropType {
  if (item.imageUrl) return { uri: item.imageUrl };
  // a photo generated for this very excursion (scripts/excursion-art/generate.py)
  const id = Number(String(item.id ?? '').replace(/^api-/, ''));
  if (ITEM_PHOTOS[id]) return ITEM_PHOTOS[id];
  // the name decides; the description (which mentions everything) only breaks ties
  const name = `${item.rawName ?? ''} ${item.title ?? ''}`.toLowerCase();
  const desc = (item.description ?? '').toLowerCase();
  for (const text of [name, desc]) {
    for (const [re, theme] of RULES) if (re.test(text)) return PHOTOS[theme];
  }
  return PHOTOS.paradise;
}
