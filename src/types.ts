export type ActivityStat =
  | "Strength"
  | "Power"
  | "Endurance"
  | "Stamina"
  | "Vitality"
  | "Flexibility"
  | "Agility";

export type QuestCadence = "Daily" | "Weekly" | "Event";
export type QuestRewardType = "XP" | "Coins" | "Cosmetic" | "Title" | "Loot";
export type AchievementRarity = "Common" | "Rare" | "Epic" | "Legendary";
export type FitnessGoal = "Strength" | "Muscle" | "Weight loss" | "Endurance" | "General fitness";
export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";
export type CharacterGender = "Male" | "Female";

export interface AvatarCosmetic {
  id: string;
  name: string;
  slot: "Armour" | "Clothing" | "Hairstyle" | "Weapon" | "Pet" | "Animation" | "Emote" | "Title";
  rarity: AchievementRarity;
  unlocked: boolean;
  source: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password: string;
  gender: CharacterGender;
  archetype: string;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  availableDays: number;
  equipment: string;
  injuries: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  streak: number;
  recoveryScore: number;
  stats: Record<ActivityStat, number>;
  titles: string[];
  cosmetics: AvatarCosmetic[];
  friends: string[];
  activityLog: FriendActivity[];
  progressHistory: ProgressMetric[];
  customWorkouts: Workout[];
}

export interface SignUpForm {
  name: string;
  email: string;
  password: string;
  gender: CharacterGender;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  availableDays: number;
  equipment: string;
  injuries: string;
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  category: string;
  defaultSets: number;
  defaultReps?: number;
  defaultWeightKg?: number;
  defaultDistanceKm?: number;
  defaultTimeMin?: number;
  defaultRestSec: number;
}

export interface ExerciseSet {
  id: string;
  exercise: string;
  sets: number;
  reps?: number;
  weightKg?: number;
  distanceKm?: number;
  timeMin?: number;
  restSec: number;
  tempo?: string;
  method?: "Straight" | "Superset" | "Circuit" | "Dropset";
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  intensity: "Light" | "Moderate" | "Hard";
  publicRating: number;
  exercises: ExerciseSet[];
}

export interface Quest {
  id: string;
  title: string;
  cadence: QuestCadence;
  progress: number;
  target: number;
  rewardType: QuestRewardType;
  reward: string;
  linkedMetric: "workouts" | "steps" | "volume" | "hydration" | "mobility" | "distance";
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  rarity: AchievementRarity;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface FriendActivity {
  id: string;
  name: string;
  action: string;
  xp: number;
  timeAgo: string;
}

export interface LeagueStanding {
  rank: number;
  name: string;
  tier: string;
  score: number;
  change: number;
}

export interface ProgressMetric {
  label: string;
  strength: number;
  endurance: number;
  consistency: number;
  recovery: number;
}
