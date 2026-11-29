import { dayKind, treeGrowth } from "../progress";

export type ShapeSpec =
  | { kind: "scatter" }
  | { kind: "river" }
  | { kind: "path" }
  | { kind: "ambient" }
  | { kind: "tree"; days: number; total: number; second?: { side: 1 | -1; shared: number } }
  | { kind: "icon"; glyph: string }
  /** Two SVG icons (24x24 Lucide markup): main large, second small beside it. */
  | { kind: "dualIcon"; main: string; side?: string }
  /** Path that splits into two branches near the top. */
  | { kind: "fork"; split: boolean }
  /** A glowing page with text lines (Master Prompt). */
  | { kind: "document" };

export type Shape = { positions: Float32Array; colors: Float32Array };
type RGB = [number, number, number];

const EMBER_A: RGB = [1, 0.302, 0.427]; // #FF4D6D
const EMBER_B: RGB = [1, 0.541, 0.357]; // #FF8A5B
const GOLD: RGB = [1, 0.76, 0.235]; // #FFC23C
const BLOOM: RGB = [1, 0.9, 0.82];
const BARK: RGB = [0.55, 0.22, 0.2];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function make(count: number, light: boolean, fill: (i: number, r: () => number) => { p: [number, number, number]; c: RGB }): Shape {
  const r = rng(1337 + count);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const k = light ? 0.62 : 1;
  for (let i = 0; i < count; i++) {
    const { p, c } = fill(i, r);
    positions.set(p, i * 3);
    colors.set([c[0] * k, c[1] * k, c[2] * k], i * 3);
  }
  return { positions, colors };
}

function scatter(count: number, light: boolean) {
  return make(count, light, (_i, r) => ({
    p: [(r() - 0.5) * 14, (r() - 0.5) * 9, (r() - 0.5) * 6],
    c: mix(EMBER_A, EMBER_B, r()),
  }));
}

function river(count: number, light: boolean) {
  return make(count, light, (_i, r) => {
    const x = (r() - 0.5) * 16;
    const spread = 0.9 * Math.pow(r(), 1.6) * (r() < 0.5 ? -1 : 1);
    return { p: [x, Math.sin(x * 0.45) * 0.9 - 0.6 + spread, (r() - 0.5) * 3], c: mix(EMBER_A, EMBER_B, (x + 8) / 16) };
  });
}

function path(count: number, light: boolean) {
  return make(count, light, (i, r) => {
    if (i % 9 === 0) {
      // ambient dust around the path
      return { p: [(r() - 0.5) * 10, (r() - 0.5) * 7, (r() - 0.5) * 4 - 1], c: mix(EMBER_A, EMBER_B, r()) };
    }
    const t = r();
    const y = -3 + t * 6.2;
    const x = Math.sin(t * Math.PI * 2.1 + 0.4) * (1.9 - t * 1.1) + 1.2;
    const z = 1.5 - t * 6;
    const w = (0.06 + (1 - t) * 0.32) * (r() - 0.5) * 2 * Math.pow(r(), 0.7);
    const c = mix(EMBER_A, EMBER_B, t);
    return { p: [x + w, y + (r() - 0.5) * 0.08, z + w * 0.6], c: t > 0.92 ? mix(c, BLOOM, 0.5) : c };
  });
}

function ambient(count: number, light: boolean) {
  return make(count, light, (_i, r) => {
    const a = r() * Math.PI * 2;
    const rad = 2 + Math.pow(r(), 0.5) * 6;
    return { p: [Math.cos(a) * rad, (r() - 0.5) * 8, Math.sin(a) * rad * 0.5 - 2], c: mix(EMBER_A, EMBER_B, r()) };
  });
}

type Seg = { a: [number, number, number]; b: [number, number, number]; depth: number };

function tree(count: number, light: boolean, days: number, total: number, second?: { side: 1 | -1; shared: number }) {
  const g = treeGrowth(days, total);
  const ratio = total > 0 ? Math.min(days / total, 1) : 0;
  const r0 = rng(42);
  const segs: Seg[] = [];
  const maxDepth = 4 + Math.round(ratio * 2);
  const grow = (a: [number, number, number], ang: number, yaw: number, len: number, depth: number) => {
    const b: [number, number, number] = [
      a[0] + Math.sin(ang) * Math.cos(yaw) * len,
      a[1] + Math.cos(ang) * len,
      a[2] + Math.sin(ang) * Math.sin(yaw) * len,
    ];
    segs.push({ a, b, depth });
    if (depth >= maxDepth) return;
    const kids = depth < 2 ? 2 : r0() < 0.6 ? 2 : 3;
    for (let k = 0; k < kids; k++) {
      const spread = 0.45 + r0() * 0.35;
      grow(b, ang + (k - (kids - 1) / 2) * spread + (r0() - 0.5) * 0.3, yaw + (r0() - 0.5) * 2.2, len * (0.68 + r0() * 0.1), depth + 1);
    }
  };
  if (second) {
    // main branch leans away from the side branch; side branch is smaller and leaves the trunk low
    const side = second.side;
    grow([0, -2.9, 0], -side * 0.22, 0, 1.5 * (0.6 + 0.4 * g), 0);
    const before = segs.length;
    grow([0, -2.1, 0], side * 0.95, 0, 1.05 * (0.6 + 0.4 * g), 2);
    for (let i = before; i < segs.length; i++) segs[i]!.depth = Math.max(segs[i]!.depth, 2);
  } else grow([0, -2.9, 0], 0, 0, 1.5 * (0.6 + 0.4 * g), 0);
  const sharedGold = second ? Math.min(Math.max(second.shared, 0), 1) * 0.45 : 0;
  const tips = segs.filter((s) => s.depth >= maxDepth - 2);
  const totalLen = segs.reduce((s, x) => s + Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1], x.b[2] - x.a[2]) * (1.6 - x.depth * 0.2), 0);
  const branchShare = 0.3;
  const leafShare = 0.25 + 0.5 * ratio;
  const branchN = Math.floor(count * branchShare);
  const leafN = Math.floor(count * leafShare);
  const shown = Math.max(days, 1);

  return make(count, light, (i, r) => {
    if (i < branchN) {
      let pick = r() * totalLen;
      let s = segs[0]!;
      for (const x of segs) {
        const l = Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1], x.b[2] - x.a[2]) * (1.6 - x.depth * 0.2);
        if (pick <= l) {
          s = x;
          break;
        }
        pick -= l;
      }
      const t = r();
      const th = (0.16 - s.depth * 0.025) * g;
      return {
        p: [s.a[0] + (s.b[0] - s.a[0]) * t + (r() - 0.5) * th, s.a[1] + (s.b[1] - s.a[1]) * t, s.a[2] + (s.b[2] - s.a[2]) * t + (r() - 0.5) * th],
        c: mix(BARK, EMBER_A, s.depth / maxDepth),
      };
    }
    if (i < branchN + leafN) {
      const li = i - branchN;
      const day = (li % shown) + 1;
      const kind = dayKind(day);
      const tip = tips[(li * 7919) % tips.length]!;
      const rad = kind === "project" ? 0.14 : 0.5 * (0.6 + 0.4 * g);
      const u = r() * Math.PI * 2;
      const v = Math.acos(2 * r() - 1);
      const d = Math.cbrt(r()) * rad;
      const c = kind === "revision" || r() < sharedGold ? GOLD : kind === "project" ? BLOOM : mix(EMBER_A, EMBER_B, r());
      return { p: [tip.b[0] + Math.sin(v) * Math.cos(u) * d, tip.b[1] + Math.cos(v) * d * 0.8, tip.b[2] + Math.sin(v) * Math.sin(u) * d], c };
    }
    // ground glow + floating motes
    if (r() < 0.55) {
      const a = r() * Math.PI * 2;
      const rad = Math.pow(r(), 0.6) * 3.2;
      return { p: [Math.cos(a) * rad, -3.05 + (r() - 0.5) * 0.05, Math.sin(a) * rad * 0.5], c: mix(EMBER_A, EMBER_B, r()) };
    }
    return { p: [(r() - 0.5) * 8, -2 + r() * 6, (r() - 0.5) * 4], c: mix(EMBER_B, GOLD, r() * 0.5) };
  });
}

function icon(count: number, light: boolean, glyph: string) {
  const size = 200;
  const pts: [number, number][] = [];
  if (typeof document !== "undefined") {
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const ctx = cv.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fff";
      ctx.font = `700 ${glyph.length > 2 ? 90 : 150}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(glyph, size / 2, size / 2);
      const data = ctx.getImageData(0, 0, size, size).data;
      for (let y = 0; y < size; y += 2) for (let x = 0; x < size; x += 2) if ((data[(y * size + x) * 4 + 3] ?? 0) > 128) pts.push([x, y]);
    }
  }
  if (!pts.length) return ambient(count, light);
  return make(count, light, (i, r) => {
    const pt = pts[Math.floor(r() * pts.length)]!;
    if (i % 6 === 0) return { p: [(r() - 0.5) * 9, (r() - 0.5) * 7, (r() - 0.5) * 3 - 1], c: mix(EMBER_A, EMBER_B, r()) };
    return { p: [(pt[0] / size - 0.5) * 5 + (r() - 0.5) * 0.03, -(pt[1] / size - 0.5) * 5, (r() - 0.5) * 0.3], c: mix(EMBER_A, EMBER_B, pt[1] / size) };
  });
}

/** Rasterise Lucide SVG markup (24x24 viewBox, stroked) to 2D points in -0.5..0.5. */
function svgPoints(svg: string): [number, number][] {
  if (typeof document === "undefined" || typeof DOMParser === "undefined") return [];
  const size = 160;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d");
  if (!ctx) return [];
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const k = size / 24;
  ctx.setTransform(k * 0.84, 0, 0, k * 0.84, size * 0.08, size * 0.08);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.4;
  ctx.lineCap = ctx.lineJoin = "round";
  const n = (el: Element, a: string) => parseFloat(el.getAttribute(a) ?? "0") || 0;
  doc.querySelectorAll("path,circle,rect,line,polyline,polygon,ellipse").forEach((el) => {
    const t = el.tagName.toLowerCase();
    if (t === "path") return ctx.stroke(new Path2D(el.getAttribute("d") ?? ""));
    ctx.beginPath();
    if (t === "circle") ctx.arc(n(el, "cx"), n(el, "cy"), n(el, "r"), 0, Math.PI * 2);
    else if (t === "ellipse") ctx.ellipse(n(el, "cx"), n(el, "cy"), n(el, "rx"), n(el, "ry"), 0, 0, Math.PI * 2);
    else if (t === "rect") ctx.roundRect(n(el, "x"), n(el, "y"), n(el, "width"), n(el, "height"), n(el, "rx"));
    else if (t === "line") { ctx.moveTo(n(el, "x1"), n(el, "y1")); ctx.lineTo(n(el, "x2"), n(el, "y2")); }
    else {
      const pts = (el.getAttribute("points") ?? "").trim().split(/[\s,]+/).map(Number);
      for (let i = 0; i + 1 < pts.length; i += 2) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i]!, pts[i + 1]!);
      if (t === "polygon") ctx.closePath();
    }
    ctx.stroke();
  });
  const data = ctx.getImageData(0, 0, size, size).data;
  const out: [number, number][] = [];
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) if ((data[(y * size + x) * 4 + 3] ?? 0) > 120) out.push([x / size - 0.5, y / size - 0.5]);
  return out;
}

function dualIcon(count: number, light: boolean, main: string, side?: string) {
  const a = svgPoints(main);
  const b = side ? svgPoints(side) : [];
  if (!a.length) return ambient(count, light);
  const hasB = b.length > 0;
  return make(count, light, (i, r) => {
    if (i % 8 === 0) return { p: [(r() - 0.5) * 10, (r() - 0.5) * 7, (r() - 0.5) * 3 - 1], c: mix(EMBER_A, EMBER_B, r()) };
    const useB = hasB && i % 8 >= 6; // ~25% of the shape for the side icon
    const pts = useB ? b : a;
    const pt = pts[Math.floor(r() * pts.length)]!;
    // fits a narrow phone frustum: main centred, side icon tucked top-right
    const scale = useB ? 1.15 : 2.7;
    const cx = hasB ? (useB ? 0.95 : -0.15) : 0;
    const cy = hasB ? (useB ? 2.25 : 0.1) : 0.35;
    const c = useB ? mix(EMBER_B, GOLD, 0.55) : mix(EMBER_A, EMBER_B, pt[1] + 0.5);
    return { p: [cx + pt[0] * scale + (r() - 0.5) * 0.02, cy - pt[1] * scale, (r() - 0.5) * 0.25], c };
  });
}

function fork(count: number, light: boolean, split: boolean) {
  return make(count, light, (i, r) => {
    if (i % 9 === 0) return { p: [(r() - 0.5) * 10, (r() - 0.5) * 7, (r() - 0.5) * 4 - 1], c: mix(EMBER_A, EMBER_B, r()) };
    const t = r();
    const y = -3 + t * 6;
    let x = Math.sin(t * Math.PI * 1.6 + 0.3) * (1.3 - t * 0.9) * (t < 0.5 ? 1 : 1 - (t - 0.5) * 2);
    let c = mix(EMBER_A, EMBER_B, t);
    if (split && t > 0.5) {
      const side = r() < 0.65 ? -1 : 1;
      const k = (t - 0.5) * 2;
      x += side * Math.pow(k, 1.3) * (side < 0 ? 1.9 : 1.3);
      if (side > 0) c = mix(c, GOLD, 0.5);
    }
    const w = (0.05 + (1 - t) * 0.28) * (r() - 0.5) * 2 * Math.pow(r(), 0.7);
    return { p: [x + w, y + (r() - 0.5) * 0.08, 1.2 - t * 4 + w * 0.6], c: t > 0.94 ? mix(c, BLOOM, 0.5) : c };
  });
}

function documentShape(count: number, light: boolean) {
  const W = 2.6, H = 3.4;
  return make(count, light, (i, r) => {
    if (i % 10 === 0) return { p: [(r() - 0.5) * 10, (r() - 0.5) * 7, (r() - 0.5) * 4 - 1], c: mix(EMBER_A, EMBER_B, r()) };
    const j = (s2: number) => (r() - 0.5) * s2;
    if (i % 3 === 0) {
      // page outline with a folded top-right corner
      const t = r() * 4, side = Math.floor(t), u = t - side;
      const pts: [number, number][] = side === 0 ? [[-W / 2 + u * (W - 0.6), H / 2]] : side === 1 ? [[W / 2, H / 2 - 0.6 - u * (H - 0.6)]] : side === 2 ? [[W / 2 - u * W, -H / 2]] : [[-W / 2, -H / 2 + u * H]];
      const [x, y] = pts[0]!;
      return { p: [x + j(0.05), y + j(0.05), j(0.1)], c: mix(EMBER_A, EMBER_B, r()) };
    }
    // text lines, the first one a bright heading
    const line = Math.floor(r() * 9);
    const y = H / 2 - 0.55 - line * 0.33;
    const len = line === 0 ? 0.55 : [0.92, 0.8, 0.88, 0.6, 0.9, 0.75, 0.85, 0.5][line - 1] ?? 0.8;
    const x = -W / 2 + 0.3 + r() * (W - 0.6) * len;
    return { p: [x, y + j(0.04), j(0.08)], c: line === 0 ? mix(GOLD, BLOOM, 0.4) : mix(EMBER_A, EMBER_B, r()) };
  });
}

export function buildShape(spec: ShapeSpec, count: number, light: boolean): Shape {
  switch (spec.kind) {
    case "scatter":
      return scatter(count, light);
    case "river":
      return river(count, light);
    case "path":
      return path(count, light);
    case "ambient":
      return ambient(count, light);
    case "tree":
      return tree(count, light, spec.days, spec.total, spec.second);
    case "icon":
      return icon(count, light, spec.glyph);
    case "dualIcon":
      return dualIcon(count, light, spec.main, spec.side);
    case "fork":
      return fork(count, light, spec.split);
    case "document":
      return documentShape(count, light);
  }
}
