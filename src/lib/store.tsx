"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { demoState } from "@/lib/seed";
import { defaultPermissions } from "@/lib/permissions";
import type {
  AppState,
  Child,
  ChildProfile,
  DocumentRecord,
  EventLog,
  FamilyRole,
  Goal,
  GoalSupportLevel,
  Handoff,
  LogCategory,
  PermissionKey,
  PermissionLevel,
  QuickLog,
  Routine,
  TeamMember,
} from "@/lib/types";

const STORAGE_KEY = "my-child-guide-demo-v1";

type Action =
  | { type: "hydrate"; state: AppState }
  | { type: "reset" }
  | { type: "setAccount"; name: string }
  | { type: "selectChild"; childId: string }
  | { type: "addChild"; child: Child }
  | { type: "updateChildGuide"; childId: string; profile: ChildProfile }
  | { type: "addLog"; log: QuickLog }
  | { type: "addEvent"; event: EventLog }
  | { type: "toggleRoutineStep"; routineId: string; stepId: string }
  | { type: "addRoutine"; routine: Routine }
  | { type: "updateRoutine"; routineId: string; routine: Routine }
  | { type: "addGoal"; goal: Goal }
  | { type: "updateGoal"; goalId: string; level: GoalSupportLevel; note?: string; strategy?: string }
  | { type: "inviteMember"; member: TeamMember }
  | { type: "permission"; memberId: string; key: PermissionKey; level: PermissionLevel }
  | { type: "addHandoff"; handoff: Handoff }
  | { type: "addDocument"; document: DocumentRecord }
  | { type: "addReport"; report: AppState["reports"][number] }
  | { type: "dismissInsight"; insightId: string };

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "reset":
      return demoState;
    case "setAccount":
      return { ...state, currentUser: action.name, familyName: `${action.name}'s family` };
    case "selectChild":
      return { ...state, selectedChildId: action.childId };
    case "addChild":
      return { ...state, children: [...state.children, action.child], selectedChildId: action.child.id };
    case "updateChildGuide":
      return { ...state, children: state.children.map((child) => child.id === action.childId ? { ...child, profile: action.profile } : child) };
    case "addLog":
      return { ...state, logs: [action.log, ...state.logs] };
    case "addEvent":
      return { ...state, events: [action.event, ...state.events] };
    case "toggleRoutineStep":
      return {
        ...state,
        routines: state.routines.map((routine) =>
          routine.id === action.routineId
            ? { ...routine, steps: routine.steps.map((step) => (step.id === action.stepId ? { ...step, completed: !step.completed } : step)) }
            : routine,
        ),
      };
    case "addRoutine":
      return { ...state, routines: [action.routine, ...state.routines] };
    case "updateRoutine":
      return { ...state, routines: state.routines.map((routine) => routine.id === action.routineId ? action.routine : routine) };
    case "addGoal":
      return { ...state, goals: [action.goal, ...state.goals] };
    case "updateGoal":
      return {
        ...state,
        goals: state.goals.map((goal) =>
          goal.id === action.goalId
            ? {
                ...goal,
                updates: [
                  { id: crypto.randomUUID(), level: action.level, note: action.note, strategy: action.strategy, createdAt: new Date().toISOString() },
                  ...goal.updates,
                ],
              }
            : goal,
        ),
      };
    case "inviteMember":
      return { ...state, team: [...state.team, action.member] };
    case "permission":
      return {
        ...state,
        team: state.team.map((member) =>
          member.id === action.memberId ? { ...member, permissions: { ...member.permissions, [action.key]: action.level } } : member,
        ),
      };
    case "addHandoff":
      return { ...state, handoffs: [action.handoff, ...state.handoffs] };
    case "addDocument":
      return { ...state, documents: [action.document, ...state.documents] };
    case "addReport":
      return { ...state, reports: [action.report, ...state.reports] };
    case "dismissInsight":
      return state.dismissedInsights.includes(action.insightId)
        ? state
        : { ...state, dismissedInsights: [...state.dismissedInsights, action.insightId] };
    default:
      return state;
  }
}

interface StoreValue {
  state: AppState;
  ready: boolean;
  child: Child;
  actions: {
    resetDemo: () => void;
    setAccount: (name: string) => void;
    selectChild: (childId: string) => void;
    addChild: (values: { preferredName: string; birthdate: string; pronouns?: string; strengths: string }) => void;
    updateChildGuide: (childId: string, profile: ChildProfile) => void;
    addLog: (values: { category: LogCategory; value: string; note?: string; occurredAt: string; shared: boolean }) => void;
    addEvent: (values: { before: string; need: string; happened: string; strategies: string; helped: string; recoveryMinutes?: number; privateNote?: string }) => void;
    toggleRoutineStep: (routineId: string, stepId: string) => void;
    addRoutine: (values: { title: string; timeLabel: string; steps: string; preferredNext?: string }) => void;
    updateRoutine: (routineId: string, values: { title: string; timeLabel: string; steps: string; preferredNext?: string; childFacing: boolean }) => void;
    addGoal: (values: { title: string; nextStep: string; whyItMatters: string }) => void;
    updateGoal: (goalId: string, level: GoalSupportLevel, note?: string, strategy?: string) => void;
    inviteMember: (values: { name: string; email: string; role: FamilyRole }) => void;
    setPermission: (memberId: string, key: PermissionKey, level: PermissionLevel) => void;
    addHandoff: (values: { sleep: string; food: string; mood: string; helped: string; positiveMoment: string; reminder?: string }) => void;
    addDocument: (file: File, category: string, shared: boolean) => void;
    addReport: (type: string, sections: string[]) => void;
    dismissInsight: (insightId: string) => void;
  };
}

const StoreContext = createContext<StoreValue | null>(null);

export function AppStoreProvider({ children, initialState, persistRemoteState }: { children: ReactNode; initialState?: AppState; persistRemoteState?: (state: AppState) => Promise<void> }) {
  const isRemote = Boolean(initialState && persistRemoteState);
  const [state, dispatch] = useReducer(appReducer, initialState ?? demoState);
  const [ready, setReady] = useState(isRemote);
  const pendingRemoteState = useRef<string | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (isRemote) return;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) dispatch({ type: "hydrate", state: JSON.parse(saved) as AppState });
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      setReady(true);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [isRemote]);

  useEffect(() => {
    if (!isRemote || !initialState) return;
    const incoming = JSON.stringify(initialState);
    if (incoming === JSON.stringify(stateRef.current)) return;
    pendingRemoteState.current = incoming;
    dispatch({ type: "hydrate", state: initialState });
  }, [initialState, isRemote]);

  useEffect(() => {
    if (!ready) return;
    if (!isRemote) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return;
    }
    if (pendingRemoteState.current === JSON.stringify(state)) {
      pendingRemoteState.current = null;
      return;
    }
    const timer = window.setTimeout(() => {
      void persistRemoteState?.(state).catch((error: unknown) => {
        console.error("Unable to save family data", error);
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [isRemote, persistRemoteState, ready, state]);

  const child = state.children.find((item) => item.id === state.selectedChildId) ?? state.children[0];

  const actions = useMemo<StoreValue["actions"]>(() => ({
    resetDemo: () => {
      window.localStorage.removeItem(STORAGE_KEY);
      dispatch({ type: "reset" });
    },
    setAccount: (name) => dispatch({ type: "setAccount", name }),
    selectChild: (childId) => dispatch({ type: "selectChild", childId }),
    addChild: (values) => {
      const age = Math.max(0, Math.floor((Date.now() - new Date(values.birthdate).getTime()) / 31_557_600_000));
      dispatch({
        type: "addChild",
        child: {
          id: crypto.randomUUID(), preferredName: values.preferredName, birthdate: values.birthdate, age, pronouns: values.pronouns || "", avatarColor: "#dfeaf7", priorities: [],
          profile: { strengths: values.strengths.split(",").map((item) => item.trim()).filter(Boolean), interests: [], communication: [], sensoryPreferences: [], stressSignals: [], helpfulStrategies: [], thingsToAvoid: [], dailyLivingNeeds: [], foodAndAllergies: "", safetyInformation: "", emergencyContacts: [], shareSections: ["strengths", "communication", "strategies", "safety"] },
        },
      });
    },
    updateChildGuide: (childId, profile) => dispatch({ type: "updateChildGuide", childId, profile }),
    addLog: (values) => dispatch({ type: "addLog", log: { id: crypto.randomUUID(), childId: state.selectedChildId, caregiver: state.currentUser, ...values } }),
    addEvent: (values) => dispatch({
      type: "addEvent",
      event: { id: crypto.randomUUID(), childId: state.selectedChildId, caregiver: state.currentUser, occurredAt: new Date().toISOString(), ...values, strategies: values.strategies.split(",").map((item) => item.trim()).filter(Boolean) },
    }),
    toggleRoutineStep: (routineId, stepId) => dispatch({ type: "toggleRoutineStep", routineId, stepId }),
    addRoutine: (values) => dispatch({
      type: "addRoutine",
      routine: { id: crypto.randomUUID(), childId: state.selectedChildId, title: values.title, timeLabel: values.timeLabel, preferredNext: values.preferredNext, childFacing: true, steps: values.steps.split("\n").map((title) => title.trim()).filter(Boolean).map((title) => ({ id: crypto.randomUUID(), title, icon: "circle", completed: false })) },
    }),
    updateRoutine: (routineId, values) => {
      const current = state.routines.find((routine) => routine.id === routineId);
      if (!current) return;
      const reusableSteps = new Map(current.steps.map((step) => [step.title.trim().toLocaleLowerCase(), step]));
      const steps = values.steps.split("\n").map((title) => title.trim()).filter(Boolean).map((title) => {
        const existing = reusableSteps.get(title.toLocaleLowerCase());
        return existing ? { ...existing, title } : { id: crypto.randomUUID(), title, icon: "circle", completed: false };
      });
      dispatch({ type: "updateRoutine", routineId, routine: { ...current, title: values.title, timeLabel: values.timeLabel, preferredNext: values.preferredNext, childFacing: values.childFacing, steps } });
    },
    addGoal: (values) => dispatch({ type: "addGoal", goal: { id: crypto.randomUUID(), childId: state.selectedChildId, status: "active", updates: [], ...values } }),
    updateGoal: (goalId, level, note, strategy) => dispatch({ type: "updateGoal", goalId, level, note, strategy }),
    inviteMember: (values) => dispatch({ type: "inviteMember", member: { id: crypto.randomUUID(), name: values.name, email: values.email, role: values.role, initials: values.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(), status: "invited", permissions: defaultPermissions(values.role) } }),
    setPermission: (memberId, key, level) => dispatch({ type: "permission", memberId, key, level }),
    addHandoff: (values) => dispatch({ type: "addHandoff", handoff: { id: crypto.randomUUID(), childId: state.selectedChildId, from: state.currentUser, to: "Care team", summary: { Sleep: values.sleep, Food: values.food, Mood: values.mood, "What helped": values.helped }, positiveMoment: values.positiveMoment, reminder: values.reminder, createdAt: new Date().toISOString(), read: false } }),
    addDocument: (file, category, shared) => dispatch({ type: "addDocument", document: { id: crypto.randomUUID(), childId: state.selectedChildId, name: file.name, category, size: file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString(), shared, storagePath: `${state.familyId}/${state.selectedChildId}/${crypto.randomUUID()}-${file.name}` } }),
    addReport: (type, sections) => dispatch({ type: "addReport", report: { id: crypto.randomUUID(), childId: state.selectedChildId, type, title: `${child.preferredName}'s ${type.toLowerCase()}`, createdAt: new Date().toISOString(), sections } }),
    dismissInsight: (insightId) => dispatch({ type: "dismissInsight", insightId }),
  }), [child.preferredName, state.currentUser, state.familyId, state.routines, state.selectedChildId]);

  const value = useMemo(() => ({ state, ready, child, actions }), [state, ready, child, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useAppStore must be used inside AppStoreProvider");
  return value;
}

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const show = useCallback((next: string) => {
    setMessage(next);
    window.setTimeout(() => setMessage(null), 3200);
  }, []);
  return { message, show };
}
