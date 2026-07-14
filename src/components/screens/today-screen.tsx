"use client";

import { format } from "date-fns";
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Heart, Lightbulb, MessageCircleHeart, Plus, ShieldCheck, Sparkles } from "lucide-react";
import { Badge, Button, Card, Progress } from "@/components/ui";
import { generateInsights } from "@/lib/insights";
import { useAppStore } from "@/lib/store";
import type { MainView } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

export function TodayScreen({ openQuickLog, openSupport, openGuide, goTo }: { openQuickLog: () => void; openSupport: () => void; openGuide: () => void; goTo: (view: MainView) => void }) {
  const { state, child, actions } = useAppStore();
  const routines = state.routines.filter((item) => item.childId === child.id);
  const routine = routines[0];
  const goal = state.goals.find((item) => item.childId === child.id && item.status === "active");
  const appointment = state.appointments.find((item) => item.childId === child.id);
  const handoff = state.handoffs.find((item) => item.childId === child.id);
  const win = state.logs.find((item) => item.childId === child.id && item.category === "New skill or win");
  const insight = generateInsights(state, child.id).find((item) => !item.dismissed);
  const completed = routine?.steps.filter((step) => step.completed).length ?? 0;
  const progress = routine ? Math.round((completed / routine.steps.length) * 100) : 0;

  return (
    <div className="screen-stack">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1>Good morning, {state.currentUser}.</h1>
          <p>Here’s what may help {child.preferredName} feel supported today.</p>
        </div>
        <div className="desktop-actions"><Button variant="secondary" size="lg" onClick={openGuide}><ShieldCheck size={18} /> View child guide</Button><Button size="lg" onClick={openQuickLog}><Plus size={18} /> Quick log</Button></div>
      </section>

      <section className="hero-grid">
        <Card className="routine-card hero-card">
          <div className="card-heading-row">
            <div className="icon-box teal"><Clock3 size={20} /></div>
            <div><p className="eyebrow">Up next · {routine?.timeLabel}</p><h2>{routine?.title ?? "No routine yet"}</h2></div>
            <button className="text-button" onClick={() => goTo("plan")}>All routines <ChevronRight size={16} /></button>
          </div>
          {routine && <>
            <div className="routine-steps">
              {routine.steps.map((step, index) => <button key={step.id} className={step.completed ? "routine-step completed" : "routine-step"} onClick={() => actions.toggleRoutineStep(routine.id, step.id)} aria-label={`${step.completed ? "Mark incomplete" : "Mark complete"}: ${step.title}`}><span className="step-check">{step.completed ? <Check size={16} /> : index + 1}</span><span>{step.title}</span>{step.timerMinutes && <small>{step.timerMinutes} min</small>}</button>)}
            </div>
            <Progress value={progress} label={`${completed} of ${routine.steps.length} steps`} />
            {routine.preferredNext && <div className="first-then"><span>First</span> finish the routine <ArrowRight size={16} /><span>Then</span> {routine.preferredNext}</div>}
          </>}
        </Card>

        <button className="support-now-card" onClick={openSupport}>
          <span className="support-glow" />
          <span className="support-icon"><Heart size={23} fill="currentColor" /></span>
          <span><small>Personalized for {child.preferredName}</small><strong>Support Me Now</strong><em>Open communication, sensory, and safety supports</em></span>
          <ChevronRight size={22} />
        </button>
      </section>

      <section className="dashboard-grid">
        <div className="main-column">
          <Card>
            <div className="card-heading-row compact"><div><p className="eyebrow">Current goal</p><h2>{goal?.title ?? "Choose a practical goal"}</h2></div><Badge tone="blue">In progress</Badge></div>
            {goal && <><p className="muted-copy">Next small step</p><p className="goal-step">{goal.nextStep}</p><div className="goal-footer"><span className="mini-avatars"><i>J</i><i>A</i><i>T</i></span><span>{goal.updates.length} supportive observations</span><button className="text-button" onClick={() => goTo("plan")}>View goal <ChevronRight size={16} /></button></div></>}
          </Card>

          <Card>
            <div className="card-heading-row compact"><div><p className="eyebrow">Latest handoff</p><h2>From {handoff?.from ?? "your care team"}</h2></div><span className="timestamp">{handoff ? formatRelativeTime(handoff.createdAt) : ""}</span></div>
            {handoff ? <><div className="handoff-summary">{Object.entries(handoff.summary).slice(0, 3).map(([key, value]) => <div key={key}><span>{key}</span><strong>{value}</strong></div>)}</div><div className="positive-callout"><MessageCircleHeart size={19} /><p><strong>Positive moment</strong>{handoff.positiveMoment}</p></div></> : <p>No handoff yet today.</p>}
          </Card>
        </div>

        <aside className="side-column">
          <Card className="appointment-card">
            <div className="side-card-top"><span className="icon-box blue"><CalendarDays size={19} /></span><Badge tone="sand">In 2 days</Badge></div>
            <p className="eyebrow">Next appointment</p><h3>{appointment?.title}</h3><p>{appointment && format(new Date(appointment.startsAt), "EEEE · h:mm a")}<br />{appointment?.provider}</p><button className="text-button" onClick={() => goTo("records")}>View details <ChevronRight size={16} /></button>
          </Card>
          {win && <Card className="win-card"><span className="icon-box sand"><Sparkles size={19} /></span><p className="eyebrow">Recent win</p><h3>{win.value}</h3><p>{win.note}</p><small>Added by {win.caregiver} · {formatRelativeTime(win.occurredAt)}</small></Card>}
        </aside>
      </section>

      {insight && <Card className="insight-preview">
        <div className="insight-symbol"><Lightbulb size={21} /></div>
        <div><div className="eyebrow-row"><p className="eyebrow">Possible pattern</p><Badge tone="teal">Early observation</Badge></div><h3>{insight.title}</h3><p>{insight.summary} <strong>Not a diagnosis or proof of cause.</strong></p></div>
        <Button variant="ghost" onClick={() => goTo("insights")}>See observations <ChevronRight size={16} /></Button>
      </Card>}
    </div>
  );
}
