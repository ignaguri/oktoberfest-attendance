// Integration test: requires a running local Supabase.
// Run with: pnpm --filter=@prostcounter/api test:integration game-connections
import { createHash, randomBytes } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestUser, type TestUser } from "../../../__tests__/helpers/day-plan-fixtures";
import { deleteTestUsersAndFestivals } from "../../../__tests__/helpers/test-cleanup";
import {
  createTestSupabaseAdmin,
  createTestSupabaseAnon,
  createTestSupabaseWithAuth,
} from "../../../__tests__/helpers/test-supabase";
import { SupabaseGameConnectionRepository } from "../game-connection.repository";

const PERMISSION_DENIED = "42501";
const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
const MAX_WRONG_TRIES = 5;

const admin = createTestSupabaseAdmin();
const game = createTestSupabaseAnon();
let player: TestUser;
let other: TestUser;

const newSecret = () => randomBytes(32).toString("hex");
const challengeOf = (secret: string) => createHash("sha256").update(secret).digest("hex");
/** Never the right one: 0 isn't a letter of the codes */
const WRONG_CODE = "00000";

async function sayYes(user: TestUser, secret: string) {
  const { data, error } = await createTestSupabaseWithAuth(user.token).rpc(
    "create_game_connect_code",
    { p_challenge: challengeOf(secret), p_device: "iphone" },
  );
  expect(error).toBeNull();
  return data as string | null;
}

async function connect(secret: string, code: string | null) {
  const { data, error } = await game.rpc("connect_game", { p_secret: secret, p_code: code ?? "" });
  expect(error).toBeNull();
  return data![0];
}

async function connectedKey(user: TestUser) {
  const secret = newSecret();
  const { status, game_key: key } = await connect(secret, await sayYes(user, secret));
  expect(status).toBe("ok");
  return key;
}

async function readScores(key: string) {
  const { data, error } = await game.rpc("get_game_scores_by_key", { p_key: key });
  expect(error).toBeNull();
  return data!;
}

async function submit(key: string, points: number) {
  const { data, error } = await game.rpc("submit_game_score_by_key", {
    p_key: key,
    p_board: "schicht",
    p_garden: "isar",
    p_points: points,
  });
  expect(error).toBeNull();
  return data;
}

beforeAll(async () => {
  player = await createTestUser("connect-player");
  other = await createTestUser("connect-other");
});

afterAll(async () => {
  await deleteTestUsersAndFestivals(admin, {
    userIds: [player?.id, other?.id].filter(Boolean),
    festivalIds: [],
  });
});

describe("game connections (Local DB)", () => {
  it("goes from a yes to saved scores and back out", async () => {
    const secret = newSecret();
    const code = await sayYes(player, secret);
    expect(code).toMatch(CODE);

    const { game_key: key, ...account } = await connect(secret, code);
    expect(account).toMatchObject({ status: "ok", user_id: player.id, scores: [] });

    expect(await submit(key, 900)).toBe(true);
    expect(await submit(key, 700)).toBe(true);
    const [row] = await readScores(key);
    expect(row.user_id).toBe(player.id);
    expect(row.scores).toEqual([{ board: "schicht", garden: "isar", points: 900 }]);

    await game.rpc("disconnect_game", { p_key: key });
    expect(await readScores(key)).toEqual([]);
    expect(await submit(key, 5000)).toBe(false);
  });

  it("takes a code once", async () => {
    const secret = newSecret();
    const code = await sayYes(player, secret);
    expect((await connect(secret, code)).status).toBe("ok");
    expect((await connect(secret, code)).status).toBe("gone");
  });

  it("is over after five wrong codes, also when asked for a new one", async () => {
    const secret = newSecret();
    await sayYes(player, secret);
    for (let index = 0; index < MAX_WRONG_TRIES; index++) {
      expect((await connect(secret, WRONG_CODE)).status).toBe("wrong");
    }
    expect((await connect(secret, WRONG_CODE)).status).toBe("gone");
    expect(await sayYes(player, secret)).toBeNull();
  });

  it("refuses an old code and one for another secret", async () => {
    const secret = newSecret();
    const code = await sayYes(player, secret);
    expect((await connect(newSecret(), code)).status).toBe("gone");

    const { error } = await admin
      .from("game_connect_codes")
      .update({ expires_at: new Date(Date.now() - 1000).toISOString() })
      .eq("challenge", challengeOf(secret));
    expect(error).toBeNull();
    expect((await connect(secret, code)).status).toBe("gone");
  });

  it("goes by the newest code of the first person who said yes", async () => {
    const secret = newSecret();
    const first = await sayYes(player, secret);
    const second = await sayYes(player, secret);
    expect(await sayYes(other, secret)).toBeNull();

    if (first !== second) {
      expect((await connect(secret, first)).status).toBe("wrong");
    }
    const connected = await connect(secret, second);
    expect(connected).toMatchObject({ status: "ok", user_id: player.id });
  });

  it("connects someone without a username", async () => {
    await admin.from("profiles").update({ username: null }).eq("id", other.id);
    const secret = newSecret();
    expect(await connect(secret, await sayYes(other, secret))).toMatchObject({
      status: "ok",
      username: null,
    });
  });

  it("shows people only their own connections, and nobody a hash or a code", async () => {
    await connectedKey(player);
    const asOther = createTestSupabaseWithAuth(other.token);
    const asPlayer = createTestSupabaseWithAuth(player.token);
    const isPlayers = (client: typeof asOther) =>
      client.from("game_connections").select("id, device").eq("user_id", player.id);

    expect((await isPlayers(asPlayer)).data?.length).toBeGreaterThan(0);
    expect((await isPlayers(asOther)).data).toEqual([]);

    await asOther.from("game_connections").delete().eq("user_id", player.id);
    expect((await isPlayers(asPlayer)).data?.length).toBeGreaterThan(0);

    const denied = await Promise.all([
      asPlayer.from("game_connections").select("key_hash"),
      asPlayer.from("game_connect_codes").select("code"),
      game.from("game_connections").select("id"),
      game.from("game_connect_codes").select("code"),
      game.rpc("create_game_connect_code", { p_challenge: "a".repeat(64), p_device: "mac" }),
    ]);
    expect(denied.map(({ error }) => error?.code)).toEqual(denied.map(() => PERMISSION_DENIED));
  });

  it("ends when the player removes it or the account goes", async () => {
    const removed = await connectedKey(player);
    const connections = new SupabaseGameConnectionRepository(
      createTestSupabaseWithAuth(player.token),
    );
    const [lastUsed, ...others] = await connections.list();
    await connections.remove(lastUsed.id);
    expect(await connections.list()).toEqual(others);
    expect(await readScores(removed)).toEqual([]);

    const leaver = await createTestUser("connect-leaver");
    const key = await connectedKey(leaver);
    await deleteTestUsersAndFestivals(admin, { userIds: [leaver.id], festivalIds: [] });
    expect(await readScores(key)).toEqual([]);
    expect(await submit(key, 100)).toBe(false);
  });
});
