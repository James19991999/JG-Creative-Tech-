"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useClientPortalAuth } from "@/components/client-portal/AuthProvider";
import {
  FIREBASE_AUTH_ERROR_MESSAGES,
  getFirebaseErrorCode,
} from "@/lib/client-portal/firebase-auth-errors";

type State = "idle" | "submitting" | "error";

/**
 * Checks for a recognized Firebase error code FIRST, falling back to
 * a plain thrown Error's own .message only when there isn't one. This
 * order matters: Firebase's own FirebaseError class also extends the
 * native Error class, so an `error instanceof Error` check alone
 * matches Firebase errors too - checking that before the .code lookup
 * would mean Firebase's raw, often cryptic message (e.g. "Firebase:
 * Error (auth/unauthorized-domain).") always wins over the specific,
 * actionable mapped messages below, no matter how complete that
 * mapping is. The .message fallback exists for a different case: the
 * plain Error objects AuthProvider.signUp() throws for a server-side
 * failure (e.g. "An account with that email already exists..."),
 * which never have a recognized Firebase code at all.
 */
function friendlyError(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  if (code) {
    return FIREBASE_AUTH_ERROR_MESSAGES[code] ?? `Couldn't create your account (${code}). Please try again.`;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Couldn't create your account. Please try again.";
}

export function SignUpForm() {
  const { signUp, configured } = useClientPortalAuth();
  const router = useRouter();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setError(null);

    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    const confirmPassword = (form.elements.namedItem("confirmPassword") as HTMLInputElement)
      .value;

    if (password !== confirmPassword) {
      setState("error");
      setError("Those passwords don't match.");
      return;
    }

    try {
      await signUp(email, password, name);
      router.push("/client-portal");
    } catch (err) {
      setState("error");
      setError(friendlyError(err));
    }
  }

  if (!configured) {
    return (
      <div className="bg-surface-container-lowest p-8 rounded-xl whisper-shadow max-w-md mx-auto">
        <p className="text-on-surface-variant text-sm leading-relaxed">
          The client portal isn&apos;t configured yet. It needs Firebase
          credentials set as environment variables before anyone can sign
          up — see the portal setup notes in the README.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-surface-container-lowest p-8 rounded-xl whisper-shadow max-w-md mx-auto"
    >
      {error ? (
        <p role="alert" className="text-error text-sm font-bold mb-6">
          {error}
        </p>
      ) : null}

      <div className="mb-5">
        <label htmlFor="name" className="block text-sm font-bold text-ink mb-2">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="mb-5">
        <label htmlFor="email" className="block text-sm font-bold text-ink mb-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="mb-5">
        <label htmlFor="password" className="block text-sm font-bold text-ink mb-2">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <p className="text-xs text-on-surface-variant mt-1">At least 8 characters.</p>
      </div>

      <div className="mb-6">
        <label htmlFor="confirmPassword" className="block text-sm font-bold text-ink mb-2">
          Confirm password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <button
        type="submit"
        disabled={state === "submitting"}
        className="w-full bg-primary text-on-primary font-bold py-3 rounded-full hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-60 disabled:hover:scale-100"
      >
        {state === "submitting" ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
