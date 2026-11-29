import { describe, expect, it } from "vitest";
import { PASSWORD_MIN, passwordProblem, passwordStrength } from "@/lib/password";

describe("new-account password rules", () => {
  it("needs 8+ characters, a letter and a number", () => {
    expect(PASSWORD_MIN).toBe(8);
    expect(passwordProblem("abc123")).toMatch(/8 characters/); // the old 6-character minimum is no longer enough
    expect(passwordProblem("abcdefgh")).toMatch(/number/);
    expect(passwordProblem("12345679")).toMatch(/letter/);
    expect(passwordProblem("tamil2026")).toBeNull();
  });
  it("blocks spaces and very common passwords", () => {
    expect(passwordProblem("my pass 2026")).toMatch(/spaces/);
    expect(passwordProblem("Password123")).toMatch(/common/);
    expect(passwordProblem("pathfinder1")).toMatch(/common/);
  });
  it("has no maximum length", () => {
    expect(passwordProblem("a1".repeat(40))).toBeNull();
  });
});

describe("password strength meter", () => {
  it("is empty for no password", () => {
    expect(passwordStrength("")).toEqual({ level: 0, label: "" });
  });
  it("is Weak whenever a rule is broken", () => {
    expect(passwordStrength("abc").level).toBe(1);
    expect(passwordStrength("abcdefghijklmnop").level).toBe(1); // long but no number
    expect(passwordStrength("password123").level).toBe(1); // common
  });
  it("grows with length and variety", () => {
    expect(passwordStrength("tamil2026").label).toBe("Okay");
    expect(passwordStrength("tamilnadu2026").label).toBe("Good");
    expect(passwordStrength("Tamil2026").label).toBe("Good");
    expect(passwordStrength("Tamilnadu@2026").label).toBe("Strong");
  });
  it("never goes backwards when you add characters", () => {
    let prev = 0;
    for (const pw of ["t", "ta", "tamil", "tamil20", "tamil202", "tamil2026x", "tamil2026xyz", "Tamil2026xyz!"]) {
      const l = passwordStrength(pw).level;
      expect(l).toBeGreaterThanOrEqual(prev);
      prev = l;
    }
  });
});
