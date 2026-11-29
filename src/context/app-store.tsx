import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CodeComfort, KnownSkill, RoleMode } from "@/lib/plan";
import { swapFirstTwo } from "@/lib/ranked";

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
export type Progress = {
  daysDone: number; totalDays: number; xp: number; streak: number; freezesLeft: number;
  tasksToday: number; tasksDoneToday: number; todayTopic: string; tomorrowTopic: string;
  /** Completion 0..1 per skill/topic id, so switching roles never loses progress. */
  bySkill: Record<string, number>;
};
type Theme = "dark" | "light";

type Store = {
  answers: Answers; setAnswer: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  preferences: Preferences; setPref: <K extends keyof Preferences>(k: K, v: Preferences[K]) => void;
  roleIds: string[]; displayRoleIds: string[]; setRoleIds: (ids: string[]) => void; swapRoles: () => void;
  quizAnswers: Record<string, string[]>; setQuizAnswer: (q: string, v: string[]) => void;
  profile: Profile; setProfile: (p: Profile) => void;
  progress: Progress; addXp: (n: number) => void;
  theme: Theme; toggleTheme: () => void;
  sounds: boolean; setSounds: (v: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

const DEMO_ROLES = [{ id: "frontend", rank: 1 }, { id: "data-analyst", rank: 2 }];

export function AppProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({ year: null, hours: null, knowsRole: null });
  const [preferences, setPreferences] = useState<Preferences>({
    videoLanguages: [], roles: [], learnLanguages: [], knownLanguages: [], knownSkills: [],
    codeComfort: null, roleMode: "blend", blendSplit: 70, days: null,
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string[]>>({});
  const [profile, setProfile] = useState<Profile>({ name: "", phone: "", email: "" });
  const [progress, setProgress] = useState<Progress>({
    daysDone: 12, totalDays: 60, xp: 2560, streak: 12, freezesLeft: 1,
    tasksToday: 3, tasksDoneToday: 2, todayTopic: "Arrays & two pointers", tomorrowTopic: "Recursion & the call stack",
    bySkill: { html: 1, css: 0.8, js: 0.4, git: 0.6, excel: 0.5, sql: 0.2 },
  });
  const [theme, setTheme] = useState<Theme>("dark");
  const [sounds, setSounds] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pf-theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    localStorage.setItem("pf-theme", theme);
  }, [theme]);

  const setAnswer = useCallback(<K extends keyof Answers>(k: K, v: Answers[K]) => setAnswers((a) => ({ ...a, [k]: v })), []);
  const setPref = useCallback(<K extends keyof Preferences>(k: K, v: Preferences[K]) => setPreferences((p) => ({ ...p, [k]: v })), []);
  const setRoleIds = useCallback((ids: string[]) => setPreferences((p) => ({ ...p, roles: ids.map((id, i) => ({ id, rank: i + 1 })) })), []);
  const swapRoles = useCallback(
    () => setPreferences((p) => ({ ...p, roles: swapFirstTwo([...(p.roles.length ? p.roles : DEMO_ROLES)].sort((a, b) => a.rank - b.rank).map((r) => r.id)).map((id, i) => ({ id, rank: i + 1 })) })),
    [],
  );
  const setQuizAnswer = useCallback((q: string, v: string[]) => setQuizAnswers((a) => ({ ...a, [q]: v })), []);
  const addXp = useCallback((n: number) => setProgress((p) => ({ ...p, xp: p.xp + n })), []);

  // Until onboarding sets real roles, /progress previews a two-role demo.
  const roleIds = useMemo(() => [...(preferences.roles.length ? preferences.roles : DEMO_ROLES)].sort((a, b) => a.rank - b.rank).map((r) => r.id), [preferences.roles]);
  const chosenIds = useMemo(() => [...preferences.roles].sort((a, b) => a.rank - b.rank).map((r) => r.id), [preferences.roles]);

  const value = useMemo<Store>(
    () => ({
      answers, setAnswer, preferences, setPref, roleIds: chosenIds, displayRoleIds: roleIds, setRoleIds, swapRoles, quizAnswers, setQuizAnswer,
      profile, setProfile, progress, addXp, theme, toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")), sounds, setSounds,
    }),
    [answers, setAnswer, preferences, setPref, chosenIds, roleIds, setRoleIds, swapRoles, quizAnswers, setQuizAnswer, profile, progress, addXp, theme, sounds],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppProvider");
  return v;
}
