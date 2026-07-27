import { describe, expect, it } from "vitest";
import { demoState } from "@/lib/seed";
import { appReducer } from "@/lib/store";

describe("child guide editing", () => {
  it("updates only the selected child's guide profile", () => {
    const original = structuredClone(demoState);
    const child = original.children[0];
    const profile = { ...child.profile, communication: ["Uses a picture choice when tired"], shareSections: ["communication", "foodSafety"] };
    const next = appReducer(original, { type: "updateChildGuide", childId: child.id, profile });

    expect(next.children[0].profile.communication).toEqual(["Uses a picture choice when tired"]);
    expect(next.children[0].profile.shareSections).toEqual(["communication", "foodSafety"]);
  });
});
