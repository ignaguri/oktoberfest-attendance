import { afterEach, describe, expect, it, vi } from "vitest";

import { closeSignupSource, isSignupSourceClosed } from "../signup-source-closed";

describe("closing the signup source question", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("counts for that user only", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    expect(isSignupSourceClosed("ana")).toBe(false);

    closeSignupSource("ana");

    expect(isSignupSourceClosed("ana")).toBe(true);
    expect(isSignupSourceClosed("ben")).toBe(false);
  });

  it("survives a browser that blocks storage", () => {
    const blocked = () => {
      throw new DOMException("denied", "SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });

    expect(isSignupSourceClosed("ana")).toBe(false);
    expect(() => closeSignupSource("ana")).not.toThrow();
  });
});
