import type { FirebaseOptions } from "firebase/app";

/**
 * Firebase web config for Google login, read from .env (NEXT_PUBLIC_FIREBASE_*). No keys in code.
 * Next.js only inlines NEXT_PUBLIC_* values when written out in full like below, so don't loop over them.
 * Restart `next dev` after changing .env.
 *
 * Firebase setup: Authentication → Sign-in method → enable Google; Authentication → Settings →
 * Authorized domains → add localhost and your live domain. backend/.env needs the same FIREBASE_PROJECT_ID.
 */
export const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
};
