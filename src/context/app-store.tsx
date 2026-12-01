import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { catchUp, dayTitle, generatePlan, type CodeComfort, type GenerateInput, type KnownSkill, type PlanDay, type RoleMode } from "@/lib/plan";
import { applyMissed, dayCompleteXp, dayTasks, isoDate, missedDays, weekKey, XP } from "@/lib/progress";
import { swapFirstTwo } from "@/lib/ranked";
import { load, save, clear } from "@/lib/storage";
import { topicById, topicsForSkill } from "@/data/topics";
import type { TypeId } from "@/data/thinkingTypes";
import { selectAnswer, type Feedback, type FinderResult } from "@/lib/roleFinder";
import { EMPTY_CAREER, type CareerState } from "@/lib/career";
import { canTick, checkSubmission, dayReady, quizPassed, stepXp } from "@/lib/dayRules";

export type Answers = { year: string | null; hours: string | null; knowsRole: "yes" | "no" | null };
export type Profile = { name: string; phone: string; email: string };
export type Preferences = {
  videoLanguages: string[];
  roles: { id: string; rank: number }[];
  learnLanguages: string[];
  knownLanguages: string[];
  knownSkills: KnownSkill[];
  codeComfort: CodeComfort | null;
  roleMode: RoleMode;
  /** 1st role's share in Blend mode (90, 80, 70 or 50). */
  blendSplit: number;
  days: number | null;
};
/** Learning progress. Keyed per day number / topic id / skill id — never per role. */
export type Learn = {
  doneCount: number;
  tasks: Record<string, string[]>;
  weak: string[]; notes: Record<string, string>; quizBest: Record<string, number>;
  saved: string[]; watched: string[];
  /** Steps that already gave XP, per day number (XP is given only once per step). */
  awarded?: Record<string, string[]>;
  /** Practice work the student submitted, per day number. Private to the student. */
  submissions?: Record<string, Submission>;
  /** The latest quiz attempt (for the next-day "fresh set" nudge) and the nudge already shown. */
  lastQuiz?: { topicId: string; score: number; at: string };
  quizNudgeSeen?: string;
  xp: number; streak: number; bestStreak: number; freezesLeft: number; freezeWeek: string;
  activity: string[]; minutes: number; focusSessions: number;
  lastActive: string | null; checkedOn: string | null;
  adjust: { missed: number; mode: "respread" | "extend"; seen: boolean } | null;
  bySkill: Record<string, number>;
  lastRecapWeek: number;
};
/** One practice submission (text or code), kept with its date, day, topic and skill. */
/** aiCheck: Bunny's verdict on this work (feedback only, never blocks). Cleared when the work is replaced. */
export type Submission = { text: string; at: string; day: number; topic: string; skill: string; fileName?: string; aiCheck?: { verdict: "complete" | "partial" | "mismatch"; feedback: string; at: string } };
export type Progress = {
  daysDone: number; totalDays: number; xp: number; streak: number; freezesLeft: number;
  tasksToday: number; tasksDoneToday: number; todayTopic: string; tomorrowTopic: string;
  bySkill: Record<string, number>;
};
export type DaySummary = { n: number; tasks: number; minutes: number; streak: number; xp: number };
type Theme = "dark" | "light";
/** Role-finder state: answers, taster feedback and every past result (for the Master Prompt later). */
export type Finder = { answers: Record<string, string[]>; tasters: Partial<Record<TypeId, Feedback>>; history: FinderResult[] };
const EMPTY_FINDER: Finder = { answers: {}, tasters: {}, history: [] };

/** Everything that belongs to one student — what gets saved online. */
export type Snapshot = {
  answers: Answers; preferences: Preferences; finder: Finder; profile: Profile;
  learn: Learn; career: CareerState; theme: Theme; sounds: boolean;
};

type Store = {
  hydrated: boolean;
  /** True once the signed-in student's online progress has been loaded (or there is no student). */
  /** True once cloud progress is loaded (or we know there is none). */
  synced: boolean;
  /** WHICH account the data was synced for ("signed-out" when nobody is signed in). Prevents acting on stale data right after a new sign-in. */
  syncedFor: string | null;
  setSynced: (forUid: string | null) => void;
  /** The student's whole state, for saving online. */
  snapshot: Snapshot;
  /** Replace everything with saved state (e.g. progress loaded from the cloud). */
  replaceAll: (s: Partial<Snapshot>) => void;
  /** Forget this student on this device (sign out). */
  clearAll: () => void;
  answers: Answers; setAnswer: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  preferences: Preferences; setPref: <K extends keyof Preferences>(k: K, v: Preferences[K]) => void;
  roleIds: string[]; displayRoleIds: string[]; setRoleIds: (ids: string[]) => void; swapRoles: () => void;
  finder: Finder; setFinderAnswer: (q: string, v: string[]) => void; setTaster: (t: TypeId, f: Feedback) => void;
  saveFinderResult: (r: FinderResult) => void; retakeFinder: () => void;
  profile: Profile; setProfile: (p: Profile) => void;
  /** Job Ready hub state (checklist, resume, interview, aptitude, coding, tracker, badges). */
  career: CareerState; updateCareer: (fn: (c: CareerState) => CareerState) => void;
  progress: Progress; addXp: (n: number) => void;
  plan: PlanDay[]; currentDay: number; learn: Learn;
  toggleTask: (n: number, task: string) => boolean;
  dismissQuizNudge: (key: string) => void;
  markVideoOpened: (n: number) => boolean;
  passQuiz: (n: number, score: number) => boolean;
  submitPractice: (n: number, text: string, meta: { topic: string; skill: string; fileName?: string }) => { ok: true } | { ok: false; reason: string };
  setSubmissionCheck: (n: number, check: NonNullable<Submission["aiCheck"]>) => void;
  editSubmission: (n: number, text: string, fileName?: string) => { ok: true } | { ok: false; reason: string };
  completeDay: (n: number) => DaySummary | null;
  setWeak: (topicId: string, on: boolean) => void;
  setNote: (topicId: string, text: string) => void;
  setQuizScore: (topicId: string, score: number) => void;
  toggleSaved: (topicId: string) => void; markWatched: (topicId: string) => void;
  addFocusSession: (minutes: number) => void;
  setAdjustMode: (mode: "respread" | "extend") => void; dismissAdjust: () => void;
  markRecapSeen: (week: number) => void;
  resetProgress: () => void;
  theme: Theme; toggleTheme: () => void;
  sounds: boolean; setSounds: (v: boolean) => void;
};

const Ctx = createContext<Store | null>(null);
const DEMO_ROLES = [{ id: "frontend", rank: 1 }, { id: "data-analyst", rank: 2 }];

const EMPTY_PREFS: Preferences = { videoLanguages: [], roles: [], learnLanguages: [], knownLanguages: [], knownSkills: [], codeComfort: null, roleMode: "blend", blendSplit: 70, days: null };
const FRESH: Learn = {
  doneCount: 0, tasks: {}, weak: [], notes: {}, quizBest: {}, saved: [], watched: [],
  xp: 0, streak: 0, bestStreak: 0, freezesLeft: 1, freezeWeek: "", activity: [], minutes: 0, focusSessions: 0,
  lastActive: null, checkedOn: null, adjust: null, bySkill: {}, lastRecapWeek: 0,
};
const EMPTY_ANSWERS: Answers = { year: null, hours: null, knowsRole: null };
const EMPTY_PROFILE: Profile = { name: "", phone: "", email: "" };
const STUDENT_KEYS = ["answers", "preferences", "finder", "profile", "learn", "career"] as const;

/** Daily housekeeping: weekly streak freeze, missed days, catch-up banner. */
function dailyCheck(learn: Learn, now: Date): Learn {
  const today = isoDate(now);
  let l = learn;
  const wk = weekKey(now);
  if (l.freezeWeek !== wk) l = { ...l, freezeWeek: wk, freezesLeft: 1 };
  if (l.checkedOn !== today) {
    const missed = missedDays(l.lastActive, today);
    const s = applyMissed(l.streak, l.freezesLeft, missed);
    l = { ...l, checkedOn: today, streak: s.streak, freezesLeft: s.freezesLeft };
    if (missed >= 2) l = { ...l, adjust: { missed: (l.adjust?.missed ?? 0) + missed, mode: "respread", seen: false } };
  }
  return l;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [syncedFor, setSynced] = useState<string | null>(null);
  const synced = syncedFor !== null;
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [preferences, setPreferences] = useState<Preferences>(EMPTY_PREFS);
  const [finder, setFinder] = useState<Finder>(EMPTY_FINDER);
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [learn, setLearn] = useState<Learn>(FRESH);
  const [career, setCareer] = useState<CareerState>(EMPTY_CAREER);
  const [theme, setTheme] = useState<Theme>("dark");
  const [sounds, setSounds] = useState(false);

  // Hydrate from storage on the device only (SSR renders defaults).
  useEffect(() => {
    const now = new Date();
    setAnswers((a) => load("answers", a));
    setPreferences((p) => ({ ...p, ...load<Partial<Preferences>>("preferences", {}) }));
    setFinder((f) => ({ ...f, ...load<Partial<Finder>>("finder", {}) }));
    setProfile((p) => load("profile", p));
    setCareer((c) => ({ ...c, ...load<Partial<CareerState>>("career", {}) }));
    setTheme(load<Theme>("theme", "dark"));
    setSounds(load("sounds", false));
    // New students start fresh (no demo progress).
    setLearn(dailyCheck({ ...FRESH, ...load<Partial<Learn>>("learn", {}) }, now));
    setHydrated(true);
  }, []);

  const replaceAll = useCallback((s: Partial<Snapshot>) => {
    setAnswers({ ...EMPTY_ANSWERS, ...(s.answers ?? {}) });
    setPreferences({ ...EMPTY_PREFS, ...(s.preferences ?? {}) });
    setFinder({ ...EMPTY_FINDER, ...(s.finder ?? {}) });
    setProfile({ ...EMPTY_PROFILE, ...(s.profile ?? {}) });
    setCareer({ ...EMPTY_CAREER, ...(s.career ?? {}) });
    if (s.theme) setTheme(s.theme);
    if (typeof s.sounds === "boolean") setSounds(s.sounds);
    setLearn(dailyCheck({ ...FRESH, ...(s.learn ?? {}) }, new Date()));
  }, []);

  const clearAll = useCallback(() => {
    STUDENT_KEYS.forEach((k) => clear(k));
    const now = new Date();
    setAnswers(EMPTY_ANSWERS);
    setPreferences(EMPTY_PREFS);
    setFinder(EMPTY_FINDER);
    setProfile(EMPTY_PROFILE);
    setCareer(EMPTY_CAREER);
    setLearn({ ...FRESH, freezeWeek: weekKey(now), checkedOn: isoDate(now) });
  }, []);

  useEffect(() => { if (hydrated) save("answers", answers); }, [hydrated, answers]);
  useEffect(() => { if (hydrated) save("preferences", preferences); }, [hydrated, preferences]);
  useEffect(() => { if (hydrated) save("finder", finder); }, [hydrated, finder]);
  useEffect(() => { if (hydrated) save("profile", profile); }, [hydrated, profile]);
  useEffect(() => { if (hydrated) save("learn", learn); }, [hydrated, learn]);
  useEffect(() => { if (hydrated) save("career", career); }, [hydrated, career]);
  useEffect(() => { if (hydrated) save("sounds", sounds); }, [hydrated, sounds]);
  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    if (hydrated) save("theme", theme);
  }, [theme, hydrated]);

  const setAnswer = useCallback(<K extends keyof Answers>(k: K, v: Answers[K]) => setAnswers((a) => ({ ...a, [k]: v })), []);
  const setPref = useCallback(<K extends keyof Preferences>(k: K, v: Preferences[K]) => setPreferences((p) => ({ ...p, [k]: v })), []);
  const setRoleIds = useCallback((ids: string[]) => setPreferences((p) => ({ ...p, roles: ids.map((id, i) => ({ id, rank: i + 1 })) })), []);
  const swapRoles = useCallback(
    () => setPreferences((p) => ({ ...p, roles: swapFirstTwo([...(p.roles.length ? p.roles : DEMO_ROLES)].sort((a, b) => a.rank - b.rank).map((r) => r.id)).map((id, i) => ({ id, rank: i + 1 })) })),
    [],
  );
  const setFinderAnswer = useCallback((q: string, v: string[]) => setFinder((f) => ({ ...f, answers: { ...f.answers, [q]: selectAnswer(f.answers[q] ?? [], v) } })), []);
  const setTaster = useCallback((t: TypeId, fb: Feedback) => setFinder((f) => ({ ...f, tasters: { ...f.tasters, [t]: fb } })), []);
  const saveFinderResult = useCallback((r: FinderResult) => setFinder((f) => ({ ...f, history: [...f.history, r].slice(-20) })), []);
  const retakeFinder = useCallback(() => setFinder((f) => ({ ...f, answers: {}, tasters: {} })), []);
  const updateCareer = useCallback((fn: (c: CareerState) => CareerState) => setCareer(fn), []);
  const addXp = useCallback((n: number) => setLearn((l) => ({ ...l, xp: l.xp + n })), []);

  // Until onboarding sets real roles, the app previews a two-role demo.
  const roleIds = useMemo(() => [...(preferences.roles.length ? preferences.roles : DEMO_ROLES)].sort((a, b) => a.rank - b.rank).map((r) => r.id), [preferences.roles]);
  const chosenIds = useMemo(() => [...preferences.roles].sort((a, b) => a.rank - b.rank).map((r) => r.id), [preferences.roles]);

  const input = useMemo<GenerateInput>(() => ({
    roleIds, mode: preferences.roleMode, split: preferences.blendSplit, known: preferences.knownSkills, hours: answers.hours, days: preferences.days, weak: learn.weak,
  }), [roleIds, preferences.roleMode, preferences.blendSplit, preferences.knownSkills, answers.hours, preferences.days, learn.weak]);
  const plan = useMemo(() => {
    const p = generatePlan(input);
    return learn.adjust?.mode === "respread" ? catchUp(p, learn.doneCount, learn.adjust.missed, input) : p;
  }, [input, learn.adjust, learn.doneCount]);
  const currentDay = Math.min(learn.doneCount + 1, Math.max(plan.length, 1));

  const planRef = useRef(plan);
  planRef.current = plan;
  const learnRef = useRef(learn);
  learnRef.current = learn;

  /** Marks a step done. A step gives XP only the first time, and can't be un-ticked for XP. Practice needs a submission. */
  const toggleTask = useCallback((n: number, task: string) => {
    const l = learnRef.current;
    if (n !== l.doneCount + 1 || !canTick(task)) return false;
    const cur = l.tasks[String(n)] ?? [];
    if (cur.includes(task)) return false; // already done: nothing changes, no XP either way
    const awardedToday = l.awarded?.[String(n)] ?? [];
    const { award, xp } = stepXp(awardedToday, task, XP.task);
    const today = isoDate(new Date());
    setLearn({
      ...l,
      tasks: { ...l.tasks, [String(n)]: [...cur, task] },
      awarded: { ...(l.awarded ?? {}), [String(n)]: award ? [...awardedToday, task] : awardedToday },
      xp: l.xp + xp, lastActive: today,
    });
    return true;
  }, []);

  /** Adds a step that was really done (video opened / quiz passed), giving XP once. */
  const addStep = useCallback((n: number, task: "video" | "quiz") => {
    const l = learnRef.current;
    if (n !== l.doneCount + 1) return false;
    const cur = l.tasks[String(n)] ?? [];
    if (cur.includes(task)) return false;
    const awardedToday = l.awarded?.[String(n)] ?? [];
    const { award, xp } = stepXp(awardedToday, task, XP.task);
    setLearn({
      ...l,
      tasks: { ...l.tasks, [String(n)]: [...cur, task] },
      awarded: { ...(l.awarded ?? {}), [String(n)]: award ? [...awardedToday, task] : awardedToday },
      xp: l.xp + xp, lastActive: isoDate(new Date()),
    });
    return true;
  }, []);
  /** Video step: completes when a video for the day is opened. */
  const markVideoOpened = useCallback((n: number) => addStep(n, "video"), [addStep]);
  /** Quiz step: completes ONLY when the quiz is passed (3 out of 5 or more). */
  const passQuiz = useCallback((n: number, score: number) => (quizPassed(score) ? addStep(n, "quiz") : false), [addStep]);

  /** Practice step: the student submits their work. Saved privately with date, day, topic and skill. */
  const submitPractice = useCallback((n: number, text: string, meta: { topic: string; skill: string; fileName?: string }): { ok: true } | { ok: false; reason: string } => {
    const l = learnRef.current;
    const check = checkSubmission(text);
    if (!check.ok) return check;
    if (n !== l.doneCount + 1) return { ok: false, reason: "This day is not open yet." };
    const cur = l.tasks[String(n)] ?? [];
    const awardedToday = l.awarded?.[String(n)] ?? [];
    const { award, xp } = stepXp(awardedToday, "practice", XP.task);
    const today = isoDate(new Date());
    setLearn({
      ...l,
      submissions: { ...(l.submissions ?? {}), [String(n)]: { text: check.text, at: today, day: n, topic: meta.topic, skill: meta.skill, ...(meta.fileName ? { fileName: meta.fileName.slice(0, 120) } : {}) } },
      tasks: { ...l.tasks, [String(n)]: cur.includes("practice") ? cur : [...cur, "practice"] },
      awarded: { ...(l.awarded ?? {}), [String(n)]: award ? [...awardedToday, "practice"] : awardedToday },
      xp: l.xp + xp, lastActive: today,
    });
    return { ok: true };
  }, []);

  /** Saves Bunny's verdict on a submission. */
  const setSubmissionCheck = useCallback((n: number, check: NonNullable<Submission["aiCheck"]>) => {
    const l = learnRef.current;
    const old = l.submissions?.[String(n)];
    if (!old) return;
    setLearn({ ...l, submissions: { ...(l.submissions ?? {}), [String(n)]: { ...old, aiCheck: { ...check, feedback: check.feedback.slice(0, 400) } } } });
  }, []);

  /** Students can replace their submitted work; the date updates to the replacement. */
  const editSubmission = useCallback((n: number, text: string, fileName?: string): { ok: true } | { ok: false; reason: string } => {
    const l = learnRef.current;
    const old = l.submissions?.[String(n)];
    if (!old) return { ok: false, reason: "Nothing to replace." };
    const check = checkSubmission(text);
    if (!check.ok) return check;
    // Replaced work needs a fresh check, so the old verdict is removed (deleted, not set to undefined: online saves reject undefined).
    const next: Submission = { ...old, text: check.text, at: isoDate(new Date()), ...(fileName ? { fileName: fileName.slice(0, 120) } : {}) };
    delete next.aiCheck;
    setLearn({ ...l, submissions: { ...(l.submissions ?? {}), [String(n)]: next } });
    return { ok: true };
  }, []);

  const completeDay = useCallback((n: number): DaySummary | null => {
    const l = learnRef.current;
    const day = planRef.current[n - 1];
    if (!day || n !== l.doneCount + 1) return null;
    const tasks = dayTasks(day.kind);
    const had = l.tasks[String(n)] ?? [];
    // Strict: the day completes only when every step is really done. Step XP was already paid when each step finished.
    if (!dayReady(tasks.map((t) => t.id), had)) return null;
    const gained = dayCompleteXp(day.kind);
    const today = isoDate(new Date());
    const bySkill = { ...l.bySkill };
    if (day.kind === "learn") for (const id of day.topicIds) {
      const t = topicById(id);
      if (t) bySkill[t.skillId] = Math.min(1, (bySkill[t.skillId] ?? 0) + 1 / Math.max(1, topicsForSkill(t.skillId).length));
    }
    const streak = l.activity.includes(today) ? l.streak : l.streak + 1;
    setLearn({
      ...l, doneCount: n, tasks: { ...l.tasks, [String(n)]: tasks.map((t) => t.id) }, xp: l.xp + gained, streak, bestStreak: Math.max(l.bestStreak, streak),
      activity: l.activity.includes(today) ? l.activity : [today, ...l.activity].slice(0, 400), minutes: l.minutes + day.minutes, lastActive: today, bySkill,
    });
    return { n, tasks: tasks.length, minutes: day.minutes, streak, xp: gained + (l.awarded?.[String(n)]?.length ?? 0) * XP.task };
  }, []);

  const setWeak = useCallback((id: string, on: boolean) => setLearn((l) => ({ ...l, weak: on ? [...new Set([...l.weak, id])] : l.weak.filter((w) => w !== id) })), []);
  const setNote = useCallback((id: string, text: string) => setLearn((l) => ({ ...l, notes: { ...l.notes, [id]: text } })), []);
  const setQuizScore = useCallback((id: string, score: number) => setLearn((l) => ({ ...l, quizBest: { ...l.quizBest, [id]: Math.max(score, l.quizBest[id] ?? 0) }, lastQuiz: { topicId: id, score, at: isoDate(new Date()) } })), []);
  const dismissQuizNudge = useCallback((key: string) => setLearn((l) => ({ ...l, quizNudgeSeen: key })), []);
  const toggleSaved = useCallback((id: string) => setLearn((l) => ({ ...l, saved: l.saved.includes(id) ? l.saved.filter((x) => x !== id) : [...l.saved, id] })), []);
  const markWatched = useCallback((id: string) => setLearn((l) => (l.watched.includes(id) ? l : { ...l, watched: [...l.watched, id] })), []);
  const addFocusSession = useCallback((minutes: number) => setLearn((l) => ({ ...l, focusSessions: l.focusSessions + 1, minutes: l.minutes + minutes, xp: l.xp + XP.focus })), []);
  const setAdjustMode = useCallback((mode: "respread" | "extend") => setLearn((l) => (l.adjust ? { ...l, adjust: { ...l.adjust, mode, seen: true } } : l)), []);
  const dismissAdjust = useCallback(() => setLearn((l) => (l.adjust ? { ...l, adjust: { ...l.adjust, seen: true } } : l)), []);
  const markRecapSeen = useCallback((week: number) => setLearn((l) => ({ ...l, lastRecapWeek: Math.max(l.lastRecapWeek, week) })), []);
  const resetProgress = useCallback(() => {
    clear("learn");
    const now = new Date();
    setLearn({ ...FRESH, freezeWeek: weekKey(now), checkedOn: isoDate(now) });
  }, []);

  const progress = useMemo<Progress>(() => {
    const today = plan[currentDay - 1];
    return {
      daysDone: learn.doneCount, totalDays: plan.length, xp: learn.xp, streak: learn.streak, freezesLeft: learn.freezesLeft,
      tasksToday: 3, tasksDoneToday: (learn.tasks[String(currentDay)] ?? []).length,
      todayTopic: dayTitle(today), tomorrowTopic: dayTitle(plan[currentDay]), bySkill: learn.bySkill,
    };
  }, [plan, currentDay, learn]);

  const snapshot = useMemo<Snapshot>(
    () => ({ answers, preferences, finder, profile, learn, career, theme, sounds }),
    [answers, preferences, finder, profile, learn, career, theme, sounds],
  );

  const value = useMemo<Store>(
    () => ({
      hydrated, synced, syncedFor, setSynced, snapshot, replaceAll, clearAll, answers, setAnswer, preferences, setPref, roleIds: chosenIds, displayRoleIds: roleIds, setRoleIds, swapRoles, finder, setFinderAnswer, setTaster, saveFinderResult, retakeFinder,
      profile, setProfile, career, updateCareer, progress, addXp, plan, currentDay, learn, toggleTask, dismissQuizNudge, markVideoOpened, passQuiz, submitPractice, editSubmission, setSubmissionCheck, completeDay, setWeak, setNote, setQuizScore, toggleSaved, markWatched,
      addFocusSession, setAdjustMode, dismissAdjust, markRecapSeen, resetProgress,
      theme, toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")), sounds, setSounds,
    }),
    [hydrated, synced, syncedFor, snapshot, replaceAll, clearAll, answers, setAnswer, preferences, setPref, chosenIds, roleIds, setRoleIds, swapRoles, finder, setFinderAnswer, setTaster, saveFinderResult, retakeFinder, profile, career, updateCareer, progress, addXp, plan, currentDay, learn,
      toggleTask, dismissQuizNudge, markVideoOpened, passQuiz, submitPractice, editSubmission, setSubmissionCheck, completeDay, setWeak, setNote, setQuizScore, toggleSaved, markWatched, addFocusSession, setAdjustMode, dismissAdjust, markRecapSeen, resetProgress, theme, sounds],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppProvider");
  return v;
}
