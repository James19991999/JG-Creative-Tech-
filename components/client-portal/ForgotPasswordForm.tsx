"use client";

import { useState, type FormEvent } from "react";
import { useClientPortalAuth } from "@/components/client-portal/AuthProvider";
import {
  FIREBASE_AUTH_ERROR_MESSAGES,
  getFirebaseErrorCode,
} from "@/lib/client-portal/firebase-auth-errors";

type State = "idle" | "submitting" | "sent" | "error";

function friendlyError(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  if (code) {
    return FIREBASE_AUTH_ERROR_MESSAGES[code] ?? `Couldn't send the reset email (${code}). Please try again.`;
  }
  return "Couldn't send the reset email. Please try again.";
}

export function ForgotPasswordForm() {
  const { sendPasswordReset, configured } = useClientPortalAuth();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setError(null);

    const email = (
      event.currentTarget.elements.namedItem("email") as HTMLInputElement
    ).value.trim();

    try {
      await sendPasswordReset(email);
      setSentTo(email);
      setState("sent");
    } catch (err) {
      // An unknown email is reported exactly like success so this form can't be
      // used to discover which addresses have accounts.
      if (getFirebaseErrorCode(err) === "auth/user-not-found") {
        setSentTo(email);
        setState("sent");
        return;
      }
      setState("error");
      setError(friendlyError(err));
    }
  }

  const card =
    "bg-surface-container-lowest p-8 rounded-xl whisper-shadow max-w-md mx-auto";

  if (!configured) {
    return (
      <div className={card}>
        <p className="text-on-surface-variant text-sm leading-relaxed">
          The client portal isn&apos;t configured yet, so passwords can&apos;t be
          reset from here. Please contact JG Creative Tech for help.
        </p>
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div className={card} role="status">
        <h2 className="font-newsreader text-xl font-bold text-ink mb-3">
          Check your email
        </h2>
        <p className="text-on-surface-variant text-sm leading-relaxed">
          If an account exists for <strong className="text-ink">{sentTo}</strong>,
          we&apos;ve sent a link to reset your password. It can take a few
          minutes to arrive - check your spam folder too.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={card}>
      {error ? (
        <p role="alert" className="text-error text-sm font-bold mb-6">
          {error}
        </p>
      ) : null}

      <div className="mb-6">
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

      <button
        type="submit"
        disabled={state === "submitting"}
        className="w-full bg-primary text-on-primary font-bold py-3 rounded-full hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-60 disabled:hover:scale-100"
      >
        {state === "submitting" ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
