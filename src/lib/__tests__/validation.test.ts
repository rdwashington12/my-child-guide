import { describe, expect, it } from "vitest";
import { childGuideSchema, childSchema, eventLogSchema, onboardingAccountSchema, quickLogSchema } from "@/lib/validation";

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

  it("accepts a practical child-guide update without requiring a diagnosis", () => {
    expect(childGuideSchema.safeParse({ strengths: "Animals", interests: "Trains", communication: "Points to choose", sensoryPreferences: "Headphones", stressSignals: "Covers ears", helpfulStrategies: "Use a countdown", thingsToAvoid: "Rapid questions", dailyLivingNeeds: "Extra time", foodAndAllergies: "No known allergies", safetyInformation: "Stay close near exits", emergencyContacts: "Jamie · 555-0100" }).success).toBe(true);
  });
});
