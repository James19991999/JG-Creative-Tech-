/**
 * Maps Firebase Auth error codes to specific, actionable messages.
 * Sign-in and sign-up errors happen entirely client-side via the
 * Firebase JS SDK - there is no server log to check for these the way
 * there is for the Admin SDK or the chat route, so the error text
 * shown directly in the UI is the only diagnostic signal available.
 * A generic "please try again" for an unrecognized code throws that
 * signal away.
 *
 * Several of these are common first-time setup issues that have
 * nothing to do with environment variables at all - a correctly
 * configured API key and project ID still won't let anyone sign in
 * if, for example, the deployed domain isn't in Firebase's authorized
 * domains list, or the Email/Password sign-in provider was never
 * enabled in the console. Naming the actual fix in the message means
 * whoever sees it doesn't have to guess or dig through logs that
 * don't exist for this category of error.
 */
export const FIREBASE_AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email or password isn't right.",
  "auth/invalid-email": "That doesn't look like a valid email address.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/email-already-in-use": "An account with that email already exists. Try signing in instead.",
  "auth/unauthorized-domain":
    "This domain isn't authorized for sign-in yet. In Firebase Console, go to Authentication -> Settings -> Authorized domains and add this site's real domain.",
  "auth/operation-not-allowed":
    "Email/password sign-in isn't enabled for this Firebase project yet. In Firebase Console, go to Authentication -> Sign-in method and enable the Email/Password provider.",
  "auth/configuration-not-found":
    "Firebase Authentication hasn't been set up for this project yet - in Firebase Console, open Authentication and click \"Get started\" at least once.",
  "auth/invalid-api-key":
    "The configured Firebase API key isn't valid - double-check NEXT_PUBLIC_FIREBASE_API_KEY against Firebase Console -> Project Settings -> General.",
  "auth/api-key-not-valid":
    "The configured Firebase API key isn't valid - double-check NEXT_PUBLIC_FIREBASE_API_KEY against Firebase Console -> Project Settings -> General.",
  "auth/app-not-authorized":
    "This app isn't authorized to use Firebase Authentication for this project - check that NEXT_PUBLIC_FIREBASE_* values all belong to the same Firebase project.",
  "auth/network-request-failed": "Couldn't reach Firebase. Check your connection and try again.",
};

/**
 * Extracts a Firebase error `code` from whatever shape was thrown -
 * the Firebase JS SDK throws objects with a `.code` property (not
 * necessarily real Error instances in every SDK version/wrapper), so
 * a plain `instanceof Error` check alone can miss it.
 */
export function getFirebaseErrorCode(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}
