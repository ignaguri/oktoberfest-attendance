import { describe, expect, it, vi } from "vitest";

// AuthContext.tsx pulls in several native-only modules (react-native, expo-*,
// @sentry/react-native, vexo-analytics) transitively. Mock them out so the
// module can be imported in a plain node test environment to exercise the
// pure `isDeadSessionSignOut` helper.
vi.mock("@sentry/react-native", () => ({
  captureMessage: vi.fn(),
  setUser: vi.fn(),
}));
vi.mock("vexo-analytics", () => ({
  identifyDevice: vi.fn(),
}));
vi.mock("@/lib/database/debug", () => ({
  clearAllData: vi.fn(),
}));
vi.mock("@/lib/database/init", () => ({
  getDatabase: vi.fn(),
}));
vi.mock("@/lib/live-activity/registered-token", () => ({
  forgetRegisteredToken: vi.fn(),
}));
vi.mock("@/lib/location/end-orphaned-session", () => ({
  endStoredLocationSession: vi.fn(),
}));
vi.mock("@/lib/notifications/handlers", () => ({
  clearBadgeCount: vi.fn(),
}));
vi.mock("@/lib/supabase", () => ({
  supabase: { auth: { onAuthStateChange: vi.fn(), getSession: vi.fn(), signOut: vi.fn() } },
}));
vi.mock("../oauth", () => ({
  signInWithApple: vi.fn(),
  signInWithFacebook: vi.fn(),
  signInWithGoogle: vi.fn(),
}));
vi.mock("../secure-storage", () => ({
  clearAllAuthData: vi.fn(),
  clearSession: vi.fn(),
  getStoredSession: vi.fn(),
  storeSession: vi.fn(),
  storeUserEmail: vi.fn(),
}));

import { isDeadSessionSignOut, runUserSignOut } from "../AuthContext";

describe("isDeadSessionSignOut", () => {
  it("is true for a library-driven SIGNED_OUT (not user-initiated)", () => {
    expect(isDeadSessionSignOut("SIGNED_OUT", false)).toBe(true);
  });
  it("is false when the user initiated the sign-out", () => {
    expect(isDeadSessionSignOut("SIGNED_OUT", true)).toBe(false);
  });
  it("is false for non-sign-out events", () => {
    expect(isDeadSessionSignOut("TOKEN_REFRESHED", false)).toBe(false);
    expect(isDeadSessionSignOut("SIGNED_IN", false)).toBe(false);
  });
});

describe("runUserSignOut", () => {
  it("marks the ref, leaving it set for the SIGNED_OUT event to clear", async () => {
    const userInitiatedRef = { current: false };
    await runUserSignOut(userInitiatedRef, async () => {});
    expect(userInitiatedRef.current).toBe(true);
  });

  it("clears the ref when sign-out throws, so a later eviction still warns", async () => {
    const userInitiatedRef = { current: false };
    const signOutError = new Error("network down");
    await expect(
      runUserSignOut(userInitiatedRef, async () => {
        throw signOutError;
      }),
    ).rejects.toThrow(signOutError);
    expect(userInitiatedRef.current).toBe(false);
    // With the flag cleared, a subsequent library eviction is not suppressed.
    expect(isDeadSessionSignOut("SIGNED_OUT", userInitiatedRef.current)).toBe(true);
  });
});
