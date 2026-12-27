import { describe, expect, it, vi } from "vitest";

import { createGroupWithFreeName, getCrewOwnerName } from "../create-group";

const NAME = "Ana's crew";
const taken = Object.assign(new Error("taken"), { code: "GROUP_NAME_TAKEN" });

describe("getCrewOwnerName", () => {
  it.each([
    [{ full_name: "Ana María López", username: "anita" }, "Ana"],
    [{ full_name: "  ", username: "anita" }, "anita"],
    [{ full_name: null, username: null }, null],
    [null, null],
  ])("%o gives %s", (profile, expected) => {
    expect(getCrewOwnerName(profile)).toBe(expected);
  });
});

describe("createGroupWithFreeName", () => {
  function setup(takenNames: string[], groups: object[] = []) {
    const create = vi.fn(async (name: string) => {
      if (takenNames.includes(name)) {
        throw taken;
      }
      return `id of ${name}`;
    });
    const listGroups = vi.fn(async () => groups as never);
    return { name: NAME, userId: "me", canAddNumber: true, create, listGroups };
  }

  it("uses the name as it is when it's free", async () => {
    const input = setup([]);

    await expect(createGroupWithFreeName(input)).resolves.toBe(`id of ${NAME}`);
    expect(input.create).toHaveBeenCalledTimes(1);
  });

  it("adds the next free number to an untouched default", async () => {
    const input = setup([NAME, `${NAME} 2`]);

    await expect(createGroupWithFreeName(input)).resolves.toBe(`id of ${NAME} 3`);
  });

  it("opens the user's own empty group instead of a second one", async () => {
    const input = {
      ...setup([NAME], [{ id: "mine", name: NAME, createdBy: "me", memberCount: 1 }]),
      canAddNumber: false,
    };

    await expect(createGroupWithFreeName(input)).resolves.toBe("mine");
    expect(input.create).toHaveBeenCalledTimes(1);
  });

  it("only reopens the group that has the name it tried", async () => {
    const input = setup(
      [NAME, `${NAME} 2`],
      [
        { id: "unrelated", name: "Stammtisch", createdBy: "me", memberCount: 1 },
        { id: "mine", name: `${NAME} 2`, createdBy: "me", memberCount: 1 },
      ],
    );

    await expect(createGroupWithFreeName(input)).resolves.toBe("mine");
  });

  it("does not reuse someone else's group or one with members", async () => {
    const input = setup(
      [NAME],
      [
        { id: "theirs", name: NAME, createdBy: "other", memberCount: 1 },
        { id: "full", name: NAME, createdBy: "me", memberCount: 2 },
      ],
    );

    await expect(createGroupWithFreeName(input)).resolves.toBe(`id of ${NAME} 2`);
  });

  it("rejects a taken name the user typed", async () => {
    const input = { ...setup([NAME]), canAddNumber: false };

    await expect(createGroupWithFreeName(input)).rejects.toBe(taken);
    expect(input.create).toHaveBeenCalledTimes(1);
  });

  it("stops at 10", async () => {
    const input = setup([]);
    input.create.mockRejectedValue(taken);

    await expect(createGroupWithFreeName(input)).rejects.toBe(taken);
    expect(input.create).toHaveBeenLastCalledWith(`${NAME} 10`);
  });

  it("passes other errors on without retrying", async () => {
    const input = setup([]);
    const offline = new Error("Network request failed");
    input.create.mockRejectedValue(offline);

    await expect(createGroupWithFreeName(input)).rejects.toBe(offline);
    expect(input.create).toHaveBeenCalledTimes(1);
    expect(input.listGroups).not.toHaveBeenCalled();
  });
});
