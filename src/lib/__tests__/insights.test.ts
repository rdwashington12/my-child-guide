import { describe, expect, it } from "vitest";
import { generateInsights } from "@/lib/insights";
import { demoState } from "@/lib/seed";

describe("insight generation", () => {
  it("requires repeated supporting observations", () => {
    const sparse = { ...demoState, logs: demoState.logs.filter((log) => log.id !== "log-5") };
    expect(generateInsights(sparse, "child-milo").some((insight) => insight.id === "transition-countdown")).toBe(false);
  });

  it("labels generated relationships as possible patterns with evidence", () => {
    const insight = generateInsights(demoState, "child-milo").find((item) => item.id === "transition-countdown");
    expect(insight?.title.toLowerCase()).toContain("may");
    expect(insight?.evidence).toHaveLength(2);
    expect(insight?.confidence).toBe("emerging");
  });

  it("keeps dismissed patterns available to audit but marks them hidden", () => {
    const state = { ...demoState, dismissedInsights: ["transition-countdown"] };
    expect(generateInsights(state, "child-milo").find((item) => item.id === "transition-countdown")?.dismissed).toBe(true);
  });
});
