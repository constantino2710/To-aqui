/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Paletas, Temas } from '@/constants/theme';
import { useThemePreference } from '@/lib/theme-preference';

/** Tokens do tema escolhido (Padrão claro, Padrão escuro ou VC). */
export function useTheme() {
  const { tema } = useThemePreference();

  return Temas[tema];
}

/** Cores fixas (logo, QR, cartão de destaque) do estilo escolhido. */
export function usePaleta() {
  const { estilo } = useThemePreference();

  return Paletas[estilo];
}
