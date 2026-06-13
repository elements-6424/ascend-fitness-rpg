import type { BossEvent, Quest, UserProfile, Workout } from "./types";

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
