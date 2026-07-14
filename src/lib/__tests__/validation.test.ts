import { describe, expect, it } from "vitest";
import { childSchema, eventLogSchema, onboardingAccountSchema, quickLogSchema } from "@/lib/validation";

describe("data validation", () => {
  it("rejects weak onboarding credentials", () => {
    expect(onboardingAccountSchema.safeParse({ name: "J", email: "wrong", password: "short" }).success).toBe(false);
  });

  it("does not require a diagnosis when adding a child", () => {
    expect(childSchema.safeParse({ preferredName: "Rae", birthdate: "2022-01-01", strengths: "Music" }).success).toBe(true);
  });

  it("allows a minimal quick log", () => {
    expect(quickLogSchema.safeParse({ category: "Mood", value: "Content", occurredAt: new Date().toISOString(), shared: true }).success).toBe(true);
  });

  it("requires neutral event context and what appeared to help", () => {
    const result = eventLogSchema.safeParse({ before: "Transition", need: "Warning", happened: "", strategies: "Countdown", helped: "" });
    expect(result.success).toBe(false);
  });
});
