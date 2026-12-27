import type { LocationObject } from "expo-location";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createLocationSender } from "../location-sender";

const mocks = vi.hoisted(() => ({ updateLocation: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { location: { updateLocation: mocks.updateLocation } },
}));
vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn() } }));

const MINUTE_MS = 60 * 1000;

const position = {
  coords: { latitude: 48.13, longitude: 11.55, accuracy: 10 },
  timestamp: Date.now(),
} as LocationObject;

function sessionEndingIn(ms: number) {
  return { id: "session-1", expiresAt: new Date(Date.now() + ms).toISOString() };
}

describe("createLocationSender", () => {
  beforeEach(() => {
    mocks.updateLocation.mockReset();
  });

  it("sends every position to its session", async () => {
    const onExpired = vi.fn();
    const send = createLocationSender(sessionEndingIn(MINUTE_MS), onExpired);

    await send(position);
    await send(position);

    expect(mocks.updateLocation).toHaveBeenCalledTimes(2);
    expect(mocks.updateLocation).toHaveBeenCalledWith(
      "session-1",
      expect.objectContaining({ latitude: 48.13, longitude: 11.55 }),
    );
    expect(onExpired).not.toHaveBeenCalled();
  });

  it("ends sharing instead of sending once the time is up", async () => {
    const onExpired = vi.fn();
    const send = createLocationSender(sessionEndingIn(-MINUTE_MS), onExpired);

    await send(position);

    expect(mocks.updateLocation).not.toHaveBeenCalled();
    expect(onExpired).toHaveBeenCalledOnce();
  });
});
