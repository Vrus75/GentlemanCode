import { Platform } from 'react-native';

/**
 * Palette inspirée du vestiaire masculin : encre (costume marine),
 * chemise (blanc froid), bordeaux (cuir), laiton (boutons, insignes), flanelle.
 */
export const Palette = {
  ink: '#162033',
  inkSoft: '#24314A',
  shirt: '#F4F5F2',
  paper: '#FFFFFF',
  oxblood: '#6E1E2B',
  oxbloodSoft: '#F3E6E8',
  brass: '#B8925A',
  brassLight: '#E9DCC6',
  flannel: '#5E6672',
  linen: '#E3E1DA',
  success: '#2F6B4F',
  error: '#9B2C2C',
} as const;

export const Fonts = {
  display: 'CormorantGaramond_600SemiBold',
  displayItalic: 'CormorantGaramond_600SemiBold_Italic',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const Radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;
export const MaxContentWidth = 640;

export const TypeScale = {
  hero: { fontFamily: Fonts.display, fontSize: 40, lineHeight: 44 },
  title: { fontFamily: Fonts.display, fontSize: 30, lineHeight: 34 },
  subtitle: { fontFamily: Fonts.display, fontSize: 22, lineHeight: 28 },
  /** Chiffres : Manrope (les chiffres elzéviriens de Cormorant se lisent mal : 1 ressemble à I). */
  number: { fontFamily: Fonts.bodyBold, fontSize: 24, lineHeight: 30 },
  body: { fontFamily: Fonts.body, fontSize: 16, lineHeight: 25 },
  bodyStrong: { fontFamily: Fonts.bodyMedium, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: Fonts.body, fontSize: 13, lineHeight: 18 },
  smallStrong: { fontFamily: Fonts.bodyBold, fontSize: 13, lineHeight: 18 },
} as const;

export const shadow = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(22,32,51,0.08)' } as object,
  default: { shadowColor: Palette.ink, shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
});
