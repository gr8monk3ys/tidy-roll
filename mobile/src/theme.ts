/**
 * Tidy Roll — mobile design tokens.
 *
 * Mirrors the lscaturchio.xyz design system (warm paper, forest green,
 * Fraunces / Instrument Sans / IBM Plex Mono). Hex values are converted from
 * the site's canonical HSL tokens in `src/app/globals.css`. Screens read
 * tokens through `useTheme()` / `createThemedStyles()` so light and dark
 * follow the system appearance and the palette stays in one place.
 */
import { StyleSheet, useColorScheme, type TextStyle, type ViewStyle } from 'react-native';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';

export type ColorScheme = 'light' | 'dark';

type Palette = {
  background: string;
  card: string;
  text: string;
  textDim: string;
  stroke: string;
  primary: string;
  onPrimary: string;
  /** Swipe outcomes. */
  keep: string;
  toss: string;
  removeFromAlbum: string;
  /** 10–15% tint of keep, for the completed-month chip. */
  keepSoft: string;
  /** Ink in both schemes: a scrim must be darker than the page it covers. */
  scrim: string;
  switchTrackOff: string;
  /** Legibility shadow for labels drawn over photos. */
  photoShadow: string;
};

const light: Palette = {
  background: '#f9f8f5',
  card: '#fbfaf9',
  text: '#1a1f23',
  textDim: '#606976',
  stroke: '#e2dbd5',
  primary: '#184e35',
  onPrimary: '#ffffff',
  keep: '#107535',
  toss: '#a71b1b',
  removeFromAlbum: '#935f06',
  keepSoft: '#1075351a',
  scrim: '#0a0a0a40',
  switchTrackOff: '#e2dbd5',
  photoShadow: '#00000066',
};

const dark: Palette = {
  background: '#111317',
  card: '#16181d',
  text: '#fafafa',
  textDim: '#abb0ba',
  stroke: '#292c32',
  primary: '#42a979',
  onPrimary: '#111317',
  keep: '#21c45d',
  toss: '#e87d7d',
  removeFromAlbum: '#f59f0a',
  keepSoft: '#21c45d26',
  scrim: '#0a0a0a8c',
  switchTrackOff: '#292c32',
  photoShadow: '#00000066',
};

/** Keys are the family names passed to `useFonts`, so `fonts.*` resolve once loaded. */
export const fontSources = {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  IBMPlexMono_500Medium,
};

const fonts = {
  /** Page titles. */
  title: 'Fraunces_700Bold',
  /** Section and card headings. */
  display: 'Fraunces_600SemiBold',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  /** Metadata, labels and numbers: small, uppercase, tracked. */
  mono: 'IBMPlexMono_500Medium',
} as const satisfies Record<string, keyof typeof fontSources>;

const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  base: 12,
  xl: 14,
  xxl: 18,
  pill: 999,
} as const;

const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

const duration = {
  fast: 150,
  default: 200,
  slow: 300,
} as const;

/** Type roles: Fraunces speaks, Instrument Sans reads, IBM Plex Mono catalogues. */
function buildText(colors: Palette) {
  return {
    title: { fontFamily: fonts.title, fontSize: 30, lineHeight: 34, letterSpacing: -0.8, color: colors.text },
    cardTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, letterSpacing: -0.4, color: colors.text },
    body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
    bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 22, color: colors.text },
    description: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.textDim },
    /** The wall label: every date, count and category. */
    label: {
      fontFamily: fonts.mono,
      fontSize: 11,
      lineHeight: 15,
      letterSpacing: 1.8,
      textTransform: 'uppercase',
      color: colors.textDim,
    },
  } satisfies Record<string, TextStyle>;
}

function buildComponents(colors: Palette) {
  const button = {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  } satisfies ViewStyle;
  const buttonText = { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.text } satisfies TextStyle;
  return {
    /** Paper-card surface on the page: hairline, no shadow. */
    card: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.stroke,
      borderRadius: radius.xxl,
      padding: spacing.lg,
    },
    button,
    buttonText,
    /** The one filled action per view. */
    buttonPrimary: { ...button, backgroundColor: colors.primary, borderColor: colors.primary },
    buttonPrimaryText: { ...buttonText, color: colors.onPrimary },
    chip: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 4,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.stroke,
      backgroundColor: colors.card,
    },
    chipText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text },
    hairline: { height: 1, backgroundColor: colors.stroke },
  } satisfies Record<string, ViewStyle | TextStyle>;
}

function buildTheme(scheme: ColorScheme) {
  const colors = scheme === 'dark' ? dark : light;
  return {
    scheme,
    colors,
    text: buildText(colors),
    components: buildComponents(colors),
    fonts,
    radius,
    spacing,
    duration,
  };
}

export type Theme = ReturnType<typeof buildTheme>;

export const themes: Record<ColorScheme, Theme> = {
  light: buildTheme('light'),
  dark: buildTheme('dark'),
};

export function useTheme(): Theme {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  // Web pages are statically rendered in light; switch after hydration so markup matches.
  return themes[useClientOnlyValue<ColorScheme, ColorScheme>('light', scheme)];
}

/**
 * Builds one StyleSheet per scheme up front and returns a hook that picks the
 * sheet matching the current appearance.
 */
export function createThemedStyles<T extends StyleSheet.NamedStyles<T>>(factory: (theme: Theme) => T) {
  const sheets: Record<ColorScheme, T> = {
    light: StyleSheet.create(factory(themes.light)),
    dark: StyleSheet.create(factory(themes.dark)),
  };
  return function useThemedStyles(): T {
    return sheets[useTheme().scheme];
  };
}
