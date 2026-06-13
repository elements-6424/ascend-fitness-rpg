import type { ActivityStat, BossEvent, SignUpForm, Quest, UserProfile, Workout } from "./types";

export function xpPercentage(profile: Pick<UserProfile, "xp" | "xpToNextLevel">): number {
  return Math.min(100, Math.round((profile.xp / profile.xpToNextLevel) * 100));
}

export function recoveryLabel(score: number): "Prime" | "Ready" | "Caution" | "Recover" {
  if (score >= 88) return "Prime";
  if (score >= 72) return "Ready";
  if (score >= 55) return "Caution";
  return "Recover";
}

export function questCompletion(quest: Pick<Quest, "progress" | "target">): number {
  return Math.min(100, Math.round((quest.progress / quest.target) * 100));
}

export function bossHealthPercentage(event: Pick<BossEvent, "health" | "maxHealth">): number {
  return Math.max(0, Math.round((event.health / event.maxHealth) * 100));
}

export function workoutXp(workout: Workout): number {
  const intensityMultiplier = workout.intensity === "Hard" ? 12 : workout.intensity === "Moderate" ? 9 : 6;
  const setLoad = workout.exercises.reduce((total, exercise) => {
    const resistance = (exercise.weightKg ?? 20) * (exercise.reps ?? 8) * exercise.sets;
    const distance = (exercise.distanceKm ?? 0) * 120;
    const time = (exercise.timeMin ?? 0) * 8;
    return total + resistance / 35 + distance + time;
  }, 0);

  return Math.round(workout.durationMin * intensityMultiplier + setLoad);
}

export function workoutBossDamage(workout: Workout): number {
  return Math.round(
    workout.exercises.reduce((total, exercise) => {
      const volume = (exercise.weightKg ?? 0) * (exercise.reps ?? 0) * exercise.sets;
      const distance = (exercise.distanceKm ?? 0) * 800;
      const time = (exercise.timeMin ?? 0) * 15;
      return total + volume + distance + time;
    }, 0)
  );
}

export function applyQuestProgress(quests: Quest[], metric: Quest["linkedMetric"], amount: number): Quest[] {
  return quests.map((quest) =>
    quest.linkedMetric === metric
      ? { ...quest, progress: Math.min(quest.target, quest.progress + amount) }
      : quest
  );
}

export function predictedMilestone(current: number, weeklyGain: number, target: number): string {
  if (current >= target) return "Unlocked";
  if (weeklyGain <= 0) return "Needs baseline";
  const weeks = Math.ceil((target - current) / weeklyGain);
  return `${weeks} week${weeks === 1 ? "" : "s"}`;
}

const zeroStats: Record<ActivityStat, number> = {
  Strength: 0,
  Power: 0,
  Endurance: 0,
  Stamina: 0,
  Vitality: 0,
  Flexibility: 0,
  Agility: 0
};

export function createStarterProfile(form: SignUpForm): UserProfile {
  return {
    id: `user-${Date.now()}`,
    name: form.name.trim() || "New Ascender",
    email: form.email.trim(),
    archetype: "Unawakened",
    goal: form.goal,
    experience: form.experience,
    availableDays: form.availableDays,
    equipment: form.equipment.trim() || "Bodyweight",
    injuries: form.injuries.trim() || "None",
    level: 1,
    xp: 0,
    xpToNextLevel: 1200,
    coins: 0,
    streak: 0,
    recoveryScore: 78,
    stats: { ...zeroStats },
    titles: ["New Ascender"],
    cosmetics: [
      { id: "starter-cloth", name: "Training Wraps", slot: "Clothing", rarity: "Common", unlocked: true, source: "Starter account" },
      { id: "novice-blade", name: "Wooden Focus Blade", slot: "Weapon", rarity: "Common", unlocked: false, source: "Reach level 3" },
      { id: "ember-plate", name: "Ember Plate", slot: "Armour", rarity: "Rare", unlocked: false, source: "Reach 50 total stat power" },
      { id: "aura-stride", name: "Aura Stride", slot: "Animation", rarity: "Epic", unlocked: false, source: "Reach Vanguard evolution" }
    ],
    friends: [],
    activityLog: [],
    progressHistory: []
  };
}

export function workoutStatGains(workout: Workout): Partial<Record<ActivityStat, number>> {
  if (workout.category === "Strength") return { Strength: 4, Power: 2, Stamina: 1 };
  if (workout.category === "Running") return { Endurance: 4, Stamina: 2, Agility: 1 };
  if (workout.category === "Recovery") return { Flexibility: 4, Vitality: 2 };
  return { Stamina: 2 };
}

export function applyStatGains(
  stats: Record<ActivityStat, number>,
  gains: Partial<Record<ActivityStat, number>>
): Record<ActivityStat, number> {
  return Object.entries(gains).reduce(
    (next, [stat, value]) => ({ ...next, [stat]: Math.min(100, next[stat as ActivityStat] + (value ?? 0)) }),
    { ...stats }
  );
}

export function dominantStat(stats: Record<ActivityStat, number>): ActivityStat {
  return Object.entries(stats).reduce((best, current) => (current[1] > best[1] ? current : best))[0] as ActivityStat;
}

export function avatarEvolution(profile: Pick<UserProfile, "level" | "stats">): {
  stage: "Seed" | "Initiate" | "Adept" | "Vanguard" | "Ascendant";
  next: string;
  percent: number;
  dominant: ActivityStat;
} {
  const total = Object.values(profile.stats).reduce((sum, value) => sum + value, 0);
  const score = total + profile.level * 4;
  const stage = score >= 260 ? "Ascendant" : score >= 150 ? "Vanguard" : score >= 70 ? "Adept" : score >= 20 ? "Initiate" : "Seed";
  const nextTarget = stage === "Seed" ? 20 : stage === "Initiate" ? 70 : stage === "Adept" ? 150 : stage === "Vanguard" ? 260 : score;
  return {
    stage,
    next: stage === "Ascendant" ? "Max evolution reached" : `${Math.max(0, nextTarget - score)} power to next evolution`,
    percent: stage === "Ascendant" ? 100 : Math.min(100, Math.round((score / nextTarget) * 100)),
    dominant: dominantStat(profile.stats)
  };
}

export function unlockProgressionRewards(profile: UserProfile): UserProfile {
  const total = Object.values(profile.stats).reduce((sum, value) => sum + value, 0);
  const evolution = avatarEvolution(profile);
  const cosmetics = profile.cosmetics.map((cosmetic) => {
    if (cosmetic.id === "novice-blade" && profile.level >= 3) return { ...cosmetic, unlocked: true };
    if (cosmetic.id === "ember-plate" && total >= 50) return { ...cosmetic, unlocked: true };
    if (cosmetic.id === "aura-stride" && (evolution.stage === "Vanguard" || evolution.stage === "Ascendant")) return { ...cosmetic, unlocked: true };
    return cosmetic;
  });
  const titles = new Set(profile.titles);
  if (evolution.stage !== "Seed") titles.add(`${evolution.stage} ${evolution.dominant}`);
  return { ...profile, archetype: `${evolution.dominant} ${evolution.stage}`, cosmetics, titles: Array.from(titles) };
}

export function coachFeedback(profile: UserProfile, selectedWorkout: Workout): string {
  const evolution = avatarEvolution(profile);
  const top = evolution.dominant;
  const injuryNote = profile.injuries.toLowerCase() === "none"
    ? "No injury flags are active."
    : `Protect ${profile.injuries}; keep pain-free range strict and swap any aggravating movement.`;
  const frequencyNote = profile.availableDays <= 3
    ? "With a tighter weekly schedule, every session should cover one main lift or aerobic focus plus a short recovery finisher."
    : "Your weekly availability supports progressive overload with recovery days placed between harder sessions.";
  const goalNote = profile.goal === "Endurance"
    ? "Prioritize the run session next and keep strength work submaximal."
    : profile.goal === "Strength" || profile.goal === "Muscle"
      ? "Prioritize the push session next and add load only if the final set stays technically clean."
      : "Balance the push, run and mobility sessions so consistency stays higher than intensity spikes.";

  return `${profile.name}, your ${top.toLowerCase()} path is forming at ${evolution.stage} evolution. ${goalNote} ${frequencyNote} ${injuryNote} Recommended next workout: ${selectedWorkout.name}.`;
}

export function profileAchievements(profile: UserProfile) {
  const totalStats = Object.values(profile.stats).reduce((sum, value) => sum + value, 0);
  return [
    {
      id: "first-session",
      title: "First Session",
      description: "Complete your first workout.",
      rarity: "Common" as const,
      unlocked: profile.activityLog.length >= 1,
      progress: Math.min(profile.activityLog.length, 1),
      target: 1
    },
    {
      id: "consistency-flame",
      title: "Consistency Flame",
      description: "Build a seven-day streak.",
      rarity: "Rare" as const,
      unlocked: profile.streak >= 7,
      progress: Math.min(profile.streak, 7),
      target: 7
    },
    {
      id: "stat-awakening",
      title: "Stat Awakening",
      description: "Reach 50 total stat power.",
      rarity: "Epic" as const,
      unlocked: totalStats >= 50,
      progress: Math.min(totalStats, 50),
      target: 50
    },
    {
      id: "vanguard-form",
      title: "Vanguard Form",
      description: "Reach Vanguard avatar evolution.",
      rarity: "Legendary" as const,
      unlocked: ["Vanguard", "Ascendant"].includes(avatarEvolution(profile).stage),
      progress: avatarEvolution(profile).stage === "Seed" ? 0 : avatarEvolution(profile).stage === "Initiate" ? 1 : avatarEvolution(profile).stage === "Adept" ? 2 : 3,
      target: 3
    }
  ];
}
