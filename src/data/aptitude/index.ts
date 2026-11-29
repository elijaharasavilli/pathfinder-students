import { LOGICAL } from "./logical";
import { QUANT } from "./quant";
import type { RawSet } from "./types";
import { VERBAL } from "./verbal";

export type TrackId = "quant" | "logical" | "verbal";
export type Mcq = { id: string; question: string; options: string[]; correct: number; solution: string };
export type AptSet = { id: string; track: TrackId; n: number; title: string; questions: Mcq[] };
export type Track = { id: TrackId; name: string; topics: string[]; minutes: number };

export const TRACKS: Track[] = [
  { id: "quant", name: "Quantitative", topics: ["Percentages", "Profit & loss", "Ratios", "Time & work", "Speed & distance", "Averages"], minutes: 15 },
  { id: "logical", name: "Logical reasoning", topics: ["Series", "Coding-decoding", "Blood relations", "Seating arrangement", "Syllogisms"], minutes: 12 },
  { id: "verbal", name: "Verbal", topics: ["Synonyms in context", "Sentence correction", "Reading comprehension"], minutes: 10 },
];

const build = (track: TrackId, sets: RawSet[]): AptSet[] =>
  sets.map((s, i) => ({
    id: `${track}-${i + 1}`, track, n: i + 1, title: s.title,
    questions: s.questions.map(([question, options, correct, solution], j) => ({ id: `${track}-${i + 1}-${j + 1}`, question, options: [...options], correct, solution })),
  }));

export const APT_SETS: AptSet[] = [...build("quant", QUANT), ...build("logical", LOGICAL), ...build("verbal", VERBAL)];
export const setsFor = (t: TrackId) => APT_SETS.filter((s) => s.track === t);
export const aptSetById = (id: string) => APT_SETS.find((s) => s.id === id);
export const trackById = (id: string) => TRACKS.find((t) => t.id === id);
