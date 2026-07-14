import { describe, expect, it } from "vitest";
import { appReducer } from "@/lib/store";
import { demoState } from "@/lib/seed";
import { childSchema, onboardingAccountSchema, routineSchema } from "@/lib/validation";

describe("critical onboarding flow", () => {
  it("validates account, child, and first routine before adding the child", () => {
    expect(onboardingAccountSchema.safeParse({ name: "Morgan", email: "morgan@example.test", password: "supportive123" }).success).toBe(true);
    expect(childSchema.safeParse({ preferredName: "Rae", birthdate: "2022-04-18", pronouns: "they/them", strengths: "Music, water" }).success).toBe(true);
    expect(routineSchema.safeParse({ title: "Morning routine", timeLabel: "7:30 AM", steps: "Get dressed\nEat breakfast" }).success).toBe(true);
    const child = { ...demoState.children[0], id: "child-rae", preferredName: "Rae" };
    const next = appReducer(demoState, { type: "addChild", child });
    expect(next.selectedChildId).toBe("child-rae");
    expect(next.children.at(-1)?.preferredName).toBe("Rae");
  });
});
