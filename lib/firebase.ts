"use client";

import type { FirebaseApp } from "firebase/app";
import { firebaseConfig } from "./firebaseConfig";

/** Config lives in ./firebaseConfig.ts (paste your Firebase web app values there). */
const config = firebaseConfig;

export function isFirebaseConfigured() {
  return Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
}

let appPromise: Promise<FirebaseApp> | null = null;

/** Loads the Firebase SDK only when needed (keeps it out of the initial bundle). */
function getApp(): Promise<FirebaseApp> {
  if (!appPromise) {
    appPromise = import("firebase/app").then(({ getApps, initializeApp }) => getApps()[0] ?? initializeApp(config));
  }
  return appPromise;
}

export interface GoogleProfile {
  uid: string;
  name: string;
  email: string;
  photoUrl?: string;
  /** Firebase ID token: the backend verifies it with Google before logging in. */
  idToken: string;
}

/** Thrown when the user closes the Google popup; callers should ignore it. */
export class GoogleCancelledError extends Error {}

const FRIENDLY: Record<string, string> = {
  "auth/popup-blocked": "Your browser blocked the Google popup. Allow popups for this site and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/unauthorized-domain": "This domain is not allowed in Firebase. Add it under Authentication → Settings → Authorized domains.",
  "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase (Authentication → Sign-in method).",
  "auth/invalid-api-key": "Firebase API key is invalid. Check apiKey in lib/firebaseConfig.ts.",
};

export async function signInWithGoogle(): Promise<GoogleProfile> {
  if (!isFirebaseConfigured()) throw new Error("Google login is not set up yet. Add the Firebase config in lib/firebaseConfig.ts.");
  const app = await getApp();
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut } = await import("firebase/auth");
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    const { user } = await signInWithPopup(auth, provider);
    if (!user.email) throw new Error("Your Google account has no email address.");
    const profile: GoogleProfile = {
      uid: user.uid,
      name: user.displayName || user.email.split("@")[0],
      email: user.email,
      photoUrl: user.photoURL ?? undefined,
      idToken: await user.getIdToken(),
    };
    // The site keeps its own session; don't leave a separate Firebase session behind.
    await signOut(auth);
    return profile;
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") throw new GoogleCancelledError();
    if (code && FRIENDLY[code]) throw new Error(FRIENDLY[code]);
    throw e instanceof Error ? e : new Error("Google login failed");
  }
}
