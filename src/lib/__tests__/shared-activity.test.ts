import { describe, expect, it } from "vitest";
import { demoState } from "@/lib/seed";
import { getSharedActivity } from "@/lib/shared-activity";

describe("shared activity", () => {
  it("includes only shared logs and care-team handoffs, newest first", () => {
    const state = structuredClone(demoState);
    state.logs = [
      { ...state.logs[0], id: "private", shared: false, occurredAt: "2026-07-27T14:00:00.000Z" },
      { ...state.logs[1], id: "shared", shared: true, occurredAt: "2026-07-27T12:00:00.000Z" },
    ];
    state.handoffs = [{ id: "handoff-new", childId: state.selectedChildId, from: "Alex", to: "Care team", summary: {}, positiveMoment: "Read a book", createdAt: "2026-07-27T13:00:00.000Z", read: false }];

    const activity = getSharedActivity(state, state.selectedChildId);
    expect(activity.map((item) => item.id)).toEqual(["handoff-handoff-new", "log-shared"]);
    expect(activity.some((item) => item.id === "log-private")).toBe(false);
  });
});
