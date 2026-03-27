/**
 * Body composition model — calculates realistic milestone changes
 * and generates prompt fragments for NanoBanana 2.
 *
 * Shared between client (preview estimates) and server (prompt generation).
 */

export type BodyRegion = 'face' | 'arms' | 'chest' | 'abdomen' | 'hips' | 'legs';

export interface UserProfile {
  gender: 'male' | 'female' | 'unspecified';
  heightCm: number;
  weightKg: number;
  goalType: 'lose_fat' | 'build_muscle' | 'get_toned' | 'transformation';
  timelineWeeks: number;
}

export interface MilestoneDescriptor {
  weekNumber: number;
  estimatedWeightKg: number;
  estimatedBodyFatChange: number; // percentage points lost (positive = loss)
  changes: Record<BodyRegion, string>;
  promptFragment: string;
}

// Fat loss order by gender — where fat comes off first → last
const FAT_LOSS_ORDER: Record<string, BodyRegion[]> = {
  male: ['face', 'arms', 'chest', 'abdomen', 'hips', 'legs'],
  female: ['face', 'chest', 'arms', 'hips', 'abdomen', 'legs'],
  unspecified: ['face', 'arms', 'chest', 'abdomen', 'hips', 'legs'],
};

// Muscle gain emphasis by gender
const MUSCLE_EMPHASIS: Record<string, Record<BodyRegion, number>> = {
  male: { chest: 1.3, arms: 1.2, abdomen: 0.8, legs: 1.0, face: 0.3, hips: 0.5 },
  female: { legs: 1.3, hips: 1.1, arms: 0.9, chest: 0.7, abdomen: 0.8, face: 0.3 },
  unspecified: { chest: 1.0, arms: 1.0, abdomen: 0.8, legs: 1.0, face: 0.3, hips: 0.8 },
};

// Realistic weekly rates
const MAX_FAT_LOSS_PCT_PER_WEEK = 0.01; // 1% of body weight
const MAX_MUSCLE_GAIN_KG_PER_WEEK = 0.11; // ~0.25 lbs, beginner

const TIMELINE_MAP: Record<string, number> = {
  '4w': 4,
  '8w': 8,
  '12w': 12,
  '6m': 26,
};

export function timelineToWeeks(timeline: string): number {
  return TIMELINE_MAP[timeline] ?? 12;
}

function intensityWord(amount: number): string {
  if (amount < 0.15) return 'very slightly';
  if (amount < 0.3) return 'slightly';
  if (amount < 0.5) return 'noticeably';
  if (amount < 0.75) return 'significantly';
  return 'dramatically';
}

/**
 * Calculate a single milestone for the given profile.
 * For MVP we generate just 1 milestone (the final state).
 */
export function calculateMilestone(profile: UserProfile): MilestoneDescriptor {
  const { gender, weightKg, goalType, timelineWeeks } = profile;

  // Calculate total realistic changes over the timeline
  const totalFatLossKg = weightKg * MAX_FAT_LOSS_PCT_PER_WEEK * timelineWeeks;
  const totalMuscleGainKg = MAX_MUSCLE_GAIN_KG_PER_WEEK * timelineWeeks;

  // Distribute changes based on goal
  let fatFactor = 0;
  let muscleFactor = 0;

  switch (goalType) {
    case 'lose_fat':
      fatFactor = 1.0;
      muscleFactor = 0.2;
      break;
    case 'build_muscle':
      fatFactor = 0.2;
      muscleFactor = 1.0;
      break;
    case 'get_toned':
      fatFactor = 0.6;
      muscleFactor = 0.5;
      break;
    case 'transformation':
      fatFactor = 0.8;
      muscleFactor = 0.7;
      break;
  }

  const effectiveFatLoss = totalFatLossKg * fatFactor;
  const effectiveMuscleGain = totalMuscleGainKg * muscleFactor;
  const netWeightChange = effectiveMuscleGain - effectiveFatLoss;
  const estimatedWeightKg = weightKg + netWeightChange;

  // Rough body fat % change (assuming ~25% starting for male, ~30% for female)
  const bodyFatChange = (effectiveFatLoss / weightKg) * 100;

  // Build per-region change descriptions
  const lossOrder = FAT_LOSS_ORDER[gender] ?? FAT_LOSS_ORDER.unspecified;
  const muscleEmphasis = MUSCLE_EMPHASIS[gender] ?? MUSCLE_EMPHASIS.unspecified;

  const changes: Record<BodyRegion, string> = {} as any;
  const regions: BodyRegion[] = ['face', 'arms', 'chest', 'abdomen', 'hips', 'legs'];

  // Normalize progress (0-1) based on timeline intensity
  const progress = Math.min(timelineWeeks / 26, 1); // cap at 6 months

  for (const region of regions) {
    const parts: string[] = [];
    const lossIndex = lossOrder.indexOf(region);
    const lossPriority = 1 - lossIndex / lossOrder.length; // higher = loses fat earlier

    if (fatFactor > 0) {
      const regionFatLoss = lossPriority * fatFactor * progress;
      if (regionFatLoss > 0.05) {
        parts.push(`${intensityWord(regionFatLoss)} leaner`);
      }
    }

    if (muscleFactor > 0 && region !== 'face') {
      const regionMuscleGain = (muscleEmphasis[region] ?? 0.5) * muscleFactor * progress;
      if (regionMuscleGain > 0.1) {
        parts.push(`${intensityWord(regionMuscleGain)} more muscular`);
      }
    }

    changes[region] = parts.length > 0 ? parts.join(' and ') : 'no visible change';
  }

  // Build the prompt fragment
  const promptParts: string[] = [];

  if (fatFactor > 0.3) {
    promptParts.push(`Reduce overall body fat — the body should look ${intensityWord(fatFactor * progress)} leaner.`);
    if (changes.abdomen.includes('leaner')) {
      promptParts.push(`The abdominal area should be ${changes.abdomen}.`);
    }
    if (changes.face.includes('leaner')) {
      promptParts.push(`The face should appear ${changes.face}, with a more defined jawline.`);
    }
  }

  if (muscleFactor > 0.3) {
    const muscleRegions: string[] = [];
    for (const region of regions) {
      if (changes[region].includes('muscular')) {
        muscleRegions.push(`${region}: ${changes[region]}`);
      }
    }
    if (muscleRegions.length > 0) {
      promptParts.push(`Add muscle definition: ${muscleRegions.join('; ')}.`);
    }
  }

  promptParts.push(
    `This represents ${timelineWeeks} weeks of consistent training. Changes should be realistic and subtle — not exaggerated.`,
  );

  return {
    weekNumber: timelineWeeks,
    estimatedWeightKg: Math.round(estimatedWeightKg * 10) / 10,
    estimatedBodyFatChange: Math.round(bodyFatChange * 10) / 10,
    changes,
    promptFragment: promptParts.join('\n'),
  };
}

/**
 * Build the full NanoBanana 2 prompt from a milestone descriptor.
 */
export function buildTransformationPrompt(milestone: MilestoneDescriptor): string {
  return `Photorealistic photograph of the exact same person in the input image.

PRESERVE (do not alter in any way):
- Face, facial features, skin tone, complexion
- Hair color, hairstyle, facial hair
- Tattoos, scars, moles, birthmarks
- Clothing, accessories
- Background, setting, environment
- Lighting direction, shadows, color temperature
- Camera angle, lens distortion, depth of field

MODIFY (apply these specific changes to the body only):
${milestone.promptFragment}

QUALITY REQUIREMENTS:
- The result must be indistinguishable from a real photograph
- Changes must be subtle — this represents ${milestone.weekNumber} weeks of progress
- Maintain natural skin texture and body proportions
- No artifacts, warping, or uncanny valley effects`;
}
