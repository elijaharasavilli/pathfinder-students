import { WEEK_LEN, type PlanDay } from "@/lib/plan";

/** One stop on the roadmap: where its circle goes and where its title fits. */
export type Stop = { d: PlanDay; x: number; y: number; weekStart: boolean };
export type RoadmapLayout = { stops: Stop[]; path: (upTo?: number) => string; width: number; height: number; wide: boolean };

export const PHONE_W = 340;
export const WIDE_W = 1040;
const STEP = 92, WEEK_GAP = 74, TODAY_GAP = 42;
export const ROW = 214, TOP = 104;
const LEFT = 82;
/** Narrower than this, seven titles don't fit side by side, so the winding trail is used. */
export const WIDE_MIN = 880;

const at = (stops: Stop[], i: number) => stops[i]!;

/** Phone: a winding trail, top to bottom. `today` gets extra room above it for its flag. */
export function phoneLayout(plan: PlanDay[], today: number, room = PHONE_W): RoadmapLayout {
  const width = Math.min(PHONE_W, room);
  let y = 100;
  const stops = plan.map((d, i): Stop => {
    const weekStart = i % WEEK_LEN === 0;
    if (i > 0 && weekStart) y += WEEK_GAP;
    if (i > 0 && d.n === today) y += TODAY_GAP;
    const s = { d, x: width / 2 + Math.sin(i * 0.85 + 0.35) * width * 0.27, y, weekStart };
    y += STEP;
    return s;
  });
  const path = (upTo = stops.length) => {
    if (!stops.length) return "";
    let p = `M ${at(stops, 0).x} ${at(stops, 0).y}`;
    for (let i = 1; i < Math.min(upTo, stops.length); i++) {
      const a = at(stops, i - 1), b = at(stops, i), m = (a.y + b.y) / 2;
      p += ` C ${a.x} ${m}, ${b.x} ${m}, ${b.x} ${b.y}`;
    }
    return p;
  };
  return { stops, path, width, height: (stops.at(-1)?.y ?? 0) + 90, wide: false };
}

/** Laptop: one week per row; the trail turns back at the end of each row. */
export function wideLayout(plan: PlanDay[], room = WIDE_W): RoadmapLayout {
  const width = Math.min(WIDE_W, room);
  const col = (width - LEFT * 2) / (WEEK_LEN - 1);
  const stops = plan.map((d, i): Stop => {
    const row = Math.floor(i / WEEK_LEN), c = i % WEEK_LEN;
    return { d, x: LEFT + col * (row % 2 ? WEEK_LEN - 1 - c : c), y: TOP + row * ROW + Math.sin(i * 1.3) * 14, weekStart: c === 0 };
  });
  const path = (upTo = stops.length) => {
    if (!stops.length) return "";
    let p = `M ${at(stops, 0).x} ${at(stops, 0).y}`;
    for (let i = 1; i < Math.min(upTo, stops.length); i++) {
      const a = at(stops, i - 1), b = at(stops, i);
      if (b.weekStart) {
        const k = a.x > width / 2 ? 100 : -100;
        p += ` C ${a.x + k} ${a.y}, ${b.x + k} ${b.y}, ${b.x} ${b.y}`;
      } else {
        const m = (a.x + b.x) / 2;
        p += ` C ${m} ${a.y}, ${m} ${b.y}, ${b.x} ${b.y}`;
      }
    }
    return p;
  };
  const rows = Math.ceil(plan.length / WEEK_LEN);
  return { stops, path, width, height: TOP + Math.max(0, rows - 1) * ROW + 130, wide: true };
}
