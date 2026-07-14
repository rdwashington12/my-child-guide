import type { AppState, Insight } from "@/lib/types";

const childLogs = (state: AppState, childId: string) => state.logs.filter((log) => log.childId === childId);

export function generateInsights(state: AppState, childId: string): Insight[] {
  const logs = childLogs(state, childId);
  const insights: Insight[] = [];

  const easierCountdowns = logs.filter(
    (log) => log.category === "Transition" && /easier/i.test(log.value) && /countdown/i.test(log.note ?? ""),
  );
  if (easierCountdowns.length >= 2) {
    insights.push({
      id: "transition-countdown",
      childId,
      title: "Countdowns may be supporting transitions",
      summary: `In ${easierCountdowns.length} recent transition notes, things appeared easier when a countdown was used.`,
      evidence: easierCountdowns.map((log) => `${log.value}: ${log.note}`),
      dateRange: "Past 14 days",
      confidence: "emerging",
      dismissed: state.dismissedInsights.includes("transition-countdown"),
    });
  }

  const headphoneLogs = logs.filter(
    (log) => log.category === "Sensory load" && /headphones helped/i.test(log.note ?? ""),
  );
  if (headphoneLogs.length >= 2) {
    insights.push({
      id: "headphones-crowds",
      childId,
      title: "Headphones may help in busy environments",
      summary: `Headphones were marked helpful in ${headphoneLogs.length} high-sensory settings.`,
      evidence: headphoneLogs.map((log) => log.note ?? log.value),
      dateRange: "Past 14 days",
      confidence: "emerging",
      dismissed: state.dismissedInsights.includes("headphones-crowds"),
    });
  }

  const shortSleep = logs.filter((log) => log.category === "Sleep" && /^(?:[0-7]) hr/.test(log.value));
  const harderTransitions = logs.filter((log) => log.category === "Transition" && /harder/i.test(log.value));
  if (shortSleep.length >= 1 && harderTransitions.length >= 1) {
    insights.push({
      id: "sleep-morning",
      childId,
      title: "Shorter sleep and harder mornings appeared together",
      summary: "A shorter night and a harder transition were recorded on the same recent morning. This is an early observation, not a conclusion.",
      evidence: [shortSleep[0].note ?? shortSleep[0].value, harderTransitions[0].note ?? harderTransitions[0].value],
      dateRange: "Past 14 days",
      confidence: "emerging",
      dismissed: state.dismissedInsights.includes("sleep-morning"),
    });
  }

  return insights;
}
