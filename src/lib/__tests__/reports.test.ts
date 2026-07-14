import { describe, expect, it } from "vitest";
import { buildWeeklyReport } from "@/lib/reports";
import { demoState } from "@/lib/seed";

const baseOptions = { includeWins: true, includePatterns: true, includeGoals: true, includeLogs: true, includePrivateNotes: false };

describe("report filtering", () => {
  it("includes only parent-selected sections", () => {
    const report = buildWeeklyReport(demoState, "child-milo", { ...baseOptions, includePatterns: false, includeLogs: false });
    expect(report.sections.map((section) => section.title)).not.toContain("Possible patterns");
    expect(report.sections.map((section) => section.title)).not.toContain("Recent observations");
  });

  it("excludes private notes unless explicitly selected", () => {
    const state = { ...demoState, events: [{ ...demoState.events[0], privateNote: "Parent-only context" }] };
    expect(JSON.stringify(buildWeeklyReport(state, "child-milo", baseOptions))).not.toContain("Parent-only context");
    expect(JSON.stringify(buildWeeklyReport(state, "child-milo", { ...baseOptions, includePrivateNotes: true }))).toContain("Parent-only context");
  });
});
