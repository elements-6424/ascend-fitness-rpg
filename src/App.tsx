import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bell,
  Bot,
  ChevronUp,
  Dumbbell,
  Eye,
  Flame,
  HeartPulse,
  LogOut,
  Moon,
  Plus,
  RefreshCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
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
import { achievements, friendFeed, initialBoss, initialProfile, initialQuests, progressMetrics, standings, workouts } from "./mockData";
import {
  applyQuestProgress,
  applyStatGains,
  avatarEvolution,
  bossHealthPercentage,
  coachFeedback,
  createStarterProfile,
  predictedMilestone,
  questCompletion,
  recoveryLabel,
  unlockProgressionRewards,
  workoutBossDamage,
  workoutStatGains,
  workoutXp,
  xpPercentage
} from "./logic";
import type { AvatarCosmetic, Quest, SignUpForm, UserProfile, Workout } from "./types";

const storageKey = "ascend-current-profile";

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
  const [profile, setProfile] = useState<UserProfile | null>(() => loadStoredProfile());
  const [quests, setQuests] = useState(initialQuests);
  const [boss, setBoss] = useState(initialBoss);
  const [selectedWorkout, setSelectedWorkout] = useState(workouts[0]);
  const [selectedCosmetic, setSelectedCosmetic] = useState<AvatarCosmetic | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [feed, setFeed] = useState(friendFeed);

  useEffect(() => {
    if (profile) localStorage.setItem(storageKey, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (profile && !selectedCosmetic) setSelectedCosmetic(profile.cosmetics[0]);
  }, [profile, selectedCosmetic]);

  if (!profile) {
    return (
      <SignUpScreen
        theme={theme}
        onThemeToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
        onCreate={(form) => {
          const nextProfile = createStarterProfile(form);
          setProfile(nextProfile);
          setSelectedCosmetic(nextProfile.cosmetics[0]);
          setFeed([{ id: "welcome", name: "Coach", action: `welcomed ${nextProfile.name} to ASCEND`, xp: 0, timeAgo: "now" }, ...friendFeed.slice(0, 3)]);
        }}
        onDemo={() => {
          setProfile(initialProfile);
          setSelectedCosmetic(initialProfile.cosmetics[0]);
        }}
      />
    );
  }

  const activeProfile = profile;
  const totalStats = Object.values(activeProfile.stats).reduce((sum, value) => sum + value, 0);
  const recovery = recoveryLabel(activeProfile.recoveryScore);
  const coachMessage = coachFeedback(activeProfile, selectedWorkout);

  function completeWorkout(workout: Workout) {
    const currentName = activeProfile.name;
    const earnedXp = workoutXp(workout);
    const damage = workoutBossDamage(workout);
    const statGains = workoutStatGains(workout);
    const volume = workout.exercises.reduce((total, exercise) => total + (exercise.weightKg ?? 0) * (exercise.reps ?? 0) * exercise.sets, 0);
    const distance = workout.exercises.reduce((total, exercise) => total + (exercise.distanceKm ?? 0), 0);

    setProfile((current) => {
      if (!current) return current;
      const nextXp = current.xp + earnedXp;
      const levelUp = nextXp >= current.xpToNextLevel;
      const nextProfile = {
        ...current,
        level: current.level + (levelUp ? 1 : 0),
        xp: levelUp ? nextXp - current.xpToNextLevel : nextXp,
        xpToNextLevel: levelUp ? current.xpToNextLevel + 850 : current.xpToNextLevel,
        coins: current.coins + Math.round(earnedXp / 8),
        streak: current.streak + 1,
        recoveryScore: Math.min(100, Math.max(45, current.recoveryScore - (workout.intensity === "Hard" ? 8 : workout.intensity === "Moderate" ? 5 : -4))),
        stats: applyStatGains(current.stats, statGains)
      };
      return unlockProgressionRewards(nextProfile);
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

    setFeed((current) => [
      { id: crypto.randomUUID(), name: currentName, action: `completed ${workout.name}`, xp: earnedXp, timeAgo: "now" },
      ...current.slice(0, 3)
    ]);
  }

  function toggleQuest(quest: Quest) {
    setQuests((current) =>
      current.map((item) => (item.id === quest.id ? { ...item, progress: item.progress >= item.target ? 0 : item.target } : item))
    );
  }

  function signOut() {
    localStorage.removeItem(storageKey);
    setProfile(null);
    setSelectedCosmetic(null);
    setQuests(initialQuests);
    setBoss(initialBoss);
    setFeed(friendFeed);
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
              <span className="eyebrow">ASCEND / Season 04 / Titan Arena</span>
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

          <motion.section
            key={active}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
          >
            {active === "dashboard" && (
              <Dashboard
                profile={activeProfile}
                quests={quests}
                boss={boss}
                feed={feed}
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
            {active === "workouts" && (
              <Workouts selectedWorkout={selectedWorkout} onSelectWorkout={setSelectedWorkout} onComplete={completeWorkout} />
            )}
            {active === "quests" && <Quests quests={quests} onQuestToggle={toggleQuest} />}
            {active === "community" && <Community boss={boss} feed={feed} />}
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

function loadStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? unlockProgressionRewards(JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function SignUpScreen({
  theme,
  onThemeToggle,
  onCreate,
  onDemo
}: {
  theme: "dark" | "light";
  onThemeToggle: () => void;
  onCreate: (form: SignUpForm) => void;
  onDemo: () => void;
}) {
  const [form, setForm] = useState<SignUpForm>({
    name: "",
    email: "",
    goal: "Strength",
    experience: "Beginner",
    availableDays: 3,
    equipment: "Home dumbbells",
    injuries: "None"
  });
  const previewProfile = useMemo(() => createStarterProfile(form), [form]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
          <span className="eyebrow">New account / zero progression</span>
          <h1>Build a character by building yourself.</h1>
          <p>Your account starts at level 1 with 0 XP, 0 coins and 0 stats. The coach adapts to your goal, schedule, equipment and injury notes as your avatar evolves.</p>
          <div className="signupPreview">
            <AvatarStage profile={previewProfile} large />
          </div>
        </section>

        <form className="signupCard" onSubmit={submit}>
          <div className="panelTitle">
            <div>
              <Shield size={18} />
              <h2>Create profile</h2>
            </div>
            <button type="button" className="iconButton" onClick={onThemeToggle} aria-label="Toggle theme">
              <Moon size={18} />
            </button>
          </div>
          <label>
            Name
            <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your training name" />
          </label>
          <label>
            Email
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
          </label>
          <div className="formGrid">
            <label>
              Goal
              <select value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value as SignUpForm["goal"] })}>
                <option>Strength</option>
                <option>Muscle</option>
                <option>Weight loss</option>
                <option>Endurance</option>
                <option>General fitness</option>
              </select>
            </label>
            <label>
              Experience
              <select value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value as SignUpForm["experience"] })}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
          </div>
          <label>
            Training days per week
            <input min={1} max={7} type="number" value={form.availableDays} onChange={(event) => setForm({ ...form, availableDays: Number(event.target.value) })} />
          </label>
          <label>
            Equipment
            <input value={form.equipment} onChange={(event) => setForm({ ...form, equipment: event.target.value })} placeholder="Full gym, dumbbells, bodyweight..." />
          </label>
          <label>
            Injury notes
            <textarea value={form.injuries} onChange={(event) => setForm({ ...form, injuries: event.target.value })} placeholder="None, knee sensitivity, shoulder history..." />
          </label>
          <button className="primaryButton" type="submit">
            <Sparkles size={18} />
            Start from zero
          </button>
          <button className="secondaryButton" type="button" onClick={onDemo}>
            <Eye size={18} />
            View demo profile
          </button>
        </form>
      </main>
    </div>
  );
}

function Dashboard({
  profile,
  quests,
  boss,
  feed,
  selectedWorkout,
  recovery,
  coachMessage,
  onComplete,
  onQuestToggle
}: {
  profile: UserProfile;
  quests: Quest[];
  boss: typeof initialBoss;
  feed: typeof friendFeed;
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
          <h2>Train today. Move the world boss. Unlock the next legend.</h2>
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
        <p>Community boss in {boss.region}. Every kilo, kilometre and minute contributes damage.</p>
        <ProgressBar value={bossHealthPercentage(boss)} reverse />
        <div className="rowBetween">
          <span>{boss.health.toLocaleString()} HP remaining</span>
          <strong>{boss.reward}</strong>
        </div>
      </section>

      <section className="panel feedPanel">
        <PanelTitle icon={Users} title="Friend activity" action="Live" />
        {feed.map((item) => (
          <div className="feedItem" key={item.id}>
            <div className="avatarTiny">{item.name[0]}</div>
            <div>
              <strong>{item.name}</strong>
              <span>{item.action}</span>
            </div>
            <em>{item.xp ? `+${item.xp} XP` : item.timeAgo}</em>
          </div>
        ))}
      </section>

      <section className="panel chartPanel">
        <PanelTitle icon={BarChart3} title="Recent progression" action="6 days" />
        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={progressMetrics}>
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
            <button
              key={cosmetic.id}
              className={`cosmetic ${selectedCosmetic.id === cosmetic.id ? "selected" : ""} ${!cosmetic.unlocked ? "locked" : ""}`}
              onClick={() => onSelectCosmetic(cosmetic)}
            >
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

function Workouts({
  selectedWorkout,
  onSelectWorkout,
  onComplete
}: {
  selectedWorkout: Workout;
  onSelectWorkout: (workout: Workout) => void;
  onComplete: (workout: Workout) => void;
}) {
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

function Quests({ quests, onQuestToggle }: { quests: Quest[]; onQuestToggle: (quest: Quest) => void }) {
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
        <PanelTitle icon={Trophy} title="Achievements" action="Collection" />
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

function Community({ boss, feed }: { boss: typeof initialBoss; feed: typeof friendFeed }) {
  return (
    <div className="twoColumn">
      <section className="panel wide">
        <PanelTitle icon={Swords} title="Community boss battle" action={boss.endsIn} />
        <div className="bossArena">
          <div className="bossOrb"><Swords size={58} /></div>
          <div>
            <h2>{boss.name}</h2>
            <p>All squads are pushing the Titan Arena health bar down together. Your contribution is locked to real activity.</p>
            <ProgressBar value={bossHealthPercentage(boss)} reverse />
            <div className="rowBetween">
              <span>{boss.contribution.toLocaleString()} personal damage</span>
              <strong>{boss.reward}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={ChevronUp} title="Diamond league" action="Weekly" />
        <div className="leaderboard">
          {standings.map((standing) => (
            <div className="standing" key={standing.name}>
              <strong>#{standing.rank}</strong>
              <span>{standing.name}</span>
              <em>{standing.score.toLocaleString()} XP</em>
              <small>{standing.change > 0 ? `+${standing.change}` : standing.change}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={Users} title="Social feed" action="Squad" />
        {feed.map((item) => (
          <div className="feedItem" key={item.id}>
            <div className="avatarTiny">{item.name[0]}</div>
            <div>
              <strong>{item.name}</strong>
              <span>{item.action}</span>
            </div>
            <em>{item.timeAgo}</em>
          </div>
        ))}
      </section>
      <section className="panel">
        <PanelTitle icon={Zap} title="Duels" action="Open challenges" />
        <div className="duelCard">
          <strong>Theo challenged you</strong>
          <span>Highest bench volume before Sunday night.</span>
          <button className="primaryButton">Accept duel</button>
        </div>
        <div className="duelCard">
          <strong>Fantasy fitness league</strong>
          <span>You are projected 62 points ahead this week.</span>
          <button className="secondaryButton">View roster</button>
        </div>
      </section>
    </div>
  );
}

function Progress({ profile }: { profile: UserProfile }) {
  const evolution = avatarEvolution(profile);

  return (
    <div className="twoColumn">
      <section className="panel wide">
        <PanelTitle icon={BarChart3} title="Training analytics" action="Projected" />
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={progressMetrics}>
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
      </section>
      <section className="panel">
        <PanelTitle icon={Trophy} title="Milestone predictions" action="AI estimates" />
        <div className="predictionList">
          <Prediction label="Level 30" value={predictedMilestone(profile.level, 1.2, 30)} />
          <Prediction label="Next evolution" value={evolution.next} />
          <Prediction label="Diamond promotion lock" value={predictedMilestone(profile.xp, 950, 15000)} />
        </div>
      </section>
      <section className="panel wide">
        <PanelTitle icon={Activity} title="Weekly training load" action="Balanced" />
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={progressMetrics}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="label" stroke="var(--muted-text)" />
            <YAxis hide />
            <Tooltip contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", color: "var(--text)" }} />
            <Bar dataKey="strength" fill="#75f4c8" radius={[6, 6, 0, 0]} />
            <Bar dataKey="endurance" fill="#8fb7ff" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}

function AvatarStage({ profile, selectedCosmetic, large = false }: { profile: UserProfile; selectedCosmetic?: AvatarCosmetic; large?: boolean }) {
  const evolution = avatarEvolution(profile);

  return (
    <div className={`${large ? "avatarStage large" : "avatarStage"} ${evolution.stage.toLowerCase()} ${evolution.dominant.toLowerCase()}`}>
      <div className="avatarGlow" />
      <div className="avatarBody">
        <div className="avatarHead" />
        <div className="avatarTorso">
          <div className="avatarCore"><Shield size={large ? 32 : 24} /></div>
          <div className="avatarArm left" />
          <div className="avatarArm right" />
          <div className="avatarLeg left" />
          <div className="avatarLeg right" />
          <div className="avatarAura" />
        </div>
        <strong>{profile.name}</strong>
        <span>{selectedCosmetic?.name ?? profile.cosmetics[0]?.name} / {evolution.stage}</span>
      </div>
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
