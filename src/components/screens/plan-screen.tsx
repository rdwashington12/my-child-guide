"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronRight, Clock3, Eye, Goal as GoalIcon, HeartHandshake, LayoutList, Pencil, Plus, ShieldCheck, Sparkles, TimerReset } from "lucide-react";
import { Badge, Button, Card, Progress } from "@/components/ui";
import { ChildRoutineModal, RoutineEditModal } from "@/components/forms";
import { useAppStore } from "@/lib/store";

type PlanTab = "routines" | "goals" | "guide";

export function PlanScreen({ openRoutine, openGoal, openGoalUpdate, openGuide, openGuideEdit, openSupport, onSaved }: { openRoutine: () => void; openGoal: () => void; openGoalUpdate: (goalId: string) => void; openGuide: () => void; openGuideEdit: () => void; openSupport: () => void; onSaved: (message: string) => void }) {
  const { state, child, actions } = useAppStore();
  const [tab, setTab] = useState<PlanTab>("routines");
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [childRoutineId, setChildRoutineId] = useState<string | null>(null);
  const routines = state.routines.filter((item) => item.childId === child.id);
  const goals = state.goals.filter((item) => item.childId === child.id);
  const editingRoutine = routines.find((routine) => routine.id === editingRoutineId) ?? null;
  const childRoutine = routines.find((routine) => routine.id === childRoutineId) ?? null;
  const sharedGuideSections = child.profile.shareSections.length;
  return <div className="screen-stack">
    <section className="page-title-row"><div><p className="eyebrow">Personalized supports</p><h1>Plan</h1><p>Build routines, practical goals, and a guide that helps caregivers stay consistent.</p></div></section>
    <div className="plan-toolbar"><div className="segmented-tabs" role="tablist" aria-label="Plan sections"><button role="tab" aria-selected={tab === "routines"} className={tab === "routines" ? "active" : ""} onClick={() => setTab("routines")}><LayoutList size={18} /> Routines</button><button role="tab" aria-selected={tab === "goals"} className={tab === "goals" ? "active" : ""} onClick={() => setTab("goals")}><GoalIcon size={18} /> Goals & wins</button><button role="tab" aria-selected={tab === "guide"} className={tab === "guide" ? "active" : ""} onClick={() => setTab("guide")}><ShieldCheck size={18} /> Child guide</button></div>{tab === "routines" ? <Button size="lg" onClick={openRoutine}><Plus size={18} /> New routine</Button> : tab === "goals" ? <Button size="lg" onClick={openGoal}><Plus size={18} /> New goal</Button> : <Button size="lg" onClick={openGuideEdit}><Pencil size={18} /> Edit guide</Button>}</div>
    {tab === "routines" && <div className="routine-grid">{routines.map((routine) => {
      const done = routine.steps.filter((step) => step.completed).length; const progress = Math.round((done / routine.steps.length) * 100);
      return <Card className="plan-routine-card" key={routine.id}><div className="plan-routine-head"><div className="icon-box teal"><Clock3 size={20} /></div><div><p className="eyebrow">{routine.timeLabel}</p><h2>{routine.title}</h2></div><Badge tone="blue">{routine.childFacing ? "Visual mode on" : "Caregiver view"}</Badge></div>
        <div className="visual-step-row">{routine.steps.map((step, index) => <button key={step.id} onClick={() => actions.toggleRoutineStep(routine.id, step.id)} className={step.completed ? "visual-step completed" : "visual-step"}><span>{step.completed ? <Check size={19} /> : index + 1}</span><strong>{step.title}</strong>{step.timerMinutes && <small><TimerReset size={13} /> {step.timerMinutes}m</small>}</button>)}</div>
        <Progress value={progress} label={`${done} of ${routine.steps.length} complete`} />
        {routine.preferredNext && <div className="first-then"><span>First</span> finish the steps <ArrowRight size={16} /><span>Then</span> {routine.preferredNext}</div>}
        <div className="card-actions"><Button variant="secondary" onClick={() => setChildRoutineId(routine.id)}>Child-facing view</Button><Button variant="ghost" onClick={() => setEditingRoutineId(routine.id)}>Edit routine <ChevronRight size={16} /></Button></div>
      </Card>;
    })}</div>}
    {tab === "goals" && <div className="goals-grid">{goals.map((goal) => {
      const latest = goal.updates[0]; const independent = goal.updates.filter((update) => update.level === "Independent").length;
      return <Card className="goal-card" key={goal.id}><div className="goal-card-head"><span className="icon-box blue"><GoalIcon size={20} /></span><Badge tone="teal">Active</Badge></div><h2>{goal.title}</h2><p className="muted-copy">Next small step</p><p className="goal-step">{goal.nextStep}</p><div className="goal-stats"><div><strong>{goal.updates.length}</strong><span>observations</span></div><div><strong>{independent}</strong><span>independent</span></div><div><strong>{latest?.level ?? "Ready"}</strong><span>latest</span></div></div><div className="strategy-note"><HeartHandshake size={18} /><p><strong>Why it matters</strong>{goal.whyItMatters}</p></div><Button className="full-button" onClick={() => openGoalUpdate(goal.id)}><Sparkles size={17} /> Add progress or a win</Button></Card>;
    })}</div>}
    {tab === "guide" && <div className="guide-overview-grid"><Card className="guide-preview-card"><div className="guide-preview-top"><span className="guide-mark">MG</span><div><p>My Child Guide</p><h2>{child.preferredName}&apos;s support profile</h2><span>Parent-reviewed · Edit any time</span></div></div><div className="guide-section-preview"><div><p className="eyebrow">Strengths & interests</p><ul>{[...child.profile.strengths, ...child.profile.interests].slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul></div><div><p className="eyebrow">Communication</p><ul>{child.profile.communication.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul></div><div><p className="eyebrow">Helpful strategies</p><ul>{child.profile.helpfulStrategies.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul></div><div><p className="eyebrow">Safety</p><p>{child.profile.safetyInformation || "Add the safety details that are useful to trusted caregivers."}</p></div></div><div className="card-actions"><Button size="lg" onClick={openGuide}><Eye size={17} /> Share & print view</Button><Button variant="secondary" onClick={openGuideEdit}><Pencil size={17} /> Edit guide</Button></div></Card><aside className="guide-side"><Card><span className="icon-box rose"><ShieldCheck size={20} /></span><h3>Support Me Now</h3><p>Keep the most important communication, sensory, and safety supports available offline.</p><Button variant="secondary" onClick={openSupport}>Open support plan</Button></Card><Card><p className="eyebrow">Sharing control</p><h3>You choose every section</h3><p>Prepare a tailored copy, then print, save as PDF, or copy it for a trusted person.</p><Badge tone="sand">{sharedGuideSections} sections included</Badge></Card></aside></div>}
    <RoutineEditModal key={editingRoutine?.id ?? "no-routine"} routine={editingRoutine} open={editingRoutineId !== null} onClose={() => setEditingRoutineId(null)} onSaved={onSaved} />
    <ChildRoutineModal routine={childRoutine} childName={child.preferredName} open={childRoutineId !== null} onClose={() => setChildRoutineId(null)} />
  </div>;
}
