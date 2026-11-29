import { roleById } from "@/data/roles";

/** Where onboarding goes after roles are chosen. */
export const afterRoles = (ids: string[]) => (ids.length > 1 ? "/compare" : "/chosen") as "/compare" | "/chosen";
/** Programming languages only matter when a chosen role writes code. */
export const needsLanguages = (ids: string[]) => ids.some((id) => (roleById(id)?.codeLevel ?? "none") !== "none");
export const afterChosen = (ids: string[]) => (needsLanguages(ids) ? "/languages" : "/days") as "/languages" | "/days";
