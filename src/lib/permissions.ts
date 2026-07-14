import type { PermissionKey, PermissionLevel, TeamMember } from "@/lib/types";

const rank: Record<PermissionLevel, number> = { none: 0, view: 1, edit: 2 };

export function can(member: TeamMember, area: PermissionKey, requested: Exclude<PermissionLevel, "none">) {
  return rank[member.permissions[area]] >= rank[requested];
}

export function canSeePrivateNotes(member: TeamMember) {
  return member.role === "Family Owner" || member.role === "Co-Parent";
}

export function assertFamilyScope(authorizedFamilyIds: string[], requestedFamilyId: string) {
  if (!authorizedFamilyIds.includes(requestedFamilyId)) {
    throw new Error("Family access denied");
  }
  return true;
}

export function defaultPermissions(role: TeamMember["role"]): TeamMember["permissions"] {
  const presets: Record<TeamMember["role"], TeamMember["permissions"]> = {
    "Family Owner": { profile: "edit", logs: "edit", plans: "edit", goals: "edit", appointments: "edit", documents: "edit" },
    "Co-Parent": { profile: "edit", logs: "edit", plans: "edit", goals: "edit", appointments: "edit", documents: "view" },
    Caregiver: { profile: "view", logs: "edit", plans: "view", goals: "view", appointments: "view", documents: "none" },
    Teacher: { profile: "view", logs: "edit", plans: "view", goals: "edit", appointments: "none", documents: "none" },
    Therapist: { profile: "view", logs: "edit", plans: "view", goals: "edit", appointments: "view", documents: "view" },
    "Healthcare Viewer": { profile: "view", logs: "view", plans: "view", goals: "view", appointments: "view", documents: "view" },
  };
  return { ...presets[role] };
}
