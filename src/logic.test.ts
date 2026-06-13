import { describe, expect, it } from "vitest";
import { applyStatGains, applyQuestProgress, avatarEvolution, bossHealthPercentage, coachFeedback, createStarterProfile, recoveryLabel, workoutBossDamage, workoutXp, xpPercentage } from "./logic";
import { initialBoss, initialProfile, initialQuests, workouts } from "./mockData";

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
    expect(updated.find((quest) => quest.id === "q2")?.progress).toBe(7200);
  });

  it("calculates boss damage and workout XP from workout content", () => {
    expect(workoutXp(workouts[0])).toBeGreaterThan(workoutXp(workouts[2]));
    expect(workoutBossDamage(workouts[0])).toBeGreaterThan(workoutBossDamage(workouts[2]));
  });

  it("calculates boss health remaining", () => {
    expect(bossHealthPercentage(initialBoss)).toBe(74);
  });

  it("creates new users at zero progression", () => {
    const profile = createStarterProfile({
      name: "Sam",
      email: "sam@example.com",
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
