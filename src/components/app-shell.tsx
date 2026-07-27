"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { RealtimePostgresUpdatePayload } from "@supabase/realtime-js";
import { ArrowRight, Bell, BookHeart, CalendarDays, ChevronDown, CirclePlus, FileArchive, Heart, HelpCircle, LayoutPanelTop, Lightbulb, LogOut, Menu, Plus, Settings, Sparkles, UsersRound } from "lucide-react";
import { AddChildModal, DocumentModal, EventLogModal, GoalModal, GoalUpdateModal, HandoffModal, InviteModal, QuickLogModal, RoutineModal } from "@/components/forms";
import { PwaRegister } from "@/components/pwa-register";
import { ChildGuideEditModal, ChildGuideModal, SupportNowModal } from "@/components/support-overlays";
import { Avatar, Button, FieldShell, Input, LoadingScreen, Toast } from "@/components/ui";
import { OnboardingFlow, type OnboardingData, WelcomeScreen } from "@/components/welcome";
import { InsightsScreen } from "@/components/screens/insights-screen";
import { LogScreen } from "@/components/screens/log-screen";
import { PlanScreen } from "@/components/screens/plan-screen";
import { RecordsScreen } from "@/components/screens/records-screen";
import { SettingsScreen } from "@/components/screens/settings-screen";
import { TeamScreen } from "@/components/screens/team-screen";
import { TodayScreen } from "@/components/screens/today-screen";
import { AppStoreProvider, useAppStore, useToast } from "@/lib/store";
import { demoState } from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppState, MainView } from "@/lib/types";

const nav = [
  { id: "today" as const, label: "Today", icon: CalendarDays },
  { id: "log" as const, label: "Log", icon: CirclePlus },
  { id: "insights" as const, label: "Insights", icon: Lightbulb },
  { id: "plan" as const, label: "Plan", icon: LayoutPanelTop },
  { id: "team" as const, label: "Team", icon: UsersRound },
];

type ModalKey = "quick" | "event" | "routine" | "goal" | "invite" | "handoff" | "document" | "support" | "guide" | "guideEdit" | "child" | null;

export function MyChildGuideApp() {
  if (isSupabaseConfigured()) return <HostedMyChildGuide />;
  return <DemoMyChildGuide />;
}

function DemoMyChildGuide() {
  const hydrated = useSyncExternalStore(() => () => undefined, () => true, () => false);
  const persisted = useSyncExternalStore(() => () => undefined, () => window.localStorage.getItem("mcg-entered") === "true", () => false);
  const [stageOverride, setStage] = useState<"welcome" | "onboarding" | "app" | null>(null);
  const stage = stageOverride ?? (persisted ? "app" : "welcome");
  const enter = () => { window.localStorage.setItem("mcg-entered", "true"); setStage("app"); };
  if (stage === "welcome") return <WelcomeScreen interactive={hydrated} onDemo={enter} onCreate={() => setStage("onboarding")} />;
  if (stage === "onboarding") return <OnboardingFlow onComplete={() => enter()} onBack={() => setStage("welcome")} />;
  return <AppStoreProvider><AppShell onExit={() => { window.localStorage.removeItem("mcg-entered"); setStage("welcome"); }} /></AppStoreProvider>;
}

function HostedMyChildGuide() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    void supabase.auth.getUser().then((result: { data: { user: User | null } }) => setUser(result.data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);
  if (user === undefined) return <LoadingScreen />;
  if (!user) return <AccountScreen />;
  return <HostedFamily user={user} />;
}

function AccountScreen() {
  const [mode, setMode] = useState<"sign-up" | "sign-in">("sign-up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async () => {
    setMessage("");
    if (!email || password.length < 8 || (mode === "sign-up" && !name.trim())) { setMessage("Enter your name, email, and a password with at least 8 characters."); return; }
    setSaving(true);
    const supabase = getSupabaseBrowserClient();
    const result = mode === "sign-up"
      ? await supabase.auth.signUp({ email, password, options: { data: { display_name: name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` } })
      : await supabase.auth.signInWithPassword({ email, password });
    setSaving(false);
    if (result.error) { setMessage(result.error.message); return; }
    if (mode === "sign-up" && !result.data.session) setMessage("Check your email to confirm your account, then return here to finish setting up your guide.");
  };
  return <main className="onboarding-screen"><header><div className="brand-lockup"><span className="brand-symbol"><Heart size={18} fill="currentColor" /></span><span><strong>My Child Guide</strong><small>Family support, made clearer</small></span></div></header><section className="onboarding-card"><div><p className="eyebrow">Secure family account</p><h1>{mode === "sign-up" ? "Create your parent account" : "Welcome back"}</h1><p>Your guide is stored in your private family workspace. The fictional demo remains available only when Supabase is not configured.</p><div className="form-stack">{mode === "sign-up" && <FieldShell label="Your name"><Input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" /></FieldShell>}<FieldShell label="Email"><Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></FieldShell><FieldShell label="Password" hint="At least 8 characters"><Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "sign-up" ? "new-password" : "current-password"} /></FieldShell></div>{message && <p className="onboarding-error" role="alert">{message}</p>}</div><footer><Button variant="ghost" onClick={() => { setMode(mode === "sign-up" ? "sign-in" : "sign-up"); setMessage(""); }}>{mode === "sign-up" ? "I already have an account" : "Create an account"}</Button><Button size="lg" disabled={saving} onClick={() => void submit()}>{saving ? "Please wait…" : mode === "sign-up" ? "Create account" : "Sign in"} <ArrowRight size={17} /></Button></footer></section></main>;
}

function HostedFamily({ user }: { user: User }) {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const familyId = state?.familyId;
  useEffect(() => {
    const load = async () => {
      setLoading(true); setMessage("");
      const supabase = getSupabaseBrowserClient();
      const { data: membership, error: membershipError } = await supabase.from("family_members").select("family_id").eq("user_id", user.id).eq("is_active", true).maybeSingle();
      if (membershipError) { setMessage(membershipError.message); setLoading(false); return; }
      if (!membership) { setState(null); setLoading(false); return; }
      const { data, error } = await supabase.from("family_app_states").select("state").eq("family_id", membership.family_id).maybeSingle();
      if (error) { setMessage(error.message); setLoading(false); return; }
      if (!data?.state || typeof data.state !== "object") { setMessage("Your family guide is not ready yet. Please contact support."); setLoading(false); return; }
      setState(data.state as AppState); setLoading(false);
    };
    void load();
  }, [user.id]);
  useEffect(() => {
    if (!familyId) return;
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`family-state-${familyId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "family_app_states", filter: `family_id=eq.${familyId}` }, (payload: RealtimePostgresUpdatePayload<{ updated_by: string; state: unknown }>) => {
        if (payload.new.updated_by === user.id) return;
        const incoming = payload.new.state;
        if (incoming && typeof incoming === "object") setState(incoming as AppState);
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [familyId, user.id]);
  const createFamily = async (data: OnboardingData) => {
    setMessage(""); setLoading(true);
    const supabase = getSupabaseBrowserClient();
    const displayName = typeof user.user_metadata.display_name === "string" ? user.user_metadata.display_name : data.name;
    const { data: created, error } = await supabase.rpc("bootstrap_family", {
      p_display_name: displayName || "Parent", p_family_name: `${displayName || "My"}'s family`, p_child_name: data.preferredName,
      p_birthdate: data.birthdate || null, p_pronouns: data.pronouns || null,
      p_strengths: data.strengths.split(",").map((item) => item.trim()).filter(Boolean), p_priorities: data.priorities, p_routine_title: `${data.routine} routine`,
    });
    const result = Array.isArray(created) ? created[0] : created;
    if (error || !result) { setMessage(error?.message ?? "We could not create your family guide."); setLoading(false); return; }
    const next = createInitialState(result.family_id as string, result.child_id as string, displayName || "Parent", data);
    const { error: stateError } = await supabase.from("family_app_states").insert({ family_id: next.familyId, state: next, updated_by: user.id });
    if (stateError) { setMessage(stateError.message); setLoading(false); return; }
    setState(next); setLoading(false);
  };
  const save = async (next: AppState) => {
    const { error } = await getSupabaseBrowserClient().from("family_app_states").update({ state: next, updated_by: user.id, updated_at: new Date().toISOString() }).eq("family_id", next.familyId);
    if (error) throw error;
  };
  if (loading) return <LoadingScreen />;
  if (message && state === null) return <main className="onboarding-screen"><section className="onboarding-card"><p className="onboarding-error" role="alert">{message}</p><Button onClick={() => window.location.reload()}>Try again</Button></section></main>;
  if (!state) return <AppStoreProvider><OnboardingFlow authenticated onComplete={(data) => void createFamily(data)} onBack={() => void getSupabaseBrowserClient().auth.signOut()} /></AppStoreProvider>;
  return <AppStoreProvider initialState={state} persistRemoteState={save}><AppShell onExit={() => void getSupabaseBrowserClient().auth.signOut()} /></AppStoreProvider>;
}

function createInitialState(familyId: string, childId: string, parentName: string, data: OnboardingData): AppState {
  const state = JSON.parse(JSON.stringify(demoState)) as AppState;
  const age = data.birthdate ? Math.max(0, Math.floor((Date.now() - new Date(data.birthdate).getTime()) / 31_557_600_000)) : 0;
  const child = { ...state.children[0], id: childId, preferredName: data.preferredName, birthdate: data.birthdate, age, pronouns: data.pronouns, priorities: data.priorities, profile: { ...state.children[0].profile, strengths: data.strengths.split(",").map((item) => item.trim()).filter(Boolean), interests: [], communication: [], sensoryPreferences: [], stressSignals: [], helpfulStrategies: [], thingsToAvoid: [], dailyLivingNeeds: [], foodAndAllergies: "", safetyInformation: "", emergencyContacts: [], shareSections: ["strengths", "communication", "strategies", "safety"] } };
  return { ...state, familyId, familyName: `${parentName}'s family`, currentUser: parentName, selectedChildId: childId, children: [child], logs: [], events: [], routines: [{ id: crypto.randomUUID(), childId, title: `${data.routine} routine`, timeLabel: data.routine === "Morning" ? "7:30 AM" : "7:30 PM", preferredNext: "Choose a favorite activity", childFacing: true, steps: data.routine === "Morning" ? ["Get dressed", "Eat breakfast", "Brush teeth", "Shoes and bag"].map((title) => ({ id: crypto.randomUUID(), title, icon: "circle", completed: false })) : ["Pajamas", "Bathroom", "Choose a book", "Lights low"].map((title) => ({ id: crypto.randomUUID(), title, icon: "circle", completed: false })) }], goals: [], supportPlans: [{ childId, earlySigns: [], communicationPreferences: [], helpfulPhrases: [], avoid: [], sensoryTools: [], safeSpace: "", regulationActivities: [], emergencyContacts: [], safetyInstructions: [], updatedAt: new Date().toISOString() }], team: [{ id: crypto.randomUUID(), name: parentName, initials: parentName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(), email: "", role: "Family Owner", status: "active", lastSeen: "Now", permissions: { profile: "edit", logs: "edit", plans: "edit", goals: "edit", appointments: "edit", documents: "edit" } }], handoffs: [], appointments: [], documents: [], reports: [], dismissedInsights: [] };
}

function AppShell({ onExit }: { onExit: () => void }) {
  const { state, child, ready, actions } = useAppStore();
  const { message, show } = useToast();
  const [view, setView] = useState<MainView>("today");
  const [modal, setModal] = useState<ModalKey>(null);
  const [goalId, setGoalId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const close = () => setModal(null);
  const changeView = (next: MainView) => { setView(next); setProfileOpen(false); setMobileMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const screen = {
    today: <TodayScreen openQuickLog={() => setModal("quick")} openSupport={() => setModal("support")} openGuide={() => setModal("guide")} goTo={changeView} />,
    log: <LogScreen openQuickLog={() => setModal("quick")} openEvent={() => setModal("event")} />,
    insights: <InsightsScreen onSaved={show} />,
    plan: <PlanScreen openRoutine={() => setModal("routine")} openGoal={() => setModal("goal")} openGoalUpdate={(id) => { setGoalId(id); setModal(null); }} openGuide={() => setModal("guide")} openGuideEdit={() => setModal("guideEdit")} openSupport={() => setModal("support")} onSaved={show} />,
    team: <TeamScreen openInvite={() => setModal("invite")} openHandoff={() => setModal("handoff")} onSaved={show} />,
    records: <RecordsScreen openDocument={() => setModal("document")} onSaved={show} />,
    settings: <SettingsScreen onSaved={show} />,
  }[view];

  if (!ready) return <LoadingScreen />;
  return <div className="app-shell">
    <PwaRegister />
    <aside className={mobileMenu ? "sidebar mobile-open" : "sidebar"}>
      <div className="brand-lockup"><span className="brand-symbol"><Heart size={18} fill="currentColor" /></span><span><strong>My Child Guide</strong><small>Family support, made clearer</small></span></div>
      <nav className="primary-nav" aria-label="Primary navigation">{nav.map((item) => <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => changeView(item.id)}><item.icon size={20} /><span>{item.label}</span>{item.id === "log" && <kbd>⌘L</kbd>}</button>)}</nav>
      <div className="sidebar-support"><span><Sparkles size={18} /></span><p><strong>Need support right now?</strong>Open {child.preferredName}&apos;s personalized plan.</p><button onClick={() => { setModal("support"); setMobileMenu(false); }}>Open plan</button></div>
      <nav className="secondary-nav"><button className={view === "records" ? "active" : ""} onClick={() => changeView("records")}><FileArchive size={19} /> Records & reports</button><button className={view === "settings" ? "active" : ""} onClick={() => changeView("settings")}><Settings size={19} /> Settings</button><button><HelpCircle size={19} /> Help & safety</button></nav>
      <div className="sidebar-profile"><Avatar name={`${state.currentUser} Harbor`} size="sm" /><span><strong>{state.currentUser} Harbor</strong><small>Family owner</small></span><button className="icon-button" onClick={() => setProfileOpen((current) => !current)}><ChevronDown size={17} /></button></div>
    </aside>
    {mobileMenu && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <div className="app-main">
      <header className="topbar">
        <button className="mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={21} /></button>
        <button className="mobile-brand" onClick={() => changeView("today")}><span className="brand-symbol"><Heart size={16} fill="currentColor" /></span> My Child Guide</button>
        <div className="child-switcher"><Avatar name={child.preferredName} color={child.avatarColor} size="sm" /><span><small>Viewing</small><strong>{child.preferredName}&apos;s guide</strong></span><select aria-label="Switch child" value={child.id} onChange={(event) => actions.selectChild(event.target.value)}>{state.children.map((item) => <option key={item.id} value={item.id}>{item.preferredName}</option>)}</select><ChevronDown size={16} /><button className="add-child-button" onClick={() => setModal("child")}><Plus size={16} /> Add child</button></div>
        <div className="topbar-actions"><button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><span /></button><button className="top-profile" onClick={() => setProfileOpen((current) => !current)}><Avatar name={`${state.currentUser} Harbor`} size="sm" /><ChevronDown size={15} /></button></div>
        {profileOpen && <div className="profile-menu"><div><Avatar name={`${state.currentUser} Harbor`} /><span><strong>{state.currentUser} Harbor</strong><small>{state.familyName}</small></span></div><button onClick={() => changeView("records")}><FileArchive size={17} /> Records & reports</button><button onClick={() => changeView("settings")}><Settings size={17} /> Account & settings</button><button onClick={() => setModal("guide")}><BookHeart size={17} /> Share child guide</button><hr /><button onClick={onExit}><LogOut size={17} /> Leave demo</button></div>}
      </header>
      <main className="content-area">{screen}</main>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{nav.map((item) => <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => changeView(item.id)}><item.icon size={20} /><span>{item.label}</span></button>)}</nav>
      <button className="mobile-quick-log" aria-label="Quick log" onClick={() => setModal("quick")}><Plus size={23} /></button>
    </div>
    <QuickLogModal open={modal === "quick"} onClose={close} onSaved={show} />
    <EventLogModal open={modal === "event"} onClose={close} onSaved={show} />
    <RoutineModal open={modal === "routine"} onClose={close} onSaved={show} />
    <GoalModal open={modal === "goal"} onClose={close} onSaved={show} />
    <InviteModal open={modal === "invite"} onClose={close} onSaved={show} />
    <HandoffModal open={modal === "handoff"} onClose={close} onSaved={show} />
    <DocumentModal open={modal === "document"} onClose={close} onSaved={show} />
    <AddChildModal open={modal === "child"} onClose={close} onSaved={show} />
    <GoalUpdateModal open={goalId !== null} goalId={goalId} onClose={() => setGoalId(null)} onSaved={show} />
    <SupportNowModal open={modal === "support"} onClose={close} />
    <ChildGuideModal open={modal === "guide"} onClose={close} onSaved={show} onEdit={() => setModal("guideEdit")} />
    <ChildGuideEditModal open={modal === "guideEdit"} onClose={close} onSaved={show} />
    <Toast message={message} />
  </div>;
}
