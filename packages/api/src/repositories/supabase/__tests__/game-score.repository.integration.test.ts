// Integration test: requires a running local Supabase.
// Run with: pnpm --filter=@prostcounter/api test:integration game-score
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  createLiveFestival,
  createSharedGroup,
  createTestUser,
  type TestFestival,
  type TestUser,
} from "../../../__tests__/helpers/day-plan-fixtures";
import { deleteTestUsersAndFestivals } from "../../../__tests__/helpers/test-cleanup";
import {
  createTestSupabaseAdmin,
  createTestSupabaseAnon,
  createTestSupabaseWithAuth,
} from "../../../__tests__/helpers/test-supabase";
import { SupabaseGameScoreRepository } from "../game-score.repository";

const PERMISSION_DENIED = "42501";

/** What the first test leaves behind */
const PLAYER_ROWS = [
  { board: "schicht", garden: "wiesn", points: 900 },
  { board: "schicht", garden: "isar", points: 1200 },
];

const admin = createTestSupabaseAdmin();
let player: TestUser;
let mate: TestUser;
let stranger: TestUser;
let festival: TestFestival;
let groupId: string;

function repoAs(user: TestUser) {
  return new SupabaseGameScoreRepository(createTestSupabaseWithAuth(user.token));
}

async function readPlayerRowsAs(user: TestUser) {
  const { data, error } = await createTestSupabaseWithAuth(user.token)
    .from("game_scores")
    .select("board, garden, points")
    .eq("user_id", player.id)
    .order("points");
  expect(error).toBeNull();
  return data;
}

beforeAll(async () => {
  player = await createTestUser("game-player");
  mate = await createTestUser("game-mate");
  stranger = await createTestUser("game-stranger");
  festival = await createLiveFestival(admin);
  groupId = await createSharedGroup(admin, festival.id, [player.id, mate.id]);
  // The mate can read the stranger's scores, but they don't belong on this group's board
  await createSharedGroup(admin, festival.id, [mate.id, stranger.id]);
});

afterAll(async () => {
  await deleteTestUsersAndFestivals(admin, {
    userIds: [player?.id, mate?.id, stranger?.id].filter(Boolean),
    festivalIds: festival ? [festival.id] : [],
  });
});

// The tests build on each other: later ones read the score the first one saves.
describe("game scores (Local DB)", () => {
  it("keeps the highest score of each garden and answers with the best one", async () => {
    const repo = repoAs(player);
    await repo.submit({ board: "schicht", garden: "wiesn", points: 900 });
    await repo.submit({ board: "schicht", garden: "isar", points: 1200 });
    await repo.submit({ board: "schicht", garden: "wiesn", points: 800 });

    expect(await readPlayerRowsAs(player)).toEqual(PLAYER_ROWS);
    expect(await repo.getBests(player.id)).toEqual({ schicht: { garden: "isar", points: 1200 } });
  });

  it("shows a score to group mates, not to strangers or anon", async () => {
    expect(await readPlayerRowsAs(mate)).toEqual(PLAYER_ROWS);
    expect(await readPlayerRowsAs(stranger)).toEqual([]);

    const { error } = await createTestSupabaseAnon().from("game_scores").select("user_id");
    expect(error?.code).toBe(PERMISSION_DENIED);
  });

  it("lets nobody write a row for someone else", async () => {
    const mateClient = createTestSupabaseWithAuth(mate.token);
    const { error } = await mateClient
      .from("game_scores")
      .insert({ user_id: player.id, board: "endlos", garden: "isar", points: 5 });
    expect(error?.code).toBe(PERMISSION_DENIED);

    await mateClient.from("game_scores").update({ points: 1 }).eq("user_id", player.id);
    expect(await readPlayerRowsAs(player)).toEqual(PLAYER_ROWS);
  });

  it("lists only the group's players, best first", async () => {
    await repoAs(stranger).submit({ board: "schicht", garden: "wiesn", points: 2000 });
    await repoAs(mate).submit({ board: "schicht", garden: "wiesn", points: 1500 });

    const boards = await repoAs(mate).getForGroup(groupId);

    expect(boards.schicht).toMatchObject([
      { userId: mate.id, garden: "wiesn", points: 1500, position: 1 },
      { userId: player.id, garden: "isar", points: 1200, position: 2 },
    ]);
    expect(boards.endlos).toEqual([]);
    expect(boards.woche).toEqual([]);
  });

  it("stops at twenty gardens, but still takes better scores in those", async () => {
    const points = 10;
    const gardens = Array.from({ length: 20 }, (_, index) => `x${String.fromCharCode(97 + index)}`);
    const rows = gardens.map((garden) => ({
      user_id: stranger.id,
      board: "endlos",
      garden,
      points,
    }));
    const strangerClient = createTestSupabaseWithAuth(stranger.token);
    expect((await strangerClient.from("game_scores").insert(rows)).error).toBeNull();

    await expect(
      repoAs(stranger).submit({ board: "endlos", garden: "onemore", points }),
    ).rejects.toThrow("Too many gardens");
    await repoAs(stranger).submit({ board: "endlos", garden: gardens[0], points: 20 });
    expect((await repoAs(stranger).getBests(stranger.id)).endlos).toEqual({
      garden: gardens[0],
      points: 20,
    });
  });

  it("stops at twenty gardens when several new ones arrive at once", async () => {
    const letters = [..."abcdefghijklmnopqrs"]; // 19
    const { error } = await admin.from("game_scores").insert(
      letters.map((letter) => ({
        user_id: stranger.id,
        board: "woche",
        garden: `x${letter}`,
        points: 10,
      })),
    );
    expect(error).toBeNull();

    const saves = await Promise.allSettled(
      ["one", "two", "three", "four", "five", "six"].map((garden) =>
        repoAs(stranger).submit({ board: "woche", garden, points: 10 }),
      ),
    );
    expect(saves.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
  });

  it("ranks equal scores by who got there first", async () => {
    const tie = { board: "endlos", garden: "isar", points: 500 };
    // The later one goes in first, so row order alone gives the wrong answer
    const { error } = await admin.from("game_scores").insert([
      { ...tie, user_id: mate.id, achieved_at: "2026-10-02T12:00:00Z" },
      { ...tie, user_id: player.id, achieved_at: "2026-10-01T12:00:00Z" },
    ]);
    expect(error).toBeNull();
    const tied = await repoAs(mate).getForGroup(groupId);
    expect(tied.endlos.map((entry) => entry.userId)).toEqual([player.id, mate.id]);

    await repoAs(mate).submit({ board: "endlos", garden: "isar", points: 600 });
    await repoAs(player).submit({ board: "endlos", garden: "isar", points: 600 });
    const tiedAgain = await repoAs(mate).getForGroup(groupId);
    expect(tiedAgain.endlos.map((entry) => entry.userId)).toEqual([mate.id, player.id]);
  });

  it("takes a score off the board when the player leaves the group", async () => {
    const { error } = await createTestSupabaseWithAuth(player.token)
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", player.id);
    expect(error).toBeNull();

    expect(await readPlayerRowsAs(mate)).toEqual([]);
    const boards = await repoAs(mate).getForGroup(groupId);
    expect(boards.schicht.map((entry) => entry.userId)).toEqual([mate.id]);
  });
});
