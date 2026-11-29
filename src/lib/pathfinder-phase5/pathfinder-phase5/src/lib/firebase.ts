/**
 * firebase.ts — one place that starts Firebase for the whole app.
 *
 * WHY: every other file asks this module for `auth` and `db`, so Firebase is
 * only started once, and only in the browser (never during server rendering).
 *
 * The config below is NOT a secret. Firebase web configs are meant to be public.
 * Real security comes from firestore.rules (who can read/write what).
 */
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

// PathFinder's Firebase project (public web config, safe to commit)
const firebaseConfig = {
  apiKey: "AIzaSyCvSEmp8Jure-Ot64D7Bt7g_EM027grENo",
  authDomain: "pathfinder-students.firebaseapp.com",
  projectId: "pathfinder-students",
  storageBucket: "pathfinder-students.firebasestorage.app",
  messagingSenderId: "860260039155",
  appId: "1:860260039155:web:cdb365d2edbe4998dbba86",
};

export const isBrowser = typeof window !== "undefined";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function getFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } {
  if (!isBrowser) {
    throw new Error("Firebase can only be used in the browser.");
  }
  if (!app) {
    app = getApps()[0] ?? initializeApp(firebaseConfig);
    auth = getAuth(app);
    try {
      // Offline cache: the app keeps working without internet and syncs later.
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      // Already initialized (e.g. hot reload in dev) → reuse the existing instance.
      db = getFirestore(app);
    }
  }
  return { app: app!, auth: auth!, db: db! };
}
