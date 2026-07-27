import type { AppState } from "@/lib/types";

export interface SharedActivityItem {
  id: string;
  initials: string;
  summary: string;
  occurredAt: string;
}

export function getSharedActivity(state: AppState, childId: string): SharedActivityItem[] {
  const sharedLogs = state.logs
    .filter((log) => log.childId === childId && log.shared)
    .map((log) => ({
      id: `log-${log.id}`,
      initials: log.caregiver.trim().slice(0, 1).toUpperCase() || "•",
      summary: `${log.caregiver || "A caregiver"} shared a ${log.category.toLocaleLowerCase()} update`,
      occurredAt: log.occurredAt,
    }));
  const handoffs = state.handoffs
    .filter((handoff) => handoff.childId === childId)
    .map((handoff) => ({
      id: `handoff-${handoff.id}`,
      initials: handoff.from.trim().slice(0, 1).toUpperCase() || "•",
      summary: `${handoff.from || "A caregiver"} created a handoff for the care team`,
      occurredAt: handoff.createdAt,
    }));

  return [...sharedLogs, ...handoffs]
    .sort((first, second) => new Date(second.occurredAt).getTime() - new Date(first.occurredAt).getTime())
    .slice(0, 3);
}
