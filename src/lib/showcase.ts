/**
 * Public showcase: a student's portfolio page (/u/<name>) and verifiable certificates (/verify/<id>).
 * Public documents never contain email or phone numbers. Pure helpers are unit-tested.
 */
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";
import { safeLink } from "./announcements";

/* ---------- portfolio ---------- */

export type SocialLinks = { github: string; linkedin: string; youtube: string; instagram: string; website: string };
export type PortfolioSettings = { slug: string | null; bio: string; links: SocialLinks; show: { projects: boolean; skills: boolean; progress: boolean; badges: boolean } };
export const EMPTY_PORTFOLIO: PortfolioSettings = { slug: null, bio: "", links: { github: "", linkedin: "", youtube: "", instagram: "", website: "" }, show: { projects: true, skills: true, progress: true, badges: true } };

export type PortfolioDoc = {
  uid: string; name: string; headline: string; stage: string; bio: string;
  skills: string[]; projects: { name: string; url: string | null; demo: string | null; summary: string; languages: string[] }[];
  stats: { days: number; xp: number; badges: number } | null; badges: string[];
  links: Partial<SocialLinks>; updatedAt: number;
};

const RESERVED = new Set(["admin", "api", "app", "login", "signup", "verify", "pathfinder", "support", "help", "settings", "u"]);
export const slugify = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
export const validSlug = (s: string) => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(s) && !s.includes("--") && !RESERVED.has(s);

const clip = (s: string, n: number) => s.replace(/\s+/g, " ").trim().slice(0, n);
const noContact = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "").replace(/\+?\d[\d\s-]{8,}\d/g, "");

export type PortfolioInput = {
  uid: string; name: string; role: string; stage: string; settings: PortfolioSettings;
  skills: string[]; projects: { name: string; url: string | null; demo: string | null; summary: string; languages: string[] }[];
  days: number; xp: number; badges: string[];
};

/** Builds the public document — only what the student chose to show, never contact details. */
export function buildPortfolio(i: PortfolioInput, now = Date.now()): PortfolioDoc {
  const s = i.settings;
  const links: Partial<SocialLinks> = {};
  for (const [k, v] of Object.entries(s.links) as [keyof SocialLinks, string][]) { const l = safeLink(v || null); if (l) links[k] = l; }
  return {
    uid: i.uid, name: clip(i.name, 60) || "PathFinder student", headline: clip(i.role, 60), stage: clip(i.stage, 40), bio: clip(noContact(s.bio), 280),
    skills: s.show.skills ? i.skills.slice(0, 16).map((x) => clip(x, 40)) : [],
    projects: s.show.projects ? i.projects.slice(0, 5).map((p) => ({ name: clip(p.name, 60), url: safeLink(p.url), demo: safeLink(p.demo), summary: clip(noContact(p.summary), 200), languages: p.languages.slice(0, 4) })) : [],
    stats: s.show.progress ? { days: i.days, xp: i.xp, badges: i.badges.length } : null,
    badges: s.show.badges ? i.badges.slice(0, 12).map((b) => clip(b, 40)) : [],
    links, updatedAt: now,
  };
}

const pcol = () => "portfolios";
export class SlugTakenError extends Error {}
/** Publish or update. Someone else's name → SlugTakenError. */
export async function publishPortfolio(slug: string, d: PortfolioDoc) {
  try { await setDoc(doc(getFirebase().db, pcol(), slug), d); }
  catch (e) { if ((e as { code?: string }).code === "permission-denied") throw new SlugTakenError(slug); throw e; }
}
export const unpublishPortfolio = (slug: string) => deleteDoc(doc(getFirebase().db, pcol(), slug));
export async function loadPortfolio(slug: string): Promise<PortfolioDoc | null> {
  const snap = await getDoc(doc(getFirebase().db, pcol(), slug));
  return snap.exists() ? (snap.data() as PortfolioDoc) : null;
}

/* ---------- certificates ---------- */

export type CertificateDoc = { uid: string; id: string; name: string; role: string; days: number; projects: number; issuedAt: unknown };
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion
export function newCertId(rand: () => number = Math.random) { return `PF-${Array.from({ length: 8 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join("")}`; }
export const validCertId = (id: string) => /^PF-[A-Z0-9]{8}$/.test(id);
/** A certificate is earned by finishing every day of a plan that's at least 2 weeks long. */
export const certificateEligible = (doneCount: number, planLength: number) => planLength >= 14 && doneCount >= planLength;

export async function issueCertificate(c: Omit<CertificateDoc, "issuedAt">) {
  await setDoc(doc(getFirebase().db, "certificates", c.id), { ...c, name: clip(c.name, 60), role: clip(c.role, 60), issuedAt: serverTimestamp() });
}
export async function loadCertificate(id: string): Promise<(CertificateDoc & { issued: Date | null }) | null> {
  if (!validCertId(id)) return null;
  const snap = await getDoc(doc(getFirebase().db, "certificates", id));
  if (!snap.exists()) return null;
  const d = snap.data() as CertificateDoc & { issuedAt?: { toDate?: () => Date } };
  return { ...d, issued: d.issuedAt?.toDate?.() ?? null };
}
export const deleteCertificate = (id: string) => deleteDoc(doc(getFirebase().db, "certificates", id));
