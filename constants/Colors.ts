export const colors = {
  // Surfaces
  cream:          '#F5F0E8', // app background
  warmWhite:      '#FAF7F2', // card surfaces, option cards
  sand:           '#E8DFD0', // borders, progress track, disabled bg

  // Brand
  terracotta:     '#C4704B', // CTA, selected state, progress fill
  terracottaDark: '#A85C3A', // CTA press state

  // Tints
  blush:          '#E8C4B8', // selected card bg (use at 0.25 opacity)
  sage:           '#4A7C59', // graph line, checkmarks

  // Text
  deepCharcoal:   '#2C2520', // primary headings
  softBlack:      '#3A3530', // body text
  warmGray:       '#8A8278', // secondary text, back nav, captions

  // Semantic
  errorRed:       '#C44B4B',
  white:          '#FFFFFF',

  // Aliases
  background:     '#F5F0E8',
  surface:        '#FAF7F2',
  border:         '#E8DFD0',
  primary:        '#C4704B',
  text:           '#2C2520',
  textMuted:      '#8A8278',
} as const;

export type ColorKey = keyof typeof colors;
