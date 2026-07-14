export type MainView = "today" | "log" | "insights" | "plan" | "team" | "records" | "settings";

export type FamilyRole =
  | "Family Owner"
  | "Co-Parent"
  | "Caregiver"
  | "Teacher"
  | "Therapist"
  | "Healthcare Viewer";

export type PermissionKey = "profile" | "logs" | "plans" | "goals" | "appointments" | "documents";
export type PermissionLevel = "none" | "view" | "edit";

export type LogCategory =
  | "Sleep"
  | "Food & hydration"
  | "Bathroom"
  | "Medication"
  | "Mood"
  | "Energy"
  | "Sensory load"
  | "Communication"
  | "Transition"
  | "School"
  | "Therapy"
  | "New skill or win"
  | "Challenging moment"
  | "General note";

export interface ChildProfile {
  strengths: string[];
  interests: string[];
  communication: string[];
  sensoryPreferences: string[];
  stressSignals: string[];
  helpfulStrategies: string[];
  thingsToAvoid: string[];
  dailyLivingNeeds: string[];
  foodAndAllergies: string;
  safetyInformation: string;
  emergencyContacts: string[];
  shareSections: string[];
}

export interface Child {
  id: string;
  preferredName: string;
  birthdate: string;
  age: number;
  pronouns: string;
  avatarColor: string;
  priorities: string[];
  profile: ChildProfile;
}

export interface QuickLog {
  id: string;
  childId: string;
  category: LogCategory;
  value: string;
  note?: string;
  occurredAt: string;
  caregiver: string;
  shared: boolean;
}

export interface EventLog {
  id: string;
  childId: string;
  before: string;
  need: string;
  happened: string;
  strategies: string[];
  helped: string;
  recoveryMinutes?: number;
  privateNote?: string;
  occurredAt: string;
  caregiver: string;
}

export interface RoutineStep {
  id: string;
  title: string;
  icon: string;
  instruction?: string;
  timerMinutes?: number;
  alternate?: string;
  completed: boolean;
}

export interface Routine {
  id: string;
  childId: string;
  title: string;
  timeLabel: string;
  preferredNext?: string;
  assignedTo?: string;
  childFacing: boolean;
  steps: RoutineStep[];
}

export type GoalSupportLevel = "Attempted" | "Full support" | "Some support" | "Independent";

export interface GoalUpdate {
  id: string;
  level: GoalSupportLevel;
  strategy?: string;
  note?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  childId: string;
  title: string;
  nextStep: string;
  whyItMatters: string;
  status: "active" | "paused" | "celebrated";
  updates: GoalUpdate[];
}

export interface SupportPlan {
  childId: string;
  earlySigns: string[];
  communicationPreferences: string[];
  helpfulPhrases: string[];
  avoid: string[];
  sensoryTools: string[];
  safeSpace: string;
  regulationActivities: string[];
  emergencyContacts: string[];
  safetyInstructions: string[];
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: FamilyRole;
  status: "active" | "invited";
  lastSeen?: string;
  permissions: Record<PermissionKey, PermissionLevel>;
}

export interface Handoff {
  id: string;
  childId: string;
  from: string;
  to: string;
  summary: Record<string, string>;
  positiveMoment: string;
  reminder?: string;
  createdAt: string;
  read: boolean;
}

export interface Appointment {
  id: string;
  childId: string;
  title: string;
  provider: string;
  startsAt: string;
  location: string;
  questions: string[];
}

export interface DocumentRecord {
  id: string;
  childId: string;
  name: string;
  category: string;
  size: string;
  uploadedAt: string;
  shared: boolean;
  storagePath?: string;
}

export interface Insight {
  id: string;
  childId: string;
  title: string;
  summary: string;
  evidence: string[];
  dateRange: string;
  confidence: "emerging" | "repeated";
  dismissed: boolean;
}

export interface GeneratedReport {
  id: string;
  childId: string;
  type: string;
  title: string;
  createdAt: string;
  sections: string[];
}

export interface AppState {
  familyId: string;
  familyName: string;
  currentUser: string;
  children: Child[];
  selectedChildId: string;
  logs: QuickLog[];
  events: EventLog[];
  routines: Routine[];
  goals: Goal[];
  supportPlans: SupportPlan[];
  team: TeamMember[];
  handoffs: Handoff[];
  appointments: Appointment[];
  documents: DocumentRecord[];
  reports: GeneratedReport[];
  dismissedInsights: string[];
}
