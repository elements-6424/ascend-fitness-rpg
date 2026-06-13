import type { ExerciseDefinition, Quest, UserProfile, Workout } from "./types";

export const initialProfile: UserProfile = {
  id: "demo-maya",
  name: "Maya Sol",
  email: "maya@example.com",
  password: "demo",
  gender: "Female",
  archetype: "Guardian Sprinter",
  goal: "Strength",
  experience: "Advanced",
  availableDays: 5,
  equipment: "Full gym",
  injuries: "None",
  level: 27,
  xp: 6840,
  xpToNextLevel: 9000,
  coins: 1840,
  streak: 18,
  recoveryScore: 82,
  titles: ["Iron Initiate", "Forest Pathfinder", "Squad Anchor"],
  stats: {
    Strength: 74,
    Power: 61,
    Endurance: 68,
    Stamina: 79,
    Vitality: 58,
    Flexibility: 52,
    Agility: 66
  },
  cosmetics: [
    { id: "c1", name: "Aether Plate", slot: "Armour", rarity: "Epic", unlocked: true, source: "Demo profile unlock" },
    { id: "c2", name: "Sky Citadel Cloak", slot: "Clothing", rarity: "Legendary", unlocked: false, source: "Reach level 35" },
    { id: "c3", name: "Tempo Blade", slot: "Weapon", rarity: "Rare", unlocked: true, source: "Complete 12 HIIT sessions" },
    { id: "c4", name: "Spark Fox", slot: "Pet", rarity: "Epic", unlocked: true, source: "Seven-day quest chain" },
    { id: "c5", name: "Victory Spin", slot: "Animation", rarity: "Rare", unlocked: false, source: "Win a duel" }
  ],
  friends: [],
  activityLog: [],
  progressHistory: [],
  customWorkouts: []
};

export const workouts: Workout[] = [
  {
    id: "w1",
    name: "Iron Mountain Push",
    category: "Strength",
    durationMin: 52,
    intensity: "Hard",
    publicRating: 4.8,
    exercises: [
      { id: "e1", exercise: "Bench Press", sets: 5, reps: 5, weightKg: 82.5, restSec: 150, tempo: "2-0-1", method: "Straight", notes: "Last set AMRAP if bar speed is good" },
      { id: "e2", exercise: "Incline Dumbbell Press", sets: 4, reps: 8, weightKg: 30, restSec: 90, method: "Superset" },
      { id: "e3", exercise: "Cable Fly", sets: 3, reps: 14, weightKg: 18, restSec: 60, method: "Dropset" }
    ]
  },
  {
    id: "w2",
    name: "Forest Tempo Run",
    category: "Running",
    durationMin: 38,
    intensity: "Moderate",
    publicRating: 4.6,
    exercises: [
      { id: "e4", exercise: "Zone 2 Warmup", sets: 1, distanceKm: 2, timeMin: 13, restSec: 0, method: "Straight" },
      { id: "e5", exercise: "Tempo Segment", sets: 1, distanceKm: 5, timeMin: 22, restSec: 0, method: "Circuit" },
      { id: "e6", exercise: "Cooldown Walk", sets: 1, distanceKm: 0.8, timeMin: 8, restSec: 0, method: "Straight" }
    ]
  },
  {
    id: "w4",
    name: "Titan Lower Strength",
    category: "Strength",
    durationMin: 58,
    intensity: "Hard",
    publicRating: 4.7,
    exercises: [
      { id: "e10", exercise: "Back Squat", sets: 5, reps: 5, weightKg: 100, restSec: 180, method: "Straight" },
      { id: "e11", exercise: "Romanian Deadlift", sets: 4, reps: 8, weightKg: 80, restSec: 120, method: "Straight" },
      { id: "e12", exercise: "Walking Lunges", sets: 3, reps: 12, weightKg: 20, restSec: 75, method: "Circuit" }
    ]
  },
  {
    id: "w5",
    name: "Hypertrophy Forge",
    category: "Muscle",
    durationMin: 64,
    intensity: "Moderate",
    publicRating: 4.8,
    exercises: [
      { id: "e13", exercise: "Lat Pulldown", sets: 4, reps: 10, weightKg: 60, restSec: 90, method: "Straight" },
      { id: "e14", exercise: "Seated Row", sets: 4, reps: 12, weightKg: 55, restSec: 90, method: "Superset" },
      { id: "e15", exercise: "Dumbbell Curl", sets: 3, reps: 12, weightKg: 14, restSec: 60, method: "Dropset" }
    ]
  },
  {
    id: "w6",
    name: "Stamina Circuit",
    category: "HIIT",
    durationMin: 32,
    intensity: "Hard",
    publicRating: 4.5,
    exercises: [
      { id: "e16", exercise: "Kettlebell Swing", sets: 5, reps: 20, weightKg: 24, restSec: 45, method: "Circuit" },
      { id: "e17", exercise: "Burpees", sets: 5, reps: 12, restSec: 45, method: "Circuit" },
      { id: "e18", exercise: "Battle Ropes", sets: 5, timeMin: 1, restSec: 45, method: "Circuit" }
    ]
  },
  {
    id: "w7",
    name: "Endurance Base Builder",
    category: "Running",
    durationMin: 50,
    intensity: "Light",
    publicRating: 4.6,
    exercises: [
      { id: "e19", exercise: "Easy Run", sets: 1, distanceKm: 7, timeMin: 45, restSec: 0, method: "Straight" },
      { id: "e20", exercise: "Stride Outs", sets: 6, timeMin: 1, restSec: 60, method: "Straight" }
    ]
  },
  {
    id: "w8",
    name: "Home Warrior",
    category: "Home",
    durationMin: 35,
    intensity: "Moderate",
    publicRating: 4.4,
    exercises: [
      { id: "e21", exercise: "Push Ups", sets: 4, reps: 15, restSec: 60, method: "Straight" },
      { id: "e22", exercise: "Goblet Squat", sets: 4, reps: 12, weightKg: 20, restSec: 60, method: "Circuit" },
      { id: "e23", exercise: "Plank", sets: 3, timeMin: 1, restSec: 45, method: "Straight" }
    ]
  },
  {
    id: "w3",
    name: "Sky Citadel Mobility",
    category: "Recovery",
    durationMin: 24,
    intensity: "Light",
    publicRating: 4.9,
    exercises: [
      { id: "e7", exercise: "Hip Flow", sets: 3, timeMin: 5, restSec: 20, method: "Circuit" },
      { id: "e8", exercise: "Thoracic Rotations", sets: 3, reps: 10, restSec: 30, method: "Straight" },
      { id: "e9", exercise: "Breathing Downshift", sets: 1, timeMin: 6, restSec: 0, method: "Straight" }
    ]
  }
];

export const initialQuests: Quest[] = [
  { id: "q1", title: "Complete one training session", cadence: "Daily", progress: 0, target: 1, rewardType: "XP", reward: "+450 XP", linkedMetric: "workouts" },
  { id: "q2", title: "Move 10,000 steps", cadence: "Daily", progress: 0, target: 10000, rewardType: "Coins", reward: "160 coins", linkedMetric: "steps" },
  { id: "q3", title: "Bench 5,000 kg total volume", cadence: "Weekly", progress: 0, target: 5000, rewardType: "Cosmetic", reward: "Iron gauntlets", linkedMetric: "volume" },
  { id: "q4", title: "Hydrate like a champion", cadence: "Daily", progress: 0, target: 8, rewardType: "Loot", reward: "Mystery card", linkedMetric: "hydration" },
  { id: "q5", title: "Stretch for the Forest of Discipline", cadence: "Event", progress: 0, target: 3, rewardType: "Title", reward: "Forest Warden", linkedMetric: "mobility" }
];

export const exerciseCatalog: ExerciseDefinition[] = [
  { id: "bench", name: "Bench Press", category: "Strength", defaultSets: 5, defaultReps: 5, defaultWeightKg: 60, defaultRestSec: 150 },
  { id: "squat", name: "Back Squat", category: "Strength", defaultSets: 5, defaultReps: 5, defaultWeightKg: 80, defaultRestSec: 180 },
  { id: "deadlift", name: "Deadlift", category: "Strength", defaultSets: 3, defaultReps: 5, defaultWeightKg: 100, defaultRestSec: 180 },
  { id: "ohp", name: "Overhead Press", category: "Strength", defaultSets: 4, defaultReps: 6, defaultWeightKg: 40, defaultRestSec: 120 },
  { id: "row", name: "Barbell Row", category: "Strength", defaultSets: 4, defaultReps: 8, defaultWeightKg: 50, defaultRestSec: 90 },
  { id: "pullup", name: "Pull Up", category: "Strength", defaultSets: 4, defaultReps: 8, defaultRestSec: 90 },
  { id: "curl", name: "Dumbbell Curl", category: "Muscle", defaultSets: 3, defaultReps: 12, defaultWeightKg: 12, defaultRestSec: 60 },
  { id: "lat", name: "Lat Pulldown", category: "Muscle", defaultSets: 4, defaultReps: 10, defaultWeightKg: 55, defaultRestSec: 90 },
  { id: "run-easy", name: "Easy Run", category: "Running", defaultSets: 1, defaultDistanceKm: 5, defaultTimeMin: 30, defaultRestSec: 0 },
  { id: "interval", name: "Run Intervals", category: "Running", defaultSets: 6, defaultDistanceKm: 0.4, defaultTimeMin: 2, defaultRestSec: 90 },
  { id: "bike", name: "Cycling", category: "Endurance", defaultSets: 1, defaultDistanceKm: 20, defaultTimeMin: 50, defaultRestSec: 0 },
  { id: "swim", name: "Swimming", category: "Endurance", defaultSets: 1, defaultDistanceKm: 1, defaultTimeMin: 30, defaultRestSec: 0 },
  { id: "burpee", name: "Burpees", category: "HIIT", defaultSets: 5, defaultReps: 12, defaultRestSec: 45 },
  { id: "swing", name: "Kettlebell Swing", category: "HIIT", defaultSets: 5, defaultReps: 20, defaultWeightKg: 20, defaultRestSec: 45 },
  { id: "plank", name: "Plank", category: "Core", defaultSets: 3, defaultTimeMin: 1, defaultRestSec: 45 },
  { id: "yoga", name: "Yoga Flow", category: "Recovery", defaultSets: 1, defaultTimeMin: 25, defaultRestSec: 0 },
  { id: "mobility", name: "Hip Mobility Flow", category: "Recovery", defaultSets: 3, defaultTimeMin: 5, defaultRestSec: 20 },
  { id: "pushup", name: "Push Ups", category: "Home", defaultSets: 4, defaultReps: 15, defaultRestSec: 60 },
  { id: "lunge", name: "Walking Lunges", category: "Home", defaultSets: 3, defaultReps: 12, defaultWeightKg: 20, defaultRestSec: 75 },
  { id: "rope", name: "Battle Ropes", category: "HIIT", defaultSets: 5, defaultTimeMin: 1, defaultRestSec: 45 }
];
