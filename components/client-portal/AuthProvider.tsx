"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isPortalConfigured } from "@/lib/firebase-client";

type AuthState = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/**
 * Wraps the client portal. Subscribes to Firebase Auth state and makes
 * { user, loading, signIn, signOut } available via useClientPortalAuth().
 *
 * This is a UX convenience, not the security boundary - the real
 * boundary is Firestore/Storage Security Rules, which independently
 * verify auth.uid on every read/write regardless of what this
 * component renders. See firestore.rules / storage.rules.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isPortalConfigured();

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function signIn(email: string, password: string) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Portal is not configured.");
    }
    await signInWithEmailAndPassword(auth, email, password);
  }

  /**
   * Creates the account via the server (Admin SDK - see
   * app/api/client-portal/sign-up/route.ts, which also creates the
   * Firestore profile document a plain client-side signUp call
   * couldn't, since that document is read-only from the client by
   * design), then signs in client-side with the same credentials to
   * establish the real Firebase Auth session the rest of the portal
   * needs.
   */
  async function signUp(email: string, password: string, displayName: string) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Portal is not configured.");
    }

    const response = await fetch("/api/client-portal/sign-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Couldn't create your account. Please try again.");
    }

    await signInWithEmailAndPassword(auth, email, password);
  }

  /**
   * Emails a password-reset link via Firebase Auth. The link, the reset page
   * and the token handling are all Firebase's own, so no password ever passes
   * through this app. Template wording/sender can be customised in Firebase
   * Console -> Authentication -> Templates.
   */
  async function sendPasswordReset(email: string) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Portal is not configured.");
    }
    await sendPasswordResetEmail(auth, email.trim());
  }

  async function signOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await firebaseSignOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, configured, signIn, signUp, sendPasswordReset, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useClientPortalAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useClientPortalAuth must be used within AuthProvider");
  }
  return ctx;
}
