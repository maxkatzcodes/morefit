import { Easing } from 'react-native';

type SpringConfig = {
  damping?: number;
  stiffness?: number;
  mass?: number;
};

type TimingConfig = {
  duration?: number;
  easing?: (value: number) => number;
};

export const springs = {
  // Card press: quick snap
  press: {
    damping: 20,
    stiffness: 400,
    mass: 0.5,
  } satisfies SpringConfig,

  // CTA slide-up on screen entry
  slideUp: {
    damping: 28,
    stiffness: 300,
    mass: 0.8,
  } satisfies SpringConfig,

  // Option card selection
  select: {
    damping: 15,
    stiffness: 350,
    mass: 0.6,
  } satisfies SpringConfig,
} as const;

export const timings = {
  // Screen transition
  screenTransition: {
    duration: 350,
    easing: Easing.inOut(Easing.ease),
  } satisfies TimingConfig,

  // Content fade-in on screen entry
  fadeIn: {
    duration: 300,
    easing: Easing.out(Easing.ease),
  } satisfies TimingConfig,

  // Progress bar fill
  progressFill: {
    duration: 350,
    easing: Easing.out(Easing.ease),
  } satisfies TimingConfig,

  // Blur reveal (2s)
  blurReveal: {
    duration: 2000,
    easing: Easing.bezier(0.0, 0.0, 0.2, 1),
  } satisfies TimingConfig,
} as const;

// Stagger delay for chip/stat animations (ms)
export const CHIP_STAGGER_MS = 80;

// Affirmation screen auto-advance delay (ms)
export const AFFIRMATION_AUTO_ADVANCE_MS = 3000;
