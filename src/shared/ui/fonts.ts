import { useFonts } from 'expo-font';

/**
 * Game-style display font for the prize wheel and the "Купить TWA" button —
 * chunky, rounded, with Cyrillic. Matches the lettering of David's artwork.
 * Loaded once at the app root; until it is ready text falls back to the
 * system font (no blocking splash).
 */
export const GAME_FONT = 'Rubik-Black';
export const GAME_FONT_BOLD = 'Rubik-ExtraBold';

export function useGameFonts() {
  const [loaded] = useFonts({
    [GAME_FONT]: require('../../../assets/fonts/Rubik_900Black.ttf'),
    [GAME_FONT_BOLD]: require('../../../assets/fonts/Rubik_800ExtraBold.ttf'),
  });
  return loaded;
}
