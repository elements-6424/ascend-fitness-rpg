import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Dumbbell,
  Flame,
  HeartPulse,
  LogOut,
  Moon,
  Plus,
  RefreshCcw,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  UserPlus,
  Users,
  Zap
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { initialBoss, initialQuests, workouts } from "./mockData";
import {
  applyQuestProgress,
  applyStatGains,
  avatarEvolution,
  bossHealthPercentage,
  coachFeedback,
  createStarterProfile,
  predictedMilestone,
  profileAchievements,
  questCompletion,
  recoveryLabel,
  unlockProgressionRewards,
  workoutBossDamage,
  workoutStatGains,
  workoutXp,
  xpPercentage
} from "./logic";
import type { AvatarCosmetic, FriendActivity, ProgressMetric, Quest, SignUpForm, UserProfile, Workout } from "./types";

const currentProfileKey = "ascend-current-profile-id";
const usersKey = "ascend-users";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: Activity },
  { id: "profile", label: "Avatar", icon: Shield },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "quests", label: "Quests", icon: Trophy },
  { id: "community", label: "Social", icon: Users },
  { id: "progress", label: "Progress", icon: BarChart3 }
] as const;

type NavId = (typeof navItems)[number]["id"];

function App() {
  const [active, setActive] = useState<NavId>("dashboard");
  const [users, setUsers] = useState<UserProfile[]>(() => loadUsers());
  const [profile, setProfile] = useState<UserProfile | null>(() => loadCurrentProfile());
  const [quests, setQuests] = useState(initialQuests);
  const [boss, setBoss] = useState(initialBoss);
  const [selectedWorkout, setSelectedWorkout] = useState(workouts[0]);
  const [selectedCosmetic, setSelectedCosmetic] = useState<AvatarCosmetic | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [friendSearch, setFriendSearch] = useState("");

  useEffect(() => {
    if (!profile) return;
    localStorage.setItem(currentProfileKey, profile.id);
    setUsers((current) => {
      const next = upsertUser(current, profile);
      saveUsers(next);
      return next;
    });
  }, [profile]);

  useEffect(() => {
    if (profile && !selectedCosmetic) setSelectedCosmetic(profile.cosmetics[0]);
  }, [profile, selectedCosmetic]);

  if (!profile) {
    return (
      <Onboarding
        theme={theme}
        onThemeToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
        onCreate={(form) => {
          const nextProfile = createStarterProfile(form);
          const nextUsers = upsertUser(users, nextProfile);
          saveUsers(nextUsers);
          localStorage.setItem(currentProfileKey, nextProfile.id);
          setUsers(nextUsers);
          setProfile(nextProfile);
          setSelectedCosmetic(nextProfile.cosmetics[0]);
        }}
      />
    );
  }

  const activeProfile = profile;
  const friends = activeProfile.friends
    .map((friendId) => users.find((user) => user.id === friendId))
    .filter((user): user is UserProfile => Boolean(user));
  const friendActivities = friends.flatMap((friend) => friend.activityLog.map((activity) => ({ ...activity, name: friend.name })));
  const friendResults = friendSearch.trim()
    ? users.filter((user) =>
        user.id !== activeProfile.id &&
        !activeProfile.friends.includes(user.id) &&
        user.name.toLowerCase().includes(friendSearch.trim().toLowerCase())
      )
    : [];
  const totalStats = Object.values(activeProfile.stats).reduce((sum, value) => sum + value, 0);
  const recovery = recoveryLabel(activeProfile.recoveryScore);
  const coachMessage = coachFeedback(activeProfile, selectedWorkout);

  function persistProfile(nextProfile: UserProfile) {
    setProfile(nextProfile);
  }

  function completeWorkout(workout: Workout) {
    const earnedXp = workoutXp(workout);
    const damage = workoutBossDamage(workout);
    const statGains = workoutStatGains(workout);
    const volume = workout.exercises.reduce((total, exercise) => total + (exercise.weightKg ?? 0) * (exercise.reps ?? 0) * exercise.sets, 0);
    const distance = workout.exercises.reduce((total, exercise) => total + (exercise.distanceKm ?? 0), 0);

    setProfile((current) => {
      if (!current) return current;
      const nextXp = current.xp + earnedXp;
      const levelUp = nextXp >= current.xpToNextLevel;
      const nextStats = applyStatGains(current.stats, statGains);
      const nextProfile = unlockProgressionRewards({
        ...current,
        level: current.level + (levelUp ? 1 : 0),
        xp: levelUp ? nextXp - current.xpToNextLevel : nextXp,
        xpToNextLevel: levelUp ? current.xpToNextLevel + 850 : current.xpToNextLevel,
        coins: current.coins + Math.round(earnedXp / 8),
        streak: current.streak + 1,
        recoveryScore: Math.min(100, Math.max(45, current.recoveryScore - (workout.intensity === "Hard" ? 8 : workout.intensity === "Moderate" ? 5 : -4))),
        stats: nextStats,
        activityLog: [
          {
            id: crypto.randomUUID(),
            name: current.name,
            action: `completed ${workout.name}`,
            xp: earnedXp,
            timeAgo: "now"
          },
          ...current.activityLog
        ],
        progressHistory: [
          ...current.progressHistory,
          createProgressPoint(current.progressHistory.length + 1, nextStats, current.streak + 1, current.recoveryScore)
        ]
      });
      return nextProfile;
    });

    setQuests((current) => {
      let updated = applyQuestProgress(current, "workouts", 1);
      if (volume > 0) updated = applyQuestProgress(updated, "volume", volume);
      if (distance > 0) updated = applyQuestProgress(updated, "distance", distance);
      if (workout.category === "Recovery") updated = applyQuestProgress(updated, "mobility", 1);
      return updated;
    });

    setBoss((current) => ({
      ...current,
      health: Math.max(0, current.health - damage),
      contribution: current.contribution + damage
    }));
  }

  function toggleQuest(quest: Quest) {
    setQuests((current) =>
      current.map((item) => (item.id === quest.id ? { ...item, progress: item.progress >= item.target ? 0 : item.target } : item))
    );
  }

  function addFriend(friend: UserProfile) {
    persistProfile({ ...activeProfile, friends: [...activeProfile.friends, friend.id] });
    setFriendSearch("");
  }

  function signOut() {
    localStorage.removeItem(currentProfileKey);
    setProfile(null);
    setSelectedCosmetic(null);
    setQuests(initialQuests);
    setBoss(initialBoss);
    setActive("dashboard");
  }

  return (
    <div className={`app ${theme}`}>
      <div className="shell">
        <aside className="sidebar" aria-label="Primary navigation">
          <div className="brand">
            <div className="brandMark">A</div>
            <div>
              <strong>ASCEND</strong>
              <span>Fitness RPG</span>
            </div>
          </div>
          <nav>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} className={active === item.id ? "nav active" : "nav"} onClick={() => setActive(item.id)}>
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <button className="themeButton" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            <Moon size={18} />
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <button className="themeButton" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </aside>

        <main className="main">
          <header className="topbar">
            <div>
              <span className="eyebrow">ASCEND / Personal Season</span>
              <h1>{navItems.find((item) => item.id === active)?.label}</h1>
            </div>
            <div className="topActions">
              <button className="iconButton" aria-label="Notifications">
                <Bell size={18} />
              </button>
              <button className="primaryButton" onClick={() => completeWorkout(selectedWorkout)}>
                <Zap size={18} />
                Complete workout
              </button>
            </div>
          </header>

          <motion.section key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: "easeOut" }}>
            {active === "dashboard" && (
              <Dashboard
                profile={activeProfile}
                quests={quests}
                boss={boss}
                friendActivities={friendActivities}
                selectedWorkout={selectedWorkout}
                recovery={recovery}
                coachMessage={coachMessage}
                onComplete={() => completeWorkout(selectedWorkout)}
                onQuestToggle={toggleQuest}
              />
            )}
            {active === "profile" && (
              <Profile
                profile={activeProfile}
                totalStats={totalStats}
                selectedCosmetic={selectedCosmetic ?? activeProfile.cosmetics[0]}
                onSelectCosmetic={setSelectedCosmetic}
              />
            )}
            {active === "workouts" && <Workouts selectedWorkout={selectedWorkout} onSelectWorkout={setSelectedWorkout} onComplete={completeWorkout} />}
            {active === "quests" && <Quests profile={activeProfile} quests={quests} onQuestToggle={toggleQuest} />}
            {active === "community" && (
              <Community
                boss={boss}
                profile={activeProfile}
                friends={friends}
                friendActivities={friendActivities}
                search={friendSearch}
                searchResults={friendResults}
                onSearch={setFriendSearch}
                onAddFriend={addFriend}
              />
            )}
            {active === "progress" && <Progress profile={activeProfile} />}
          </motion.section>
        </main>
      </div>

      <nav className="mobileNav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={active === item.id ? "mobile active" : "mobile"} onClick={() => setActive(item.id)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function loadUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(usersKey);
    return raw ? (JSON.parse(raw) as UserProfile[]).map(unlockProgressionRewards) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: UserProfile[]) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function upsertUser(users: UserProfile[], profile: UserProfile): UserProfile[] {
  const existing = users.some((user) => user.id === profile.id);
  return existing ? users.map((user) => (user.id === profile.id ? profile : user)) : [...users, profile];
}

function loadCurrentProfile(): UserProfile | null {
  try {
    const currentId = localStorage.getItem(currentProfileKey);
    const users = loadUsers();
    if (currentId) return users.find((user) => user.id === currentId) ?? null;

    const legacy = localStorage.getItem("ascend-current-profile");
    if (!legacy) return null;
    const migrated = unlockProgressionRewards(JSON.parse(legacy) as UserProfile);
    const safeProfile = {
      ...migrated,
      friends: migrated.friends ?? [],
      activityLog: migrated.activityLog ?? [],
      progressHistory: migrated.progressHistory ?? []
    };
    saveUsers(upsertUser(users, safeProfile));
    localStorage.setItem(currentProfileKey, safeProfile.id);
    localStorage.removeItem("ascend-current-profile");
    return safeProfile;
  } catch {
    return null;
  }
}

function createProgressPoint(index: number, stats: UserProfile["stats"], streak: number, recovery: number): ProgressMetric {
  return {
    label: `W${index}`,
    strength: stats.Strength,
    endurance: stats.Endurance,
    consistency: Math.min(100, streak * 8),
    recovery
  };
}

function Onboarding({
  theme,
  onThemeToggle,
  onCreate
}: {
  theme: "dark" | "light";
  onThemeToggle: () => void;
  onCreate: (form: SignUpForm) => void;
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<SignUpForm>({
    name: "",
    email: "",
    goal: "Strength",
    experience: "Beginner",
    availableDays: 3,
    equipment: "",
    injuries: "None"
  });
  const previewProfile = useMemo(() => createStarterProfile(form), [form]);
  const totalSteps = 6;
  const canContinue = step === 0 ? form.name.trim().length > 1 && form.email.includes("@") : true;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < totalSteps - 1) {
      if (canContinue) setStep(step + 1);
      return;
    }
    onCreate(form);
  }

  return (
    <div className={`app ${theme}`}>
      <main className="signupShell">
        <section className="signupHero">
          <div className="brand">
            <div className="brandMark">A</div>
            <div>
              <strong>ASCEND</strong>
              <span>Fitness RPG</span>
            </div>
          </div>
          <span className="eyebrow">Step {step + 1} of {totalSteps} / starts at zero</span>
          <h1>{onboardingCopy[step].headline}</h1>
          <p>{onboardingCopy[step].body}</p>
          <div className="signupPreview">
            <AvatarStage profile={previewProfile} large />
          </div>
        </section>

        <form className="signupCard stepped" onSubmit={submit}>
          <div className="panelTitle">
            <div>
              <Shield size={18} />
              <h2>{onboardingCopy[step].title}</h2>
            </div>
            <button type="button" className="iconButton" onClick={onThemeToggle} aria-label="Toggle theme">
              <Moon size={18} />
            </button>
          </div>
          <ProgressBar value={Math.round(((step + 1) / totalSteps) * 100)} />
          {step === 0 && (
            <>
              <label>
                Name
                <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your training name" />
              </label>
              <label>
                Email
                <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
              </label>
            </>
          )}
          {step === 1 && (
            <ChoiceGrid
              value={form.goal}
              options={["Strength", "Muscle", "Weight loss", "Endurance", "General fitness"]}
              onChange={(goal) => setForm({ ...form, goal })}
            />
          )}
          {step === 2 && (
            <ChoiceGrid
              value={form.experience}
              options={["Beginner", "Intermediate", "Advanced"]}
              onChange={(experience) => setForm({ ...form, experience })}
            />
          )}
          {step === 3 && (
            <label>
              Training days per week
              <input min={1} max={7} type="range" value={form.availableDays} onChange={(event) => setForm({ ...form, availableDays: Number(event.target.value) })} />
              <strong className="rangeValue">{form.availableDays} days</strong>
            </label>
          )}
          {step === 4 && (
            <label>
              Equipment
              <textarea value={form.equipment} onChange={(event) => setForm({ ...form, equipment: event.target.value })} placeholder="Full gym, dumbbells, bodyweight, treadmill..." />
            </label>
          )}
          {step === 5 && (
            <label>
              Injury notes
              <textarea value={form.injuries} onChange={(event) => setForm({ ...form, injuries: event.target.value })} placeholder="None, knee sensitivity, shoulder history..." />
            </label>
          )}
          <div className="onboardingActions">
            <button className="secondaryButton" type="button" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>
              <ChevronLeft size={18} />
              Back
            </button>
            <button className="primaryButton" type="submit" disabled={!canContinue}>
              {step === totalSteps - 1 ? <Sparkles size={18} /> : <ChevronRight size={18} />}
              {step === totalSteps - 1 ? "Start from zero" : "Continue"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

const onboardingCopy = [
  {
    title: "Create identity",
    headline: "Your account begins at level 1.",
    body: "ASCEND will not preload fake progress. Your XP, stats, rewards and social graph start empty and build from your actions."
  },
  {
    title: "Choose goal",
    headline: "Pick the path your coach should bias toward.",
    body: "This tunes recommendations without giving you any gameplay advantage."
  },
  {
    title: "Set experience",
    headline: "Training age changes the advice.",
    body: "Beginner plans emphasize consistency, while advanced plans assume more tolerance for load and complexity."
  },
  {
    title: "Weekly rhythm",
    headline: "How many days can you really train?",
    body: "The coach will shape feedback around sustainable frequency instead of pretending every week is perfect."
  },
  {
    title: "Equipment",
    headline: "Tell ASCEND what tools you have.",
    body: "Your coach can suggest better substitutions when it knows your setup."
  },
  {
    title: "Recovery flags",
    headline: "Protect the body you are leveling.",
    body: "Injury notes influence coach feedback and keep recommendations grounded."
  }
];

function ChoiceGrid<T extends string>({ value, options, onChange }: { value: T; options: T[]; onChange: (value: T) => void }) {
  return (
    <div className="choiceGrid">
      {options.map((option) => (
        <button type="button" key={option} className={value === option ? "choice active" : "choice"} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

function Dashboard({
  profile,
  quests,
  boss,
  friendActivities,
  selectedWorkout,
  recovery,
  coachMessage,
  onComplete,
  onQuestToggle
}: {
  profile: UserProfile;
  quests: Quest[];
  boss: typeof initialBoss;
  friendActivities: FriendActivity[];
  selectedWorkout: Workout;
  recovery: string;
  coachMessage: string;
  onComplete: () => void;
  onQuestToggle: (quest: Quest) => void;
}) {
  const evolution = avatarEvolution(profile);

  return (
    <div className="dashboardGrid">
      <section className="heroPanel">
        <div className="heroCopy">
          <span className="eyebrow">Level {profile.level} / {evolution.stage} evolution</span>
          <h2>Train today. Build your stats. Let the character catch up.</h2>
          <div className="xpBlock">
            <div className="rowBetween">
              <span>{profile.xp.toLocaleString()} XP</span>
              <span>{profile.xpToNextLevel.toLocaleString()} XP</span>
            </div>
            <ProgressBar value={xpPercentage(profile)} />
          </div>
          <div className="heroActions">
            <button className="primaryButton" onClick={onComplete}>
              <Dumbbell size={18} />
              Start {selectedWorkout.name}
            </button>
            <span className="pill"><Flame size={15} /> {profile.streak} day streak</span>
          </div>
        </div>
        <AvatarStage profile={profile} />
      </section>

      <MetricCard icon={Trophy} label="Next evolution" value={evolution.stage} detail={evolution.next} />
      <MetricCard icon={HeartPulse} label="Recovery" value={recovery} detail={`${profile.recoveryScore}/100 - ${profile.goal} plan`} />
      <MetricCard icon={Swords} label="Boss health" value={`${bossHealthPercentage(boss)}%`} detail={`${boss.contribution.toLocaleString()} damage contributed`} />

      <section className="panel questsPanel">
        <PanelTitle icon={BadgeCheck} title="Daily quests" action="Tap to toggle" />
        <div className="questList">
          {quests.slice(0, 4).map((quest) => (
            <button key={quest.id} className="questItem" onClick={() => onQuestToggle(quest)}>
              <div>
                <strong>{quest.title}</strong>
                <span>{quest.reward}</span>
              </div>
              <ProgressRing value={questCompletion(quest)} />
            </button>
          ))}
        </div>
      </section>

      <section className="panel eventPanel">
        <PanelTitle icon={Swords} title={boss.name} action={boss.endsIn} />
        <p>Community boss in {boss.region}. Your real workouts contribute damage.</p>
        <ProgressBar value={bossHealthPercentage(boss)} reverse />
        <div className="rowBetween">
          <span>{boss.health.toLocaleString()} HP remaining</span>
          <strong>{boss.reward}</strong>
        </div>
      </section>

      <section className="panel feedPanel">
        <PanelTitle icon={Users} title="Friend activity" action={friendActivities.length ? "Live" : "No data"} />
        {friendActivities.length ? (
          friendActivities.map((item) => <ActivityRow item={item} key={item.id} />)
        ) : (
          <EmptyState title="No friend activity yet" body="Add friends in Social to see their real activity here." />
        )}
      </section>

      <section className="panel chartPanel">
        <PanelTitle icon={BarChart3} title="Recent progression" action={profile.progressHistory.length ? `${profile.progressHistory.length} sessions` : "No data"} />
        {profile.progressHistory.length ? <ProgressChart data={profile.progressHistory} /> : <EmptyState title="No progression chart yet" body="Complete workouts to create your own chart data." />}
      </section>

      <section className="panel coachPanel">
        <PanelTitle icon={Bot} title="AI coach" action="Adaptive" />
        <p>{coachMessage}</p>
      </section>
    </div>
  );
}

function Profile({
  profile,
  totalStats,
  selectedCosmetic,
  onSelectCosmetic
}: {
  profile: UserProfile;
  totalStats: number;
  selectedCosmetic: AvatarCosmetic;
  onSelectCosmetic: (cosmetic: AvatarCosmetic) => void;
}) {
  const evolution = avatarEvolution(profile);

  return (
    <div className="twoColumn">
      <section className="panel avatarPanel">
        <PanelTitle icon={Shield} title="Avatar evolution" action={`${evolution.stage} / ${totalStats} stat power`} />
        <AvatarStage profile={profile} selectedCosmetic={selectedCosmetic} large />
        <div className="evolutionTrack">
          <div>
            <strong>{evolution.dominant} path</strong>
            <span>{evolution.next}</span>
          </div>
          <ProgressBar value={evolution.percent} />
        </div>
        <div className="titleCloud">
          {profile.titles.map((title) => <span className="pill" key={title}>{title}</span>)}
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={Sparkles} title="RPG attributes" action={profile.archetype} />
        <div className="statGrid">
          {Object.entries(profile.stats).map(([stat, value]) => (
            <div className="statLine" key={stat}>
              <span>{stat}</span>
              <ProgressBar value={value} />
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </section>
      <section className="panel wide">
        <PanelTitle icon={Trophy} title="Cosmetic vault" action="Earned only" />
        <div className="cosmeticGrid">
          {profile.cosmetics.map((cosmetic) => (
            <button key={cosmetic.id} className={`cosmetic ${selectedCosmetic.id === cosmetic.id ? "selected" : ""} ${!cosmetic.unlocked ? "locked" : ""}`} onClick={() => onSelectCosmetic(cosmetic)}>
              <span>{cosmetic.slot}</span>
              <strong>{cosmetic.name}</strong>
              <em>{cosmetic.rarity}</em>
              <small>{cosmetic.source}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Workouts({ selectedWorkout, onSelectWorkout, onComplete }: { selectedWorkout: Workout; onSelectWorkout: (workout: Workout) => void; onComplete: (workout: Workout) => void }) {
  const categories = ["All", ...Array.from(new Set(workouts.map((workout) => workout.category)))];
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? workouts : workouts.filter((workout) => workout.category === filter);

  return (
    <div className="twoColumn">
      <section className="panel wide">
        <PanelTitle icon={Dumbbell} title="Workout builder" action="Custom sessions" />
        <div className="tabs">
          {categories.map((category) => (
            <button className={filter === category ? "active" : ""} key={category} onClick={() => setFilter(category)}>
              {category}
            </button>
          ))}
        </div>
        <div className="workoutCards">
          {visible.map((workout) => (
            <button key={workout.id} className={selectedWorkout.id === workout.id ? "workoutCard active" : "workoutCard"} onClick={() => onSelectWorkout(workout)}>
              <span>{workout.category}</span>
              <strong>{workout.name}</strong>
              <small>{workout.durationMin} min / {workout.intensity} / {workout.publicRating} rating</small>
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={Plus} title={selectedWorkout.name} action={`${workoutXp(selectedWorkout)} XP`} />
        <div className="exerciseList">
          {selectedWorkout.exercises.map((exercise) => (
            <div className="exerciseItem" key={exercise.id}>
              <strong>{exercise.exercise}</strong>
              <span>{exercise.sets} sets {exercise.reps ? `x ${exercise.reps}` : ""} {exercise.weightKg ? `@ ${exercise.weightKg} kg` : ""}</span>
              <small>{exercise.distanceKm ? `${exercise.distanceKm} km ` : ""}{exercise.timeMin ? `${exercise.timeMin} min ` : ""}{exercise.method} / {exercise.restSec}s rest</small>
            </div>
          ))}
        </div>
        <div className="builderActions">
          <button className="secondaryButton"><RefreshCcw size={16} /> Duplicate</button>
          <button className="secondaryButton">Share</button>
          <button className="primaryButton" onClick={() => onComplete(selectedWorkout)}><Zap size={16} /> Complete</button>
        </div>
      </section>
    </div>
  );
}

function Quests({ profile, quests, onQuestToggle }: { profile: UserProfile; quests: Quest[]; onQuestToggle: (quest: Quest) => void }) {
  const achievements = profileAchievements(profile);

  return (
    <div className="twoColumn">
      <section className="panel">
        <PanelTitle icon={BadgeCheck} title="Quest board" action="Daily / weekly / event" />
        <div className="questBoard">
          {quests.map((quest) => (
            <button key={quest.id} className="questCard" onClick={() => onQuestToggle(quest)}>
              <span>{quest.cadence}</span>
              <strong>{quest.title}</strong>
              <ProgressBar value={questCompletion(quest)} />
              <small>{quest.progress.toLocaleString()} / {quest.target.toLocaleString()} - {quest.reward}</small>
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={Trophy} title="Achievements" action="Your data" />
        <div className="achievementList">
          {achievements.map((achievement) => (
            <div className={`achievement ${achievement.unlocked ? "unlocked" : ""}`} key={achievement.id}>
              <div>
                <span>{achievement.rarity}</span>
                <strong>{achievement.title}</strong>
                <small>{achievement.description}</small>
              </div>
              <ProgressRing value={questCompletion(achievement)} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Community({
  boss,
  profile,
  friends,
  friendActivities,
  search,
  searchResults,
  onSearch,
  onAddFriend
}: {
  boss: typeof initialBoss;
  profile: UserProfile;
  friends: UserProfile[];
  friendActivities: FriendActivity[];
  search: string;
  searchResults: UserProfile[];
  onSearch: (value: string) => void;
  onAddFriend: (friend: UserProfile) => void;
}) {
  const leaderboard = friends.length ? [profile, ...friends].sort((a, b) => b.xp + b.level * 1000 - (a.xp + a.level * 1000)) : [];

  return (
    <div className="twoColumn">
      <section className="panel wide">
        <PanelTitle icon={UserPlus} title="Add friends" action="Local users only" />
        <label className="searchBox">
          <Search size={18} />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search by user name" />
        </label>
        {search.trim() && !searchResults.length && <EmptyState title="No users found" body="Only real local accounts created on this device can appear here." />}
        <div className="friendGrid">
          {searchResults.map((result) => (
            <button className="friendCard" key={result.id} onClick={() => onAddFriend(result)}>
              <AvatarStage profile={result} />
              <strong>{result.name}</strong>
              <span>Level {result.level} / {avatarEvolution(result).stage}</span>
              <small>Add friend</small>
            </button>
          ))}
        </div>
      </section>
      <section className="panel wide">
        <PanelTitle icon={Swords} title="Community boss battle" action={boss.endsIn} />
        <div className="bossArena">
          <div className="bossOrb"><Swords size={58} /></div>
          <div>
            <h2>{boss.name}</h2>
            <p>Boss damage comes from completed workouts. Friend comparison unlocks after you add friends.</p>
            <ProgressBar value={bossHealthPercentage(boss)} reverse />
            <div className="rowBetween">
              <span>{boss.contribution.toLocaleString()} personal damage</span>
              <strong>{boss.reward}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={ChevronUp} title="Friend leaderboard" action={leaderboard.length ? "Unlocked" : "No data"} />
        {leaderboard.length ? (
          <div className="leaderboard">
            {leaderboard.map((standing, index) => (
              <div className="standing" key={standing.id}>
                <strong>#{index + 1}</strong>
                <span>{standing.name}</span>
                <em>{(standing.xp + standing.level * 1000).toLocaleString()} score</em>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No friend leaderboard yet" body="Add friends before social rankings appear." />
        )}
      </section>
      <section className="panel">
        <PanelTitle icon={Users} title="Friend activity" action={friendActivities.length ? "Live" : "No data"} />
        {friendActivities.length ? friendActivities.map((item) => <ActivityRow item={item} key={item.id} />) : <EmptyState title="No friend activity yet" body="Friend workouts will appear here after they exist." />}
      </section>
      <section className="panel wide">
        <PanelTitle icon={Trophy} title="Friend profiles" action={friends.length ? `${friends.length} added` : "No data"} />
        {friends.length ? (
          <div className="friendGrid">
            {friends.map((friend) => (
              <article className="friendProfile" key={friend.id}>
                <AvatarStage profile={friend} />
                <div>
                  <strong>{friend.name}</strong>
                  <span>Level {friend.level} / {avatarEvolution(friend).stage}</span>
                  <small>{profileAchievements(friend).filter((achievement) => achievement.unlocked).length} achievements unlocked</small>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No friend profiles yet" body="Search for existing local users and add them to reveal their profile data." />
        )}
      </section>
    </div>
  );
}

function Progress({ profile }: { profile: UserProfile }) {
  const evolution = avatarEvolution(profile);

  return (
    <div className="twoColumn">
      <section className="panel wide">
        <PanelTitle icon={BarChart3} title="Training analytics" action={profile.progressHistory.length ? "Your sessions" : "No data"} />
        {profile.progressHistory.length ? <ProgressLineChart data={profile.progressHistory} /> : <EmptyState title="No analytics yet" body="Complete workouts to create real progress data." />}
      </section>
      <section className="panel">
        <PanelTitle icon={Trophy} title="Milestone predictions" action={profile.progressHistory.length ? "Based on activity" : "Waiting"} />
        {profile.progressHistory.length ? (
          <div className="predictionList">
            <Prediction label="Level 30" value={predictedMilestone(profile.level, 1.2, 30)} />
            <Prediction label="Next evolution" value={evolution.next} />
            <Prediction label="Diamond promotion lock" value={predictedMilestone(profile.xp, 950, 15000)} />
          </div>
        ) : (
          <EmptyState title="No projections yet" body="ASCEND waits for your own activity before projecting milestones." />
        )}
      </section>
      <section className="panel wide">
        <PanelTitle icon={Activity} title="Training load" action={profile.progressHistory.length ? "Personal" : "No data"} />
        {profile.progressHistory.length ? <ProgressBarChart data={profile.progressHistory} /> : <EmptyState title="No training load yet" body="Your completed sessions will populate this chart." />}
      </section>
    </div>
  );
}

function AvatarStage({ profile, selectedCosmetic, large = false }: { profile: UserProfile; selectedCosmetic?: AvatarCosmetic; large?: boolean }) {
  const evolution = avatarEvolution(profile);

  return (
    <div className={`${large ? "avatarStage large" : "avatarStage"} ${evolution.stage.toLowerCase()} ${evolution.dominant.toLowerCase()}`}>
      <div className="avatarGlow" />
      <div className="avatarModel">
        <div className="avatarShadow" />
        <div className="characterHead">
          <div className="characterHair" />
          <div className="characterFace">
            <span />
            <span />
          </div>
        </div>
        <div className="characterNeck" />
        <div className="characterTorso">
          <div className="chestPlate">
            <Shield size={large ? 34 : 24} />
          </div>
          <div className="pauldron left" />
          <div className="pauldron right" />
          <div className="arm upper left" />
          <div className="arm upper right" />
          <div className="arm lower left" />
          <div className="arm lower right" />
          <div className="gauntlet left" />
          <div className="gauntlet right" />
          <div className="belt" />
          <div className="leg left" />
          <div className="leg right" />
          <div className="boot left" />
          <div className="boot right" />
          <div className="avatarAura" />
        </div>
        <strong>{profile.name}</strong>
        <span>{selectedCosmetic?.name ?? profile.cosmetics[0]?.name} / {evolution.stage}</span>
      </div>
    </div>
  );
}

function ProgressChart({ data }: { data: ProgressMetric[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="strength" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor="#75f4c8" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#75f4c8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
        <XAxis dataKey="label" stroke="var(--muted-text)" />
        <YAxis hide />
        <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", color: "var(--text)" }} />
        <Area type="monotone" dataKey="strength" stroke="#75f4c8" fill="url(#strength)" />
        <Line type="monotone" dataKey="endurance" stroke="#8fb7ff" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function ProgressLineChart({ data }: { data: ProgressMetric[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
        <XAxis dataKey="label" stroke="var(--muted-text)" />
        <YAxis stroke="var(--muted-text)" />
        <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", color: "var(--text)" }} />
        <Line type="monotone" dataKey="strength" stroke="#75f4c8" strokeWidth={3} />
        <Line type="monotone" dataKey="endurance" stroke="#8fb7ff" strokeWidth={3} />
        <Line type="monotone" dataKey="consistency" stroke="#ffd166" strokeWidth={3} />
        <Line type="monotone" dataKey="recovery" stroke="#ff8fab" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function ProgressBarChart({ data }: { data: ProgressMetric[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
        <XAxis dataKey="label" stroke="var(--muted-text)" />
        <YAxis hide />
        <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", color: "var(--text)" }} />
        <Bar dataKey="strength" fill="#75f4c8" radius={[6, 6, 0, 0]} />
        <Bar dataKey="endurance" fill="#8fb7ff" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function ActivityRow({ item }: { item: FriendActivity }) {
  return (
    <div className="feedItem">
      <div className="avatarTiny">{item.name[0]}</div>
      <div>
        <strong>{item.name}</strong>
        <span>{item.action}</span>
      </div>
      <em>{item.xp ? `+${item.xp} XP` : item.timeAgo}</em>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="emptyState">
      <strong>{title}</strong>
      <span>{body}</span>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail }: { icon: typeof Activity; label: string; value: string; detail: string }) {
  return (
    <section className="metricCard">
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </section>
  );
}

function PanelTitle({ icon: Icon, title, action }: { icon: typeof Activity; title: string; action: string }) {
  return (
    <div className="panelTitle">
      <div>
        <Icon size={18} />
        <h2>{title}</h2>
      </div>
      <span>{action}</span>
    </div>
  );
}

function ProgressBar({ value, reverse = false }: { value: number; reverse?: boolean }) {
  return (
    <div className="progressTrack" aria-label={`${value}%`}>
      <div className={reverse ? "progressFill reverse" : "progressFill"} style={{ width: `${value}%` }} />
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  return (
    <div className="ring" style={{ background: `conic-gradient(var(--accent) ${value * 3.6}deg, var(--surface) 0deg)` }}>
      <span>{value}%</span>
    </div>
  );
}

function Prediction({ label, value }: { label: string; value: string }) {
  return (
    <div className="prediction">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
