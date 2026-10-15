import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/client-portal/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | Infrastructure Portal",
  robots: { index: false, follow: false },
};

export default function ClientPortalForgotPasswordPage() {
  return (
    <main
      id="main-content"
      className="bg-surface min-h-screen flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-newsreader text-3xl font-bold text-ink">
            Reset your password
          </h1>
          <p className="text-on-surface-variant mt-2 text-sm">
            Enter your account email and we&apos;ll send you a reset link.
          </p>
        </div>
        <ForgotPasswordForm />
        <p className="text-center text-sm text-on-surface-variant mt-6">
          Remembered it?{" "}
          <a href="/client-portal/sign-in" className="text-ink font-bold hover:underline">
            Back to sign in
          </a>
        </p>
      </div>
    </main>
  );
}
