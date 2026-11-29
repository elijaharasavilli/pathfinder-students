import { describe, expect, it } from "vitest";
import { isPreviewHostname } from "@/lib/pwa";
import { shouldShowInstallCard, type InstallState } from "@/lib/install";

describe("preview host detection", () => {
  it.each([
    "id-preview--70575537-1519-4498-8076-17bb77bdd424.lovable.app",
    "id-preview-6--70575537-1519-4498-8076-17bb77bdd424.lovable.app",
    "id-preview-abc123--70575537-1519-4498-8076-17bb77bdd424.lovable.app",
    "preview--pathfinder-students.lovable.app",
    "project--70575537-1519-4498-8076-17bb77bdd424-dev.lovable.app",
    "70575537-1519-4498-8076-17bb77bdd424.lovableproject.com",
    "live.lovableproject-dev.com",
  ])("blocks editor preview host %s", (hostname) => {
    expect(isPreviewHostname(hostname)).toBe(true);
  });

  it.each([
    "pathfinder-students.lovable.app",
    "another-published-app.lovable.app",
    "pathfinder.example.com",
    "preview-v2--shop.example.com",
  ])("allows published host %s", (hostname) => {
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
