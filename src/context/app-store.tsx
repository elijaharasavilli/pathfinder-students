import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Answers = { languages: string[]; year: string | null; hours: string | null; knowsRole: "yes" | "no" | null };
export type Profile = { name: string; phone: string; email: string };
export type Progress = {
  daysDone: number; totalDays: number; xp: number; streak: number; freezesLeft: number;
  tasksToday: number; tasksDoneToday: number; todayTopic: string; tomorrowTopic: string;
};
type Theme = "dark" | "light";

type Store = {
  answers: Answers; setAnswer: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  profile: Profile; setProfile: (p: Profile) => void;
  progress: Progress; addXp: (n: number) => void;
  theme: Theme; toggleTheme: () => void;
  sounds: boolean; setSounds: (v: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({ languages: [], year: null, hours: null, knowsRole: null });
  const [profile, setProfile] = useState<Profile>({ name: "", phone: "", email: "" });
  const [progress, setProgress] = useState<Progress>({
    daysDone: 12, totalDays: 60, xp: 2560, streak: 12, freezesLeft: 1,
    tasksToday: 3, tasksDoneToday: 2, todayTopic: "Arrays & two pointers", tomorrowTopic: "Recursion & the call stack",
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
  const addXp = useCallback((n: number) => setProgress((p) => ({ ...p, xp: p.xp + n })), []);
  const value = useMemo<Store>(
    () => ({ answers, setAnswer, profile, setProfile, progress, addXp, theme, toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")), sounds, setSounds }),
    [answers, setAnswer, profile, progress, addXp, theme, sounds],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppProvider");
  return v;
}
