import { format } from "date-fns";
import type { AppState } from "@/lib/types";
import { generateInsights } from "@/lib/insights";

export interface ReportOptions {
  includeWins: boolean;
  includePatterns: boolean;
  includeGoals: boolean;
  includeLogs: boolean;
  includePrivateNotes: boolean;
}

export function buildWeeklyReport(state: AppState, childId: string, options: ReportOptions) {
  const child = state.children.find((item) => item.id === childId);
  if (!child) throw new Error("Child not found");

  const sections: { title: string; items: string[] }[] = [];
  const logs = state.logs.filter((log) => log.childId === childId);

  if (options.includeWins) {
    sections.push({
      title: "Progress and wins",
      items: logs.filter((log) => log.category === "New skill or win").map((log) => log.note ?? log.value),
    });
  }
  if (options.includePatterns) {
    sections.push({
      title: "Possible patterns",
      items: generateInsights(state, childId).filter((insight) => !insight.dismissed).map((insight) => insight.summary),
    });
  }
  if (options.includeGoals) {
    sections.push({
      title: "Goal progress",
      items: state.goals.filter((goal) => goal.childId === childId).map((goal) => `${goal.title}: ${goal.updates[0]?.level ?? "Ready to begin"}`),
    });
  }
  if (options.includeLogs) {
    sections.push({
      title: "Recent observations",
      items: logs.slice(0, 6).map((log) => `${log.category} — ${log.value}${log.note ? ` · ${log.note}` : ""}`),
    });
  }
  if (options.includePrivateNotes) {
    sections.push({
      title: "Parent-only notes",
      items: state.events.filter((event) => event.childId === childId && event.privateNote).map((event) => event.privateNote as string),
    });
  }

  return {
    title: `${child.preferredName}'s weekly support summary`,
    subtitle: `Prepared ${format(new Date(), "MMMM d, yyyy")} · Parent-selected information`,
    disclaimer: "Possible patterns are observations, not diagnoses or proof of cause.",
    sections: sections.filter((section) => section.items.length > 0),
  };
}
