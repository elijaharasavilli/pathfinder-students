/**
 * auth.ts — everything about logging in and out.
 *
 * Supports:
 *  - Google sign-in (popup, with redirect fallback when popups are blocked)
 *  - Email + password sign up / sign in / password reset
 *  - Creating the student's profile document in Firestore on first login
 *  - Friendly error messages students can understand
 */
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  reauthenticateWithPopup,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
  type User,
} from "firebase/auth";
import { deleteDoc, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type { User };

/** Listen for login/logout. Returns an unsubscribe function. */
export function watchAuth(callback: (user: User | null) => void): () => void {
  const { auth } = getFirebase();
  return onAuthStateChanged(auth, callback);
}

/** Google sign-in. Returns the user, or null if we switched to redirect mode. */
export async function signInWithGoogle(): Promise<User | null> {
  const { auth } = getFirebase();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    const result = await signInWithPopup(auth, provider);
    await ensureUserDoc(result.user);
    return result.user;
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (
      code === "auth/popup-blocked" ||
      code === "auth/operation-not-supported-in-this-environment"
    ) {
      await signInWithRedirect(auth, provider);
      return null; // page will reload; call completeRedirectSignIn() on app start
    }
    throw error;
  }
}

/** Call once when the app starts, to finish a redirect-based Google login. */
export async function completeRedirectSignIn(): Promise<User | null> {
  const { auth } = getFirebase();
  const result = await getRedirectResult(auth);
  if (result?.user) {
    await ensureUserDoc(result.user);
    return result.user;
  }
  return null;
}

export async function signUpWithEmail(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<User> {
  const { auth } = getFirebase();
  const cred = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password,
  );
  await updateProfile(cred.user, { displayName: input.name.trim() });
  await ensureUserDoc(cred.user, { name: input.name.trim(), phone: input.phone?.trim() });
  // Verify the email before Bunny can be used (stops fake accounts using up the free AI pool).
  await sendEmailVerification(cred.user).catch(() => {});
  return cred.user;
}

/** Bunny needs a verified email. Google accounts are always verified. */
export function needsEmailVerification(user: Pick<User, "emailVerified"> | null): boolean {
  return !!user && !user.emailVerified;
}

/** Sends the verification email again. */
export async function resendVerification(): Promise<void> {
  const u = getFirebase().auth.currentUser;
  if (u && !u.emailVerified) await sendEmailVerification(u);
}

/** After clicking the email link: refresh the account so the app (and Bunny) see "verified". */
export async function refreshVerified(): Promise<boolean> {
  const u = getFirebase().auth.currentUser;
  if (!u) return false;
  await u.reload();
  await u.getIdToken(true); // new login token, so Bunny's server sees email_verified = true
  return getFirebase().auth.currentUser?.emailVerified ?? false;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const { auth } = getFirebase();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureUserDoc(cred.user);
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  const { auth } = getFirebase();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOut(): Promise<void> {
  const { auth } = getFirebase();
  await firebaseSignOut(auth);
}

/**
 * Creates users/{uid} the first time, or just updates lastActiveAt afterwards.
 * Only fields that are actually provided are written (nothing gets wiped).
 */
async function ensureUserDoc(
  user: User,
  extra?: { name?: string; phone?: string },
): Promise<void> {
  const { db } = getFirebase();
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      name: extra?.name || user.displayName || "",
      email: user.email || "",
      ...(extra?.phone ? { phone: extra.phone } : {}),
      onboarded: false,
      createdAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  } else {
    await setDoc(
      ref,
      {
        lastActiveAt: serverTimestamp(),
        ...(extra?.name ? { name: extra.name } : {}),
        ...(extra?.phone ? { phone: extra.phone } : {}),
      },
      { merge: true },
    );
  }
}

/** How this account signs in (decides how we confirm identity before deleting). */
export function signInMethod(user: User): "google" | "password" {
  return user.providerData.some((p) => p.providerId === "google.com") ? "google" : "password";
}

/**
 * Permanently deletes the signed-in student's account and saved progress.
 * Firebase requires a fresh sign-in for this, so we confirm identity first.
 * Call stopCloud() BEFORE this so nothing re-saves the data afterwards.
 */
/** Step 1: confirm it's really you (Google pop-up or password). Nothing is deleted yet. */
export async function confirmIdentity(password?: string): Promise<void> {
  const { auth } = getFirebase();
  const user = auth.currentUser;
  if (!user) throw Object.assign(new Error("Not signed in"), { code: "auth/no-current-user" });
  if (signInMethod(user) === "google") await reauthenticateWithPopup(user, new GoogleAuthProvider());
  else await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email ?? "", password ?? ""));
}

/** Step 2: erase public pages, saved progress, the profile, and the login itself. */
export async function eraseMyAccount(publicDocs: { portfolioSlug?: string | null; certificateId?: string | null } = {}): Promise<void> {
  const { auth, db } = getFirebase();
  const user = auth.currentUser;
  if (!user) throw Object.assign(new Error("Not signed in"), { code: "auth/no-current-user" });
  if (publicDocs.portfolioSlug) await deleteDoc(doc(db, "portfolios", publicDocs.portfolioSlug)).catch(() => {});
  if (publicDocs.certificateId) await deleteDoc(doc(db, "certificates", publicDocs.certificateId)).catch(() => {});
  await deleteDoc(doc(db, "users", user.uid, "private", "state"));
  await deleteDoc(doc(db, "users", user.uid));
  await deleteUser(user);
}

/** Turns Firebase error codes into simple messages for students. */
export function friendlyAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "This email already has an account. Try signing in instead.",
    "auth/invalid-email": "That email doesn't look right. Please check it.",
    "auth/weak-password": "Use a stronger password (at least 6 characters).",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/user-not-found": "No account found with this email. Try signing up.",
    "auth/too-many-requests": "Too many attempts. Please wait a minute and try again.",
    "auth/network-request-failed": "No internet connection. Please check and try again.",
    "auth/popup-closed-by-user": "Google sign-in was closed. Please try again.",
    "auth/requires-recent-login": "For safety, please sign in again and retry.",
    "auth/user-mismatch": "That's a different account. Use the account you're deleting.",
    "auth/unauthorized-domain":
      "This website isn't allowed to sign in yet. (Admin: add it in Firebase → Authentication → Settings → Authorized domains.)",
  };
  return messages[code] ?? "Something went wrong. Please try again.";
}
