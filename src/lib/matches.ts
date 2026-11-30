/**
 * "My matches" on the roles screen. Uses the best information we have about the student:
 *  1. Role-finder results (thinking style) — strongest signal
 *  2. How much they enjoy coding
 *  3. Their track (non-B.Tech students → paths open to everyone)
 * Returns null when we know nothing yet, so the screen can suggest the role finder
 * instead of pretending every role is a match.
 */
import { OPEN_CATEGORIES, ROLES } from "@/data/roles";
import type { CodeComfort } from "./plan";
import { matchesComfort } from "./plan";
import { rankRoles, type FinderResult } from "./roleFinder";

export type Matches = { ids: Set<string>; reason: string };
const TOP_FROM_FINDER = 10;

export function myMatches(o: { finder: FinderResult | null; comfort: CodeComfort | null; openTrack: boolean }): Matches | null {
  if (o.finder) {
    const ranked = rankRoles(o.finder.profile, o.comfort).filter((r) => r.match >= 55).slice(0, TOP_FROM_FINDER);
    if (ranked.length) return { ids: new Set(ranked.map((r) => r.id)), reason: "Based on your role finder results" };
  }
  const byComfort = o.comfort && o.comfort !== "love";
  if (byComfort || o.openTrack) {
    const ids = ROLES.filter((r) =>
      (!byComfort || matchesComfort(o.comfort, r.codeLevel)) &&
      (!o.openTrack || OPEN_CATEGORIES.includes(r.category) || r.codeLevel !== "high")).map((r) => r.id);
    return { ids: new Set(ids), reason: byComfort ? "Based on how much you enjoy coding" : "Paths that don't need a computer-science degree" };
  }
  return null;
}
