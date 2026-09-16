import {
  FIREBASE_AUTH_ERROR_MESSAGES,
  getFirebaseErrorCode,
} from "@/lib/client-portal/firebase-auth-errors";

describe("getFirebaseErrorCode", () => {
  it("extracts the code from a Firebase-style error object", () => {
    expect(getFirebaseErrorCode({ code: "auth/invalid-email" })).toBe("auth/invalid-email");
  });

  it("returns null for a plain Error with no code property", () => {
    expect(getFirebaseErrorCode(new Error("some message"))).toBeNull();
  });

  it("returns null for a non-string code", () => {
    expect(getFirebaseErrorCode({ code: 404 })).toBeNull();
  });

  it("returns null for null or non-object values", () => {
    expect(getFirebaseErrorCode(null)).toBeNull();
    expect(getFirebaseErrorCode("just a string")).toBeNull();
  });
});

describe("FIREBASE_AUTH_ERROR_MESSAGES", () => {
  it("covers the common setup issues that have nothing to do with env vars", () => {
    expect(FIREBASE_AUTH_ERROR_MESSAGES["auth/unauthorized-domain"]).toMatch(/authorized domains/i);
    expect(FIREBASE_AUTH_ERROR_MESSAGES["auth/operation-not-allowed"]).toMatch(/sign-in method/i);
    expect(FIREBASE_AUTH_ERROR_MESSAGES["auth/configuration-not-found"]).toMatch(/get started/i);
  });

  it("names the specific environment variable in API-key-related messages", () => {
    expect(FIREBASE_AUTH_ERROR_MESSAGES["auth/invalid-api-key"]).toContain(
      "NEXT_PUBLIC_FIREBASE_API_KEY"
    );
    expect(FIREBASE_AUTH_ERROR_MESSAGES["auth/api-key-not-valid"]).toContain(
      "NEXT_PUBLIC_FIREBASE_API_KEY"
    );
  });
});
