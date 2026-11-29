import { Loader2, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { useDeleteAccount } from "./CloudSync";
import { useAuth } from "@/context/auth";
import { friendlyAuthError, signInMethod } from "@/lib/auth";

/** "Delete my account": clear warning → type DELETE → confirm identity → everything erased. */
export function DeleteAccountSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const remove = useDeleteAccount();
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = user ? signInMethod(user) === "google" : false;
  const ready = typed.trim().toUpperCase() === "DELETE" && (google || password.length > 0);

  const go = async () => {
    if (!ready || busy) return;
    setBusy(true); setError(null);
    try { await remove(google ? undefined : password); onClose(); }
    catch (err) { setError(friendlyAuthError(err)); }
    finally { setBusy(false); }
  };

  return (
    <BottomSheet open={open} onClose={() => { if (!busy) onClose(); }} title="Delete my account">
      <p className="flex items-center gap-2 font-display text-[22px] font-semibold"><TriangleAlert className="size-5 text-ember" />Delete my account</p>
      <p className="mt-2 text-[14px] text-muted-foreground">This permanently erases <b className="text-foreground">everything</b>: your plan and progress, XP and badges, resume, uploaded projects, notes and your login. It can't be undone.</p>
      <label className="mt-4 block text-[13px]">Type <b>DELETE</b> to confirm
        <input value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false}
          className="mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60" />
      </label>
      {!google && (
        <label className="mt-3 block text-[13px]">Your password (for safety)
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
            className="mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60" />
        </label>
      )}
      {google && <p className="mt-3 text-[12.5px] text-muted-foreground">For safety, Google will ask you to sign in once more.</p>}
      {error && <p role="alert" className="mt-3 text-[13px] text-ember">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>Keep my account</Button>
        <button type="button" onClick={() => void go()} disabled={!ready || busy}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-ember px-5 text-[15px] font-semibold text-background disabled:opacity-40">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}Delete forever
        </button>
      </div>
    </BottomSheet>
  );
}
