import { describe, expect, it } from "vitest";
import { demoState } from "@/lib/seed";
import { appReducer } from "@/lib/store";

describe("routine editing and child view state", () => {
  it("saves caregiver edits and shares child step completion with the plan", () => {
    const original = structuredClone(demoState);
    const routine = original.routines[0];
    const updatedRoutine = {
      ...routine,
      title: "School morning",
      timeLabel: "Before school",
      preferredNext: "Pick a song",
      childFacing: false,
      steps: routine.steps.map((step, index) => index === 0 ? { ...step, title: "Choose clothes", completed: false } : step),
    };

    const saved = appReducer(original, { type: "updateRoutine", routineId: routine.id, routine: updatedRoutine });
    const savedRoutine = saved.routines.find((item) => item.id === routine.id)!;
    expect(savedRoutine).toMatchObject({ title: "School morning", timeLabel: "Before school", preferredNext: "Pick a song", childFacing: false });
    expect(savedRoutine.steps[0]).toMatchObject({ title: "Choose clothes", completed: false });

    const completedFromChildView = appReducer(saved, { type: "toggleRoutineStep", routineId: routine.id, stepId: savedRoutine.steps[0].id });
    expect(completedFromChildView.routines.find((item) => item.id === routine.id)?.steps[0].completed).toBe(true);
  });
});
