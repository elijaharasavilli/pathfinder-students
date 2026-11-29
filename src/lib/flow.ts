import { roleById } from "@/data/roles";

/** Onboarding is finished once roles and a plan length are chosen. */
export const isOnboarded = (p: { roles: unknown[]; days: number | null }) => p.roles.length > 0 && p.days !== null;

/** Starting points. B.Tech/CSE students, or anyone else (no degree needed). */
export const BTECH_STAGES = ["1st year", "2nd year", "3rd year", "4th year", "Graduate"];
export const OPEN_STAGES = ["School student", "Other degree / diploma", "Working professional", "Career break / switching"];
export type Track = "btech" | "open";
/** Which track a saved answer belongs to (older accounts saved only B.Tech years). */
export const trackOf = (stage: string | null): Track | null => (!stage ? null : OPEN_STAGES.includes(stage) ? "open" : "btech");

/** Pages that belong to the first-time setup (onboarding, role quiz, plan building). */
const SETUP_PREFIXES = ["/onboarding", "/quiz", "/roles", "/compare", "/mode", "/chosen", "/languages", "/days", "/generating"];
export const isSetupPath = (path: string) => SETUP_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Where a signed-in student lands when they open the app:
 * - set up already → the last app page they used (never back into setup), else Home
 * - not set up yet → the setup step they stopped at, else the first step
 */
export function resumeTarget(last: string | null, onboarded: boolean): string {
  if (onboarded) return last && !isSetupPath(last) ? last : "/home";
  return last && isSetupPath(last) ? last : "/onboarding/1";
}

/** Where onboarding goes after roles are chosen. */
export const afterRoles = (ids: string[]) => (ids.length > 1 ? "/compare" : "/chosen") as "/compare" | "/chosen";
/** Programming languages only matter when a chosen role writes code. */
export const needsLanguages = (ids: string[]) => ids.some((id) => (roleById(id)?.codeLevel ?? "none") !== "none");
export const afterChosen = (ids: string[]) => (needsLanguages(ids) ? "/languages" : "/days") as "/languages" | "/days";
