import { describe, expect, it } from "vitest";
import { applyStatGains, applyQuestProgress, avatarEvolution, coachFeedback, createStarterProfile, recoveryLabel, workoutXp, xpPercentage } from "./logic";
import { initialProfile, initialQuests, workouts } from "./mockData";

describe("ASCEND progression logic", () => {
  it("calculates XP progress without exceeding 100%", () => {
    expect(xpPercentage(initialProfile)).toBe(76);
    expect(xpPercentage({ xp: 9500, xpToNextLevel: 9000 })).toBe(100);
  });

  it("maps recovery score to coach labels", () => {
    expect(recoveryLabel(91)).toBe("Prime");
    expect(recoveryLabel(82)).toBe("Ready");
    expect(recoveryLabel(63)).toBe("Caution");
    expect(recoveryLabel(40)).toBe("Recover");
  });

  it("applies quest progress to matching metrics only", () => {
    const updated = applyQuestProgress(initialQuests, "workouts", 1);
    expect(updated.find((quest) => quest.id === "q1")?.progress).toBe(1);
    expect(updated.find((quest) => quest.id === "q2")?.progress).toBe(0);
  });

  it("calculates workout XP from workout content", () => {
    const recoveryWorkout = workouts.find((workout) => workout.category === "Recovery");
    expect(recoveryWorkout).toBeDefined();
    expect(workoutXp(workouts[0])).toBeGreaterThan(workoutXp(recoveryWorkout!));
  });

  it("creates new users at zero progression", () => {
    const profile = createStarterProfile({
      name: "Sam",
      email: "sam@example.com",
      password: "demo",
      gender: "Male",
      goal: "Strength",
      experience: "Beginner",
      availableDays: 3,
      equipment: "Home dumbbells",
      injuries: "None"
    });

    expect(profile.level).toBe(1);
    expect(profile.xp).toBe(0);
    expect(Object.values(profile.stats).every((value) => value === 0)).toBe(true);
  });

  it("evolves avatars and personalizes coach feedback from profile state", () => {
    const stats = applyStatGains(initialProfile.stats, { Strength: 30 });
    const profile = { ...initialProfile, stats };

    expect(avatarEvolution(profile).dominant).toBe("Strength");
    expect(coachFeedback(profile, workouts[0])).toContain(initialProfile.name);
  });
});
