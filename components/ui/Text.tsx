import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { typography, TypographyVariant } from '@/constants/typography';
import { colors } from '@/constants/colors';

interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: string;
  center?: boolean;
}

export function Text({ variant = 'body', color, center, style, ...props }: TextProps) {
  return (
    <RNText
      style={[
        typography[variant],
        color ? { color } : undefined,
        center ? styles.center : undefined,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
