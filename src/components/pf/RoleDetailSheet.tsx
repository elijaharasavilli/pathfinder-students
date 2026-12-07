import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Check, X } from "lucide-react";
import { useEffect } from "react";
import type { Role } from "@/data/roles";
import { skillById } from "@/data/skills";
import { progLanguageById } from "@/data/programmingLanguages";
import { DRAG_ELASTIC, dur, ease, listContainer, listItem, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import { MonoLabel } from "./Bits";
import { Button } from "./Button";
import { CODE_LABEL, LevelPill, RoleIcon } from "./RoleBits";
import { StatNumber } from "./StatNumber";
import { Link } from "@tanstack/react-router";

type Props = { role: Role | null; knownSkillIds: string[]; rank: number; onClose: () => void; onSetRank: (rank: 1 | 2) => void };

export function RoleDetailSheet({ role, knownSkillIds, rank, onClose, onSetRank }: Props) {
  const drag = useDragControls();
  useEffect(() => {
    if (!role) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [role, onClose]);

  return (
    <AnimatePresence>
      {role && (
        <>
          <motion.div key="scrim" className="fixed inset-0 z-40 bg-background/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            key="sheet" layoutId={`role-${role.id}`} role="dialog" aria-modal aria-label={role.name}
            className="pf-fixed fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] max-w-[480px] flex-col rounded-t-[28px] border border-border bg-raised edge-highlight"
            transition={spring.smooth}
            drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={DRAG_ELASTIC}
            onDragEnd={(_e, info) => { if (info.offset.y > 110 || info.velocity.y > 650) onClose(); }}
          >
            <div className="touch-none cursor-grab px-6 pt-3" onPointerDown={(e) => drag.start(e)}>
              <div className="mx-auto h-1 w-10 rounded-full bg-foreground/20" />
              <div className="mt-4 flex items-center justify-between">
                <RoleIcon role={role} size={48} />
                <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full border border-border"><X className="size-4" /></button>
              </div>
            </div>
            <motion.div className="overflow-y-auto overscroll-contain px-6 pb-4" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15, duration: dur.medium } }}>
              <MonoLabel className="mt-4 block">— {role.category}</MonoLabel>
              <h2 className="display-hero mt-2 text-[44px]">{role.name}</h2>
              <p className="mt-3 text-[15px] text-muted-foreground">{role.description}</p>
              <Link to="/role/$id" params={{ id: role.id }} className="mt-3 inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-ember">Full explanation: skills, languages, pay, time →</Link>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5">
                <div className="flex flex-col">
                  <span className="font-display text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                    ₹{role.salary[0]}–<AnimatedNumber value={role.salary[1]} format={(n) => (role.salary[1] % 1 ? n.toFixed(1) : String(Math.round(n)))} />
                  </span>
                  <span className="mono-label mt-2 text-muted-foreground">LPA fresher</span>
                </div>
                <StatNumber value={role.days} caption="Days · 2h/day" numberClassName="text-[26px]" />
                <div className="flex flex-col items-start gap-2">
                  <LevelPill level={role.level} />
                  <span className="mono-label text-muted-foreground">{CODE_LABEL[role.codeLevel]}</span>
                </div>
              </div>

              <Section title="A day in this role">
                <ul className="flex flex-col gap-2.5">
                  {role.day.map((d) => <li key={d} className="flex gap-3 text-[15px]"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-ember" />{d}</li>)}
                </ul>
              </Section>

              <Section title="Skills">
                <motion.div variants={listContainer} initial="hidden" animate="show" className="flex flex-wrap gap-2">
                  {role.skillIds.map((id) => {
                    const known = knownSkillIds.includes(id);
                    return (
                      <motion.span key={id} variants={listItem} className={cn("inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-[13px]", known ? "border-success/50 bg-success/10 text-success" : "border-border")}>
                        {known && <Check className="size-3.5" />}{skillById(id)?.name ?? id}
                      </motion.span>
                    );
                  })}
                </motion.div>
              </Section>

              <Section title="Tools">
                <p className="text-[15px]">{role.tools.join(" · ")}</p>
                {role.languages.length > 0 && <p className="mt-2 font-mono text-[12px] text-muted-foreground">LANGUAGES · {role.languages.map((l) => progLanguageById(l)?.label ?? l).join(" · ")}</p>}
              </Section>

              <Section title="Portfolio projects">
                <div className="flex flex-col gap-2">
                  {role.projects.map((p, i) => (
                    <div key={p} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[16px] border border-border bg-surface p-4">
                      <span className="font-display text-2xl font-semibold text-ember-gradient">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-[14px]">{p}</span>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title="Free certificates">
                <ul className="flex flex-col gap-2 text-[14px] text-muted-foreground">{role.certificates.map((c) => <li key={c}>{c}</li>)}</ul>
              </Section>

              <Section title="Growth path">
                <ol className="relative flex flex-col gap-5 pl-6">
                  <motion.span className="absolute left-[5px] top-2 bottom-2 w-px origin-top bg-linear-to-b from-ember to-xp" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1, ease: ease.enter, delay: 0.3 }} />
                  {role.growth.map((g, i) => (
                    <li key={g} className="relative">
                      <span className={cn("absolute -left-6 top-1 size-[11px] rounded-full border-2 border-raised", i === 0 ? "bg-ember" : i === 1 ? "bg-ember-b" : "bg-xp")} />
                      <MonoLabel>{["Fresher", "Mid · 3–5 yrs", "Senior · 7+ yrs"][i]}</MonoLabel>
                      <p className="font-body text-[15px] font-semibold">{g}</p>
                    </li>
                  ))}
                </ol>
              </Section>
            </motion.div>
            <div className="grid grid-cols-2 gap-2 border-t border-border px-6 pb-8 pt-4">
              <Button className="w-full px-3" disabled={rank === 1} onClick={() => onSetRank(1)}>{rank === 1 ? "Your 1st choice" : "Set as 1st choice"}</Button>
              <Button variant="secondary" className="w-full px-3" disabled={rank === 2} onClick={() => onSetRank(2)}>{rank === 2 ? "Your 2nd choice" : "Set as 2nd choice"}</Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <MonoLabel className="mb-3 block">— {title}</MonoLabel>
      {children}
    </section>
  );
}
