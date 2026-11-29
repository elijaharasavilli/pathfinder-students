/**
 * Password rules for new accounts (sign-in still accepts older 6-character passwords).
 * Pure functions, unit-tested in test/password.test.ts.
 */
export const PASSWORD_MIN = 8;

/** Passwords people guess first. Lower-case comparison. */
const COMMON = new Set([
  "password", "password1", "password12", "password123", "12345678", "123456789", "1234567890", "qwerty123", "qwertyuiop",
  "iloveyou1", "abc12345", "abcd1234", "admin123", "welcome1", "welcome123", "india123", "pathfinder", "pathfinder1",
  "pathfinder123", "student1", "student123", "11111111", "00000000", "asdf1234", "letmein1",
]);

/** First problem with a new password, in simple words — or null when it's acceptable. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters`;
  if (!/[0-9]/.test(pw)) return "Add at least one number";
  if (!/[A-Za-z]/.test(pw)) return "Add at least one letter";
  if (/\s/.test(pw)) return "Remove the spaces";
  if (COMMON.has(pw.toLowerCase())) return "That password is too common. Try another one";
  return null;
}

export type StrengthLevel = 0 | 1 | 2 | 3 | 4;
export type Strength = { level: StrengthLevel; label: string };

/**
 * 0 = empty, 1 = Weak, 2 = Okay, 3 = Good, 4 = Strong.
 * A password that breaks a rule is never better than Weak.
 */
export function passwordStrength(pw: string): Strength {
  if (!pw) return { level: 0, label: "" };
  if (passwordProblem(pw)) return { level: 1, label: "Weak" };
  let points = 2; // meets the rules: 8+ characters, a letter and a number
  if (pw.length >= 12) points++;
  if ((/[a-z]/.test(pw) && /[A-Z]/.test(pw)) || /[^A-Za-z0-9]/.test(pw)) points++;
  const level = Math.min(4, points) as StrengthLevel;
  return { level, label: ["", "Weak", "Okay", "Good", "Strong"][level] as string };
}
