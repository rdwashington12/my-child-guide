"use client";

import { useState, useSyncExternalStore } from "react";
import { Bell, BookHeart, CalendarDays, ChevronDown, CirclePlus, FileArchive, Heart, HelpCircle, LayoutPanelTop, Lightbulb, LogOut, Menu, Plus, Settings, Sparkles, UsersRound } from "lucide-react";
import { AddChildModal, DocumentModal, EventLogModal, GoalModal, GoalUpdateModal, HandoffModal, InviteModal, QuickLogModal, RoutineModal } from "@/components/forms";
import { PwaRegister } from "@/components/pwa-register";
import { ChildGuideModal, SupportNowModal } from "@/components/support-overlays";
import { Avatar, LoadingScreen, Toast } from "@/components/ui";
import { OnboardingFlow, WelcomeScreen } from "@/components/welcome";
import { InsightsScreen } from "@/components/screens/insights-screen";
import { LogScreen } from "@/components/screens/log-screen";
import { PlanScreen } from "@/components/screens/plan-screen";
import { RecordsScreen } from "@/components/screens/records-screen";
import { SettingsScreen } from "@/components/screens/settings-screen";
import { TeamScreen } from "@/components/screens/team-screen";
import { TodayScreen } from "@/components/screens/today-screen";
import { useAppStore, useToast } from "@/lib/store";
import type { MainView } from "@/lib/types";

const nav = [
  { id: "today" as const, label: "Today", icon: CalendarDays },
  { id: "log" as const, label: "Log", icon: CirclePlus },
  { id: "insights" as const, label: "Insights", icon: Lightbulb },
  { id: "plan" as const, label: "Plan", icon: LayoutPanelTop },
  { id: "team" as const, label: "Team", icon: UsersRound },
];

type ModalKey = "quick" | "event" | "routine" | "goal" | "invite" | "handoff" | "document" | "support" | "guide" | "child" | null;

export function MyChildGuideApp() {
  const hydrated = useSyncExternalStore(() => () => undefined, () => true, () => false);
  const persisted = useSyncExternalStore(() => () => undefined, () => window.localStorage.getItem("mcg-entered") === "true", () => false);
  const [stageOverride, setStage] = useState<"welcome" | "onboarding" | "app" | null>(null);
  const stage = stageOverride ?? (persisted ? "app" : "welcome");
  const enter = () => { window.localStorage.setItem("mcg-entered", "true"); setStage("app"); };
  if (stage === "welcome") return <WelcomeScreen interactive={hydrated} onDemo={enter} onCreate={() => setStage("onboarding")} />;
  if (stage === "onboarding") return <OnboardingFlow onComplete={enter} onBack={() => setStage("welcome")} />;
  return <AppShell onExit={() => { window.localStorage.removeItem("mcg-entered"); setStage("welcome"); }} />;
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
    plan: <PlanScreen openRoutine={() => setModal("routine")} openGoal={() => setModal("goal")} openGoalUpdate={(id) => { setGoalId(id); setModal(null); }} openGuide={() => setModal("guide")} openSupport={() => setModal("support")} />,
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
    <ChildGuideModal open={modal === "guide"} onClose={close} onSaved={show} />
    <Toast message={message} />
  </div>;
}
