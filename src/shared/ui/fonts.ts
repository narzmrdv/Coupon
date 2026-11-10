import { useFonts } from 'expo-font';

/**
 * Game-style display font for the prize wheel and the "Купить TWA" button —
 * chunky, rounded, with Cyrillic. Matches the lettering of David's artwork.
 * Loaded once at the app root; until it is ready text falls back to the
 * system font (no blocking splash).
 */
export const GAME_FONT = 'Rubik-Black';
export const GAME_FONT_BOLD = 'Rubik-ExtraBold';
/** Lettering of David's 09.11 mockups (home, banners, payment screens). */
export const UI_SEMI = 'Montserrat-SemiBold';
export const UI_BOLD = 'Montserrat-Bold';
export const UI_HEAVY = 'Montserrat-ExtraBold';

export function useGameFonts() {
  const [loaded] = useFonts({
    [GAME_FONT]: require('../../../assets/fonts/Rubik_900Black.ttf'),
    [GAME_FONT_BOLD]: require('../../../assets/fonts/Rubik_800ExtraBold.ttf'),
    [UI_SEMI]: require('../../../assets/fonts/Montserrat_600SemiBold.ttf'),
    [UI_BOLD]: require('../../../assets/fonts/Montserrat_700Bold.ttf'),
    [UI_HEAVY]: require('../../../assets/fonts/Montserrat_800ExtraBold.ttf'),
  });
  return loaded;
}
