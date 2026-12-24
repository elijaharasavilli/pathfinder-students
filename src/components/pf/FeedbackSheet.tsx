import { isDemo } from "@/lib/demo";
import { useRouterState } from "@tanstack/react-router";
import { Loader2, MessageSquareHeart, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { FEEDBACK_KINDS, FEEDBACK_MAX, makeFeedback, sendFeedback, underDailyCap, type FeedbackKind } from "@/lib/feedback";
import { load, save } from "@/lib/storage";
import { cn } from "@/lib/utils";

const todayKey = () => new Date().toISOString().slice(0, 10);

/** "Send feedback" row + sheet. Goes straight to the admin's Feedback tab. */
export function FeedbackButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[14px] font-semibold", className)}>
        <MessageSquareHeart className="size-4 text-ember" />Send feedback
      </button>
      <FeedbackSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function FeedbackSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const { profile } = useApp();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [kind, setKind] = useState<FeedbackKind>("idea");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const hint = FEEDBACK_KINDS.find((k) => k.id === kind)!.hint;

  const send = async () => {
    if (!user || isDemo()) { setErr("Please sign in to send feedback."); return; }
    const sent = load<string[]>("feedbackSent", []);
    if (!underDailyCap(sent, todayKey())) { setErr("Thanks! You've sent a lot today — please send more tomorrow."); return; }
    const f = makeFeedback(kind, text, path, profile.name);
    if (!f.ok) { setErr(f.error); return; }
    setBusy(true); setErr(null);
    try {
      await sendFeedback(user.uid, f.data);
      save("feedbackSent", [...sent.filter((d) => d === todayKey()), todayKey()]);
      toast.success("Thank you! Elijah will read this.");
      setText(""); onClose();
    } catch { setErr("Couldn't send. Check your internet and try again."); } finally { setBusy(false); }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Send feedback">
      <p className="text-[14px] text-muted-foreground">Tell us what's broken, confusing or great. Every message is read.</p>
      <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Feedback type">
        {FEEDBACK_KINDS.map((k) => (
          <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)}
            className={cn("min-h-11 rounded-full border px-3 text-[14px] font-semibold", kind === k.id ? "border-ember bg-ember/10" : "border-border")}>{k.label}</button>
        ))}
      </div>
      <label htmlFor="fb-text" className="sr-only">Your feedback</label>
      <textarea id="fb-text" value={text} onChange={(e) => setText(e.target.value.slice(0, FEEDBACK_MAX))} rows={5} placeholder={hint}
        className="mt-4 w-full resize-y rounded-[16px] border border-border bg-surface p-4 text-[15px] outline-none focus:border-ember" />
      <p className="mt-1 text-right font-mono text-[11px] text-muted-foreground">{text.length}/{FEEDBACK_MAX}</p>
      {err && <p className="mt-2 text-[13px] text-xp">{err}</p>}
      <Button className="mt-3 w-full" onClick={() => void send()} disabled={busy} icon={busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}>Send</Button>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">Don't include passwords, OTPs or phone numbers.</p>
    </BottomSheet>
  );
}
