import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { useApp, type Profile, type Snapshot } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { topicById } from "@/data/topics";
import { useCareer } from "@/hooks/use-career";
import { confirmIdentity, eraseMyAccount, signOut } from "@/lib/auth";
import {
  createCloudSaver, decideInitial, getDeviceId, loadCloudState, shouldApplyRemote, stableStringify, watchCloudState, writeCloud,
  type CloudSaver, type StudentSummary,
} from "@/lib/cloudSync";
import { DEMO_UID, endDemo, isDemo } from "@/lib/demo";
import { isOnboarded } from "@/lib/flow";
import { clear, load, save } from "@/lib/storage";

/**
 * Connects the app's state to Firestore for the signed-in student.
 * See the safety rules at the top of lib/cloudSync.ts. Renders nothing.
 */
let activeSaver: CloudSaver<Snapshot> | null = null;
let stopWatching: (() => void) | null = null;
/** Details typed on the sign-up form, applied once the account exists. */
let pendingProfile: Profile | null = null;
export const setPendingProfile = (p: Profile | null) => { pendingProfile = p; };

const LOAD_TIMEOUT_MS = 10_000;
const RETRY_MS = 15_000;
export const hasProgress = (s: Snapshot) => s.preferences.roles.length > 0 || s.learn.doneCount > 0 || s.learn.xp > 0;

function stopCloud() {
  stopWatching?.();
  stopWatching = null;
  activeSaver?.dispose();
  activeSaver = null;
}

export function buildSummary(app: Pick<ReturnType<typeof useApp>, "profile" | "answers" | "preferences" | "learn" | "finder" | "plan" | "roleIds">, readinessScore: number, earned: string[]): StudentSummary {
  const { profile, answers, preferences, learn, finder, plan, roleIds } = app;
  const last = finder.history.at(-1);
  const scores = Object.values(learn.quizBest);
  return {
    name: profile.name,
    email: profile.email,
    year: answers.year,
    roles: roleIds.slice(0, 2),
    videoLanguages: preferences.videoLanguages,
    thinkingType: last?.primary ?? null,
    secondType: last?.secondary ?? null,
    progressPct: plan.length ? Math.round((learn.doneCount / plan.length) * 100) : 0,
    daysDone: learn.doneCount,
    totalDays: plan.length,
    streak: learn.streak,
    xp: learn.xp,
    readinessPct: readinessScore,
    quizAvg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length / 5) * 100) : 0,
    weakTopics: learn.weak.slice(0, 5).map((id) => topicById(id)?.title ?? id),
    badges: earned,
    activity: learn.activity.slice(0, 56),
    onboarded: isOnboarded(preferences),
  };
}

export function CloudSync() {
  const { user, ready } = useAuth();
  const app = useApp();
  const careerInfo = useCareer();
  const summary = useMemo(() => buildSummary(app, careerInfo.readiness.score, careerInfo.earned), [app, careerInfo]);

  const snapRef = useRef(app.snapshot);
  snapRef.current = app.snapshot;
  const summaryRef = useRef(summary);
  summaryRef.current = summary;
  const uidRef = useRef<string | null | undefined>(undefined);
  const tokenRef = useRef(0);
  const cloudOn = useRef(false); // true once the cloud has been read successfully
  /** Set before we change state ourselves (cloud load, sign-in), so it isn't mistaken for the student's own work. */
  const skipNext = useRef(true);
  const baseline = useRef("");
  const { hydrated, setSynced, replaceAll, clearAll, setProfile } = app;

  // 1. Sign in / sign out → read the cloud first, then decide which copy wins.
  useEffect(() => {
    if (!hydrated || !ready) return;
    const uid = user?.uid ?? null;
    if (uidRef.current === uid) return;
    uidRef.current = uid;
    const token = ++tokenRef.current;
    const live = () => token === tokenRef.current;
    stopCloud();
    cloudOn.current = false;

    skipNext.current = true;
    if (!uid) { setSynced("signed-out"); return; }
    if (uid === DEMO_UID) { setSynced(uid); return; } // example student: nothing goes online
    setSynced(null);

    const owner = load<string | null>("owner", null);
    if (owner !== null && owner !== uid) {
      // Another student used this device before: start clean, never upload their data.
      clearAll();
      clear("lastRoute");
      clear("changedAt");
    clear("bunny"); // Bunny chat history stays private to each student
    }
    const deviceId = getDeviceId();
    let warned = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const onOnline = () => { if (live() && !cloudOn.current) void attempt(); };

    const attempt = async (): Promise<void> => {
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      try {
        const cloud = await Promise.race([
          loadCloudState<Snapshot>(uid),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), LOAD_TIMEOUT_MS)),
        ]);
        if (!live()) return;
        const saver = createCloudSaver<Snapshot>(uid, deviceId, {
          onError: (err) => {
            console.warn("[cloudSync] save failed", err);
            toast.error("Couldn't save online", { description: "Your progress is kept on this device. We'll try again." });
          },
        });
        const decision = decideInitial({
          uid, owner: load<string | null>("owner", null), cloud, localHasProgress: hasProgress(snapRef.current), localChangedAt: load<number>("changedAt", 0),
        });
        if (decision === "use-cloud" && cloud) {
          skipNext.current = true;
          replaceAll(cloud.state);
          saver.prime(cloud.state, cloud.savedAt);
        } else if (decision === "upload-local") {
          if (cloud) saver.prime(cloud.state, cloud.savedAt);
          const savedAt = Math.max(Date.now(), (cloud?.savedAt ?? 0) + 1);
          void writeCloud(uid, { state: { state: snapRef.current, savedAt, deviceId }, summary: summaryRef.current }).catch((err) => console.warn("[cloudSync] upload failed", err));
          saver.prime(snapRef.current, savedAt);
        }
        save("owner", uid);
        if (pendingProfile) { setProfile(pendingProfile); pendingProfile = null; }
        activeSaver = saver;
        cloudOn.current = true;
        stopWatching = watchCloudState<Snapshot>(uid, (remote) => {
          if (!live() || !activeSaver) return;
          if (!shouldApplyRemote(remote, deviceId, activeSaver.lastSavedAt())) return;
          activeSaver.cancelPending();
          skipNext.current = true;
          replaceAll(remote.state);
          activeSaver.prime(remote.state, remote.savedAt);
        });
        window.removeEventListener("online", onOnline);
        setSynced(uid);
      } catch (err) {
        if (!live()) return;
        console.warn("[cloudSync] could not read progress yet", err);
        // Let the student keep going on this device; nothing is written online until a read succeeds.
        skipNext.current = true;
        setSynced(uid);
        if (!warned) {
          warned = true;
          toast("You're offline", { description: "Your progress is saved on this device and will sync when you're back online." });
        }
        retryTimer = setTimeout(() => void attempt(), RETRY_MS);
      }
    };

    window.addEventListener("online", onOnline);
    void attempt();
    return () => {
      // Runs when the student changes (or the app closes).
      if (retryTimer) clearTimeout(retryTimer);
      window.removeEventListener("online", onOnline);
    };
  }, [hydrated, ready, user, setSynced, replaceAll, clearAll, setProfile]);

  // Fill name/email from the Google account if the student hasn't typed them.
  useEffect(() => {
    if (!user || app.syncedFor !== user.uid) return;
    const p = app.profile;
    if ((!p.name && user.displayName) || (!p.email && user.email)) {
      setProfile({ ...p, name: p.name || user.displayName || "", email: p.email || user.email || "" });
    }
  }, [app.syncedFor, user, app.profile, setProfile]);

  // 2. Every change → remember when (for offline work) and save online (batched).
  useEffect(() => {
    if (!user || app.syncedFor !== user.uid) return; // only ever save data loaded for THIS account
    const json = stableStringify(app.snapshot);
    if (skipNext.current) {
      // This render shows data we loaded ourselves, not the student's own work.
      skipNext.current = false;
      baseline.current = json;
    } else if (json !== baseline.current) {
      baseline.current = json;
      save("changedAt", Date.now());
    }
    if (cloudOn.current && activeSaver) activeSaver.save(app.snapshot, summary);
  }, [app.syncedFor, user, app.snapshot, summary]);

  return null;
}

/**
 * Deletes the account: confirm identity, stop all syncing (so nothing re-saves),
 * delete online data + login, then forget everything on this device.
 */
export function useDeleteAccount() {
  const { clearAll, career } = useApp();
  const portfolioSlug = career.portfolio.slug;
  const certificateId = career.certificateId;
  const navigate = useNavigate();
  return useCallback(async (password?: string) => {
    await confirmIdentity(password); // if this fails or is cancelled, nothing changes
    stopCloud();
    await eraseMyAccount({ portfolioSlug, certificateId });
    clearAll();
    clear("owner");
    clear("lastRoute");
    clear("changedAt");
    clear("bunny"); // Bunny chat history stays private to each student
    toast("Your account was deleted. Goodbye, and good luck! 👋");
    void navigate({ to: "/", replace: true });
  }, [clearAll, navigate, portfolioSlug, certificateId]);
}

/** Signs out: saves pending changes, then forgets this student on this device. */
export function useSignOut() {
  const { clearAll } = useApp();
  const navigate = useNavigate();
  return useCallback(async () => {
    if (isDemo()) { endDemo("/"); return; }
    try { await activeSaver?.flush(); } catch { /* keep going */ }
    stopCloud();
    await signOut();
    clearAll();
    clear("owner");
    clear("lastRoute");
    clear("changedAt");
    clear("bunny"); // Bunny chat history stays private to each student
    toast("Signed out. See you soon!");
    void navigate({ to: "/", replace: true });
  }, [clearAll, navigate]);
}
