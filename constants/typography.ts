import { TextStyle } from 'react-native';
import { colors } from './colors';

export const fonts = {
  serif:        'PlayfairDisplay-Bold',
  serifRegular: 'PlayfairDisplay-Regular',
  sans:         'Inter-Regular',
  sansMedium:   'Inter-Medium',
  sansSemiBold: 'Inter-SemiBold',
} as const;

export const typography = {
  // Playfair Display — headings, hero moments
  hero: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 40,
    letterSpacing: -1,
    color: colors.deepCharcoal,
  } satisfies TextStyle,

  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.deepCharcoal,
  } satisfies TextStyle,

  // Inter — body text and UI
  body: {
    fontFamily: fonts.sans,
    fontSize: 17,
    lineHeight: 26,
    color: colors.softBlack,
  } satisfies TextStyle,

  bodySemiBold: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    lineHeight: 26,
    color: colors.softBlack,
  } satisfies TextStyle,

  subtext: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.warmGray,
  } satisfies TextStyle,

  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.warmGray,
  } satisfies TextStyle,

  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 1.5,
    color: colors.warmGray,
  } satisfies TextStyle,

  button: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.white,
  } satisfies TextStyle,
} as const;

export type TypographyVariant = keyof typeof typography;
