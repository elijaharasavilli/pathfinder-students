import { Eye, Loader2, Search, Trash2, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import type { MockStudent } from "@/lib/admin";
import {
  addTeacher,
  cleanName,
  listTeachers,
  removeTeacher,
  teacherIdOk,
  type Teacher,
} from "@/lib/teachers";
import { cn } from "@/lib/utils";

const field =
  "mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60";

/**
 * Admin only: make someone a teacher, or take it away.
 * Teachers open the same /admin link and see the dashboard in view-only mode.
 */
export function TeachersAdmin({ students }: { students: MockStudent[] }) {
  const [list, setList] = useState<Teacher[] | null>(null);
  const [q, setQ] = useState("");
  const [uid, setUid] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    listTeachers()
      .then(setList)
      .catch(() => {
        setList([]);
        toast.error("Couldn't load teachers.");
      });
  };
  useEffect(load, []);

  const isTeacher = (id: string) => !!list?.some((t) => t.uid === id);
  const matches = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (qq.length < 2) return [];
    return students
      .filter((s) => s.name.toLowerCase().includes(qq) || s.city.toLowerCase().includes(qq))
      .slice(0, 6);
  }, [q, students]);

  const make = async (id: string, who: string, email: string) => {
    if (!teacherIdOk(id)) {
      toast.error("That doesn't look like a user ID. Copy it from the teacher's screen.");
      return;
    }
    if (isTeacher(id)) {
      toast("Already a teacher.");
      return;
    }
    setBusy(id);
    try {
      await addTeacher(id, who, email);
      toast.success(`${cleanName(who) || "Teacher"} can now view the dashboard`);
      setUid("");
      setName("");
      setQ("");
      load();
    } catch {
      toast.error("Couldn't add. Check your internet and admin rights.");
    } finally {
      setBusy(null);
    }
  };
  const remove = async (t: Teacher) => {
    if (!window.confirm(`Remove ${t.name || t.email || "this teacher"}? They lose access at once.`))
      return;
    setBusy(t.uid);
    try {
      await removeTeacher(t.uid);
      toast.success("Removed");
      load();
    } catch {
      toast.error("Couldn't remove. Check your internet and admin rights.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="max-w-[720px]">
      <div className="rounded-[18px] border border-border bg-surface p-4 text-[14px] text-muted-foreground">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <Eye className="size-4 text-ember" />
          Teachers can only look
        </p>
        <p className="mt-1">
          They see Overview, Students (with practice work), Feedback and Announcements. They can't
          lock or unlock prompts, mark reviews, send announcements, change videos or settings, or
          remove anything.
        </p>
      </div>

      <MonoLabel className="mt-6 block">— Add a teacher</MonoLabel>
      <p className="mt-1 text-[14px] text-muted-foreground">
        If they already use PathFinder, find them by name:
      </p>
      <label className="relative mt-2 block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email"
          aria-label="Search people"
          className={cn(field, "mt-0 pl-10")}
        />
      </label>
      {matches.length > 0 && (
        <ul className="mt-2 grid gap-2">
          {matches.map((s) => (
            <li
              key={s.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border p-3"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{s.name}</span>
                <span className="block truncate text-[12px] text-muted-foreground">{s.city}</span>
              </span>
              {isTeacher(s.id) ? (
                <span className="text-[13px] text-success">Teacher</span>
              ) : (
                <Button
                  onClick={() => void make(s.id, s.name, s.city)}
                  disabled={busy === s.id}
                  icon={
                    busy === s.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <UserPlus className="size-4" />
                    )
                  }
                >
                  Make teacher
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-5 text-[14px] text-muted-foreground">
        New person? Ask them to open <b className="text-foreground">/admin</b> and sign in with
        Google. They'll see their user ID with a copy button. Paste it here:
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:items-end">
        <label className="block text-[13px]">
          User ID
          <input
            className={field}
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            placeholder="28 letters and numbers"
          />
        </label>
        <label className="block text-[13px]">
          Name
          <input
            className={field}
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mrs. Lakshmi"
          />
        </label>
        <Button onClick={() => void make(uid.trim(), name, "")} disabled={!uid.trim() || !!busy}>
          Add
        </Button>
      </div>

      <MonoLabel className="mt-8 block">— Teachers · {list?.length ?? 0}</MonoLabel>
      {list === null ? (
        <p className="mt-3 flex items-center gap-2 text-[14px] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading…
        </p>
      ) : list.length === 0 ? (
        <p className="mt-3 text-[14px] text-muted-foreground">No teachers yet.</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {list.map((t) => (
            <li
              key={t.uid}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border bg-surface p-3"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{t.name || "Teacher"}</span>
                <span className="block truncate text-[12px] text-muted-foreground">
                  {t.email || t.uid}
                  {t.addedAt
                    ? ` · added ${t.addedAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
                    : ""}
                </span>
              </span>
              <button
                type="button"
                onClick={() => void remove(t)}
                disabled={busy === t.uid}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border px-3 text-[13px] text-ember disabled:opacity-50"
              >
                <Trash2 className="size-3.5" />
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
