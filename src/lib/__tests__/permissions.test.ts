import { describe, expect, it } from "vitest";
import { assertFamilyScope, can, canSeePrivateNotes, defaultPermissions } from "@/lib/permissions";
import { demoState } from "@/lib/seed";

describe("role and permission logic", () => {
  it("does not treat view access as edit access", () => {
    const teacher = demoState.team.find((member) => member.role === "Teacher")!;
    expect(can(teacher, "profile", "view")).toBe(true);
    expect(can(teacher, "profile", "edit")).toBe(false);
  });

  it("restricts healthcare viewers to read-only defaults", () => {
    expect(Object.values(defaultPermissions("Healthcare Viewer")).every((level) => level !== "edit")).toBe(true);
  });

  it("limits parent-only notes to owners and co-parents", () => {
    const owner = demoState.team[0];
    const teacher = demoState.team.find((member) => member.role === "Teacher")!;
    expect(canSeePrivateNotes(owner)).toBe(true);
    expect(canSeePrivateNotes(teacher)).toBe(false);
  });

  it("rejects access to a family outside the authorized membership set", () => {
    expect(assertFamilyScope(["family-harbor"], "family-harbor")).toBe(true);
    expect(() => assertFamilyScope(["family-harbor"], "family-other")).toThrow("Family access denied");
  });
});
