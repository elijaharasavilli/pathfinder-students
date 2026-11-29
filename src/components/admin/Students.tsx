import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { MonoLabel } from "@/components/pf/Bits";
import { ProgressBar } from "@/components/pf/Progress";
import { BADGES } from "@/data/badges";
import { roleById, ROLES } from "@/data/roles";
import { TYPES } from "@/data/thinkingTypes";
import { isFallingBehind, type MockStudent } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { FallingBadge, relDays } from "./AdminBits";

type SortKey = "name" | "role1" | "role2" | "year" | "progress" | "streak" | "daysInactive" | "readiness";
const COLS: { k: SortKey; label: string; num?: boolean }[] = [
  { k: "name", label: "Name" }, { k: "role1", label: "1st role" }, { k: "role2", label: "2nd role" }, { k: "year", label: "Year" },
  { k: "progress", label: "Progress", num: true }, { k: "streak", label: "Streak", num: true }, { k: "daysInactive", label: "Last active", num: true }, { k: "readiness", label: "Readiness", num: true },
];
const sel = "min-h-11 rounded-full border border-border bg-surface px-4 text-[13px] text-foreground outline-hidden focus:border-ember/60";

export function Students({ students, open, onOpen, onClose }: { students: MockStudent[]; open: MockStudent | null; onOpen: (s: MockStudent) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [year, setYear] = useState("");
  const [behind, setBehind] = useState(false);
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "name", dir: 1 });
  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const val = (s: MockStudent, k: SortKey): string | number => k === "role1" ? roleById(s.role1)?.name ?? "" : k === "role2" ? (s.role2 ? roleById(s.role2)?.name ?? "" : "") : s[k];
    return students
      .filter((s) => (!qq || s.name.toLowerCase().includes(qq) || s.city.toLowerCase().includes(qq)) && (!role || s.role1 === role || s.role2 === role) && (!year || s.year === year) && (!behind || isFallingBehind(s)))
      .sort((a, b) => { const x = val(a, sort.k), y = val(b, sort.k); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
  }, [students, q, role, year, behind, sort]);
  const toggleSort = (k: SortKey) => setSort((s) => (s.k === k ? { k, dir: s.dir === 1 ? -1 : 1 } : { k, dir: 1 }));

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or city" aria-label="Search students" className={cn(sel, "w-full pl-10")} />
        </label>
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role" className={sel}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year" className={sel}>
          <option value="">All years</option>
          {["1st", "2nd", "3rd", "4th", "Graduate"].map((y) => <option key={y} value={y}>{y === "Graduate" ? y : `${y} year`}</option>)}
        </select>
        <button type="button" aria-pressed={behind} onClick={() => setBehind((v) => !v)} className={cn(sel, behind && "border-destructive/60 bg-destructive/10 text-destructive")}>Falling behind</button>
      </div>
      <MonoLabel className="mt-4 block">— {rows.length} of {students.length} students</MonoLabel>

      {/* Table on wide screens */}
      <div className="mt-3 hidden overflow-x-auto rounded-[20px] border border-border bg-surface md:block">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-border">
              {COLS.map((c) => (
                <th key={c.k} className={cn("px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.12em] text-muted-foreground", c.num && "text-right")}>
                  <button type="button" onClick={() => toggleSort(c.k)} className="inline-flex min-h-8 items-center gap-1" aria-label={`Sort by ${c.label}`}>
                    {c.label}{sort.k === c.k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} onClick={() => onOpen(s)} className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-foreground/[0.03]">
                <td className="px-4 py-3"><span className="flex items-center gap-2 font-semibold">{s.name}{isFallingBehind(s) && <FallingBadge />}</span></td>
                <td className="px-4 py-3">{roleById(s.role1)?.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.role2 ? roleById(s.role2)?.name : "—"}</td>
                <td className="px-4 py-3">{s.year}</td>
                <td className="px-4 py-3 text-right font-mono">{s.progress}%</td>
                <td className="px-4 py-3 text-right font-mono">{s.streak}</td>
                <td className={cn("px-4 py-3 text-right", isFallingBehind(s) && "text-destructive")}>{relDays(s.daysInactive)}</td>
                <td className="px-4 py-3 text-right font-mono">{s.readiness}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards on phones */}
      <div className="mt-3 md:hidden">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {COLS.filter((c) => c.k !== "role2").map((c) => (
            <button key={c.k} type="button" onClick={() => toggleSort(c.k)} className={cn("inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-[12px]", sort.k === c.k ? "border-ember/50 text-foreground" : "border-border text-muted-foreground")}>
              {c.label}{sort.k === c.k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
            </button>
          ))}
        </div>
        <ul className="mt-2 space-y-2">
          {rows.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => onOpen(s)} className="block w-full rounded-[18px] border border-border bg-surface p-4 text-left edge-highlight">
                <span className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <span className="min-w-0"><span className="block font-semibold">{s.name}</span><span className="block text-[12px] text-muted-foreground">{roleById(s.role1)?.name} · {s.year}</span></span>
                  {isFallingBehind(s) && <FallingBadge />}
                </span>
                <ProgressBar value={s.progress / 100} className="mt-3" />
                <span className="mt-2 grid grid-cols-3 font-mono text-[11px] text-muted-foreground"><span>{s.progress}% done</span><span>{s.streak} streak</span><span className="text-right">{s.readiness}% ready</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <BottomSheet open={!!open} onClose={onClose} title={open?.name ?? "Student"}>
        {open && <StudentDetail s={open} />}
      </BottomSheet>
    </div>
  );
}

function StudentDetail({ s }: { s: MockStudent }) {
  const T1 = TYPES[s.type], T2 = TYPES[s.secondType];
  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border/60 py-2.5 text-[14px] last:border-0"><span>{k}</span><span className="text-right text-foreground">{v}</span></div>
  );
  return (
    <div className="text-foreground">
      <p className="text-[13px] text-muted-foreground">{s.city} · {s.year === "Graduate" ? "Graduate" : `${s.year} year`} · last active {relDays(s.daysInactive).toLowerCase()}</p>
      {isFallingBehind(s) && <div className="mt-2"><FallingBadge /></div>}
      <MonoLabel className="mt-4 block">— Roles</MonoLabel>
      <Row k="1st role" v={roleById(s.role1)?.name} />
      <Row k="2nd role" v={s.role2 ? roleById(s.role2)?.name : "—"} />
      <Row k="Thinking type" v={<span><span style={{ color: T1.color }}>{T1.name}</span> + {T2.name}</span>} />
      <MonoLabel className="mt-4 block">— Progress</MonoLabel>
      <Row k="Plan" v={`Day ${s.daysDone} of ${s.totalDays} · ${s.progress}%`} />
      <Row k="Streak" v={`${s.streak} days`} />
      <Row k="XP" v={s.xp.toLocaleString("en-IN")} />
      <Row k="Quiz average" v={`${s.quizAvg}%`} />
      <Row k="Job readiness" v={`${s.readiness}%`} />
      <MonoLabel className="mt-4 block">— Weak topics</MonoLabel>
      <p className="mt-1 text-[14px]">{s.weakTopics.length ? s.weakTopics.join(", ") : <span className="text-muted-foreground">None flagged</span>}</p>
      <MonoLabel className="mt-4 block">— Badges · {s.badges.length}</MonoLabel>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {s.badges.length ? s.badges.map((id) => <span key={id} className="rounded-full bg-xp/15 px-2.5 py-1 text-[12px] text-xp">{BADGES.find((b) => b.id === id)?.name}</span>) : <span className="text-[14px] text-muted-foreground">No badges yet</span>}
      </div>
    </div>
  );
}
