import { describe, expect, it } from "vitest";
import { isPreviewHostname } from "@/lib/pwa";
import { shouldShowInstallCard, type InstallState } from "@/lib/install";

describe("preview host detection", () => {
  it.each([
    "pathfinderstudents-git-feature-elijah.vercel.app",
    "pathfinderstudents-git-main-elijaharasavillis-projects.vercel.app",
  ])("blocks branch preview host %s", (hostname) => {
    expect(isPreviewHostname(hostname)).toBe(true);
  });

  it.each([
    "pathfinderstudents.vercel.app",
    "pathfinder.elijaharasavilli.workers.dev",
    "pathfinder.example.com",
    "localhost",
  ])("allows live host %s", (hostname) => {
    expect(isPreviewHostname(hostname)).toBe(false);
  });
});

describe("Home install card", () => {
  const state: InstallState = { canPrompt: false, installed: false, ios: false, ready: true };

  it("stays available with manual steps when the browser cannot prompt", () => {
    expect(shouldShowInstallCard(state, null, "2026-11-29", false)).toBe(true);
  });

  it("is hidden while running as an installed standalone app", () => {
    expect(shouldShowInstallCard(state, null, "2026-11-29", true)).toBe(false);
  });

  it("is hidden for the rest of the day after dismissal", () => {
    expect(shouldShowInstallCard(state, "2026-11-29", "2026-11-29", false)).toBe(false);
  });
});
