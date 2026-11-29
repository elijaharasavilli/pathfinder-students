import { Compass, Hammer, Network, Palette, Search, ShieldCheck, type LucideIcon } from "lucide-react";

export type TypeId = "BUILD" | "DESIGN" | "DATA" | "SECURE" | "SYSTEMS" | "PEOPLE";
export const TYPE_IDS: TypeId[] = ["BUILD", "DESIGN", "DATA", "SECURE", "SYSTEMS", "PEOPLE"];
export type ThinkingType = { id: TypeId; name: string; title: string; icon: LucideIcon; color: string; description: string; atWork: string };

/** Six thinking types. Shown only on the results screen, never while answering. */
export const TYPES: Record<TypeId, ThinkingType> = {
  BUILD: { id: "BUILD", name: "Builder", title: "The Builder", icon: Hammer, color: "var(--ember-a)", description: "You love making things that people can use.", atWork: "Builders turn ideas into working apps, games and websites, one step at a time." },
  DESIGN: { id: "DESIGN", name: "Designer", title: "The Designer", icon: Palette, color: "var(--type-design)", description: "You make things beautiful and easy to use.", atWork: "Designers decide how screens look and feel, so people understand them instantly." },
  DATA: { id: "DATA", name: "Analyst", title: "The Analyst", icon: Search, color: "var(--xp)", description: "You find patterns and answers hidden in information.", atWork: "Analysts look at numbers and charts to explain what happened and what to do next." },
  SECURE: { id: "SECURE", name: "Guardian", title: "The Guardian", icon: ShieldCheck, color: "var(--success)", description: "You protect people and investigate what's wrong.", atWork: "Guardians spot tricks and dangers early and keep people's accounts safe." },
  SYSTEMS: { id: "SYSTEMS", name: "Architect", title: "The Architect", icon: Network, color: "var(--info)", description: "You make things work together reliably.", atWork: "Architects connect the pieces behind an app so it keeps running for millions of people." },
  PEOPLE: { id: "PEOPLE", name: "Leader", title: "The Leader", icon: Compass, color: "var(--type-people)", description: "You organize, explain and guide others.", atWork: "Leaders plan the work, explain it clearly and help the whole team finish on time." },
};
export const article = (name: string) => (/^[AEIOU]/.test(name) ? "an" : "a");
