import type { Achievement, BossEvent, FriendActivity, LeagueStanding, ProgressMetric, Quest, UserProfile, Workout } from "./types";

export const initialProfile: UserProfile = {
  id: "demo-maya",
  name: "Maya Sol",
  email: "maya@example.com",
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
    { id: "c1", name: "Aether Plate", slot: "Armour", rarity: "Epic", unlocked: true, source: "Iron Mountains boss" },
    { id: "c2", name: "Sky Citadel Cloak", slot: "Clothing", rarity: "Legendary", unlocked: false, source: "Reach level 35" },
    { id: "c3", name: "Tempo Blade", slot: "Weapon", rarity: "Rare", unlocked: true, source: "Complete 12 HIIT sessions" },
    { id: "c4", name: "Spark Fox", slot: "Pet", rarity: "Epic", unlocked: true, source: "Seven-day quest chain" },
    { id: "c5", name: "Victory Spin", slot: "Animation", rarity: "Rare", unlocked: false, source: "Win a duel" }
  ]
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
  { id: "q2", title: "Move 10,000 steps", cadence: "Daily", progress: 7200, target: 10000, rewardType: "Coins", reward: "160 coins", linkedMetric: "steps" },
  { id: "q3", title: "Bench 5,000 kg total volume", cadence: "Weekly", progress: 3620, target: 5000, rewardType: "Cosmetic", reward: "Iron gauntlets", linkedMetric: "volume" },
  { id: "q4", title: "Hydrate like a champion", cadence: "Daily", progress: 5, target: 8, rewardType: "Loot", reward: "Mystery card", linkedMetric: "hydration" },
  { id: "q5", title: "Stretch for the Forest of Discipline", cadence: "Event", progress: 1, target: 3, rewardType: "Title", reward: "Forest Warden", linkedMetric: "mobility" }
];

export const achievements: Achievement[] = [
  { id: "a1", title: "Titan Volume", description: "Lift 100,000 kg lifetime volume.", rarity: "Epic", unlocked: false, progress: 78200, target: 100000 },
  { id: "a2", title: "Consistency Flame", description: "Maintain a 14-day active streak.", rarity: "Rare", unlocked: true, progress: 18, target: 14 },
  { id: "a3", title: "First Duelist", description: "Win your first friend challenge.", rarity: "Common", unlocked: false, progress: 0, target: 1 },
  { id: "a4", title: "Olympus Signal", description: "Contribute to three legendary boss defeats.", rarity: "Legendary", unlocked: false, progress: 1, target: 3 }
];

export const initialBoss: BossEvent = {
  name: "Atlas, the Stone Engine",
  region: "Titan Arena",
  health: 1840000,
  maxHealth: 2500000,
  contribution: 42650,
  reward: "Limited Aether Plate shader",
  endsIn: "2d 14h"
};

export const friendFeed: FriendActivity[] = [
  { id: "f1", name: "Theo", action: "hit a 120 kg squat PR", xp: 920, timeAgo: "8m" },
  { id: "f2", name: "Iris", action: "finished Forest Tempo Run", xp: 680, timeAgo: "22m" },
  { id: "f3", name: "Noah", action: "unlocked the Climber archetype", xp: 400, timeAgo: "1h" },
  { id: "f4", name: "Zara", action: "challenged you to Most Steps", xp: 0, timeAgo: "2h" }
];

export const standings: LeagueStanding[] = [
  { rank: 1, name: "Maya", tier: "Diamond", score: 12840, change: 2 },
  { rank: 2, name: "Theo", tier: "Diamond", score: 11920, change: -1 },
  { rank: 3, name: "Iris", tier: "Platinum", score: 10880, change: 4 },
  { rank: 4, name: "Noah", tier: "Platinum", score: 9740, change: 0 }
];

export const progressMetrics: ProgressMetric[] = [
  { label: "Mon", strength: 64, endurance: 55, consistency: 86, recovery: 78 },
  { label: "Tue", strength: 71, endurance: 57, consistency: 88, recovery: 74 },
  { label: "Wed", strength: 73, endurance: 63, consistency: 91, recovery: 81 },
  { label: "Thu", strength: 78, endurance: 65, consistency: 92, recovery: 67 },
  { label: "Fri", strength: 80, endurance: 69, consistency: 95, recovery: 82 },
  { label: "Sat", strength: 84, endurance: 74, consistency: 97, recovery: 86 }
];
