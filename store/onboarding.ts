import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Gender = 'male' | 'female' | 'unspecified';
export type WorkoutFrequency = '0-2' | '3-5' | '6+';
export type Goal = 'lose_fat' | 'build_muscle' | 'get_toned' | 'transformation';
export type Timeline = '4w' | '8w' | '12w' | '6m';
export type Obstacle =
  | 'motivation'
  | 'no_start'
  | 'inconsistent'
  | 'no_results'
  | 'busy';

interface OnboardingState {
  // S2
  birthDate: { month: number; day: number; year: number } | null;
  // S3
  gender: Gender | null;
  // S4
  workoutFrequency: WorkoutFrequency | null;
  // S6
  goal: Goal | null;
  // S7
  height: { value: number; unit: 'imperial' | 'metric' } | null;
  // S8
  weight: { value: number; unit: 'lbs' | 'kg' } | null;
  // S10
  timeline: Timeline | null;
  // S11
  obstacles: Obstacle[];
  // Photo
  photoUri: string | null;
  photoUploadPath: string | null;
  // Generation
  jobId: string | null;
  resultImageUrl: string | null;

  // Actions
  set: <K extends keyof OnboardingState>(key: K, value: OnboardingState[K]) => void;
  toggleObstacle: (obstacle: Obstacle) => void;
  reset: () => void;
}

const initialState = {
  birthDate: null,
  gender: null,
  workoutFrequency: null,
  goal: null,
  height: null,
  weight: null,
  timeline: null,
  obstacles: [] as Obstacle[],
  photoUri: null,
  photoUploadPath: null,
  jobId: null,
  resultImageUrl: null,
};

export const useOnboarding = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,

      set: (key, value) => set({ [key]: value }),

      toggleObstacle: (obstacle) =>
        set((state) => ({
          obstacles: state.obstacles.includes(obstacle)
            ? state.obstacles.filter((o) => o !== obstacle)
            : [...state.obstacles, obstacle],
        })),

      reset: () => set(initialState),
    }),
    {
      name: 'onboarding-state',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
