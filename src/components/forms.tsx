"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Check, ChevronLeft, CircleCheck, Eye, RotateCcw, TimerReset, Camera, Mic, Upload } from "lucide-react";
import { Button, FieldShell, Input, Modal, Select, Switch, Textarea } from "@/components/ui";
import { useAppStore } from "@/lib/store";
import type { FamilyRole, GoalSupportLevel, LogCategory, Routine } from "@/lib/types";
import { childSchema, documentSchema, eventLogSchema, goalSchema, handoffSchema, invitationSchema, quickLogSchema, routineSchema } from "@/lib/validation";

const categories: { name: LogCategory; values: string[] }[] = [
  { name: "Sleep", values: ["Restful", "Woke early", "Woke often"] },
  { name: "Food & hydration", values: ["Went well", "A little", "Skipped"] },
  { name: "Bathroom", values: ["Usual", "Needed support", "Note"] },
  { name: "Medication", values: ["Confirmed", "Skipped", "Not scheduled"] },
  { name: "Mood", values: ["Content", "Tender", "Frustrated"] },
  { name: "Energy", values: ["Steady", "High", "Low"] },
  { name: "Sensory load", values: ["Comfortable", "Building", "High"] },
  { name: "Communication", values: ["Connected", "Needed support", "New expression"] },
  { name: "Transition", values: ["Easier", "Needed support", "Harder"] },
  { name: "School", values: ["Connected day", "Mixed day", "Needs follow-up"] },
  { name: "Therapy", values: ["Attended", "Practiced at home", "Note"] },
  { name: "New skill or win", values: ["Tried something", "Asked for support", "Completed"] },
  { name: "General note", values: ["Observation", "Reminder", "Question"] },
];

type QuickValues = z.infer<typeof quickLogSchema>;
export function QuickLogModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const [chosen, setChosen] = useState(categories[0]);
  const [shared, setShared] = useState(true);
  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting }, reset } = useForm<QuickValues>({
    resolver: zodResolver(quickLogSchema),
    defaultValues: { category: "Sleep", value: "", note: "", occurredAt: new Date().toISOString().slice(0, 16), shared: true },
  });
  const value = useWatch({ control, name: "value" });
  const submit = (values: QuickValues) => {
    actions.addLog(values as QuickValues & { category: LogCategory });
    onSaved(`${values.category} was added to today.`);
    reset({ category: "Sleep", value: "", note: "", occurredAt: new Date().toISOString().slice(0, 16), shared: true });
    setChosen(categories[0]); setShared(true); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Quick log" description="One small observation is enough. Skip anything you don't need." size="lg">
      <form onSubmit={handleSubmit(submit)} className="form-stack">
        <div>
          <p className="form-section-label">What do you want to remember?</p>
          <div className="category-grid">
            {categories.map((category) => <button key={category.name} type="button" className={chosen.name === category.name ? "category-chip selected" : "category-chip"} onClick={() => { setChosen(category); setValue("category", category.name); setValue("value", ""); }}>{category.name}</button>)}
          </div>
        </div>
        <FieldShell label="How was it?" error={errors.value?.message}>
          <div className="value-pills">
            {chosen.values.map((item) => <button key={item} type="button" className={value === item ? "value-pill selected" : "value-pill"} onClick={() => setValue("value", item, { shouldValidate: true })}>{item}</button>)}
          </div>
        </FieldShell>
        <FieldShell label="Optional note" hint="Plain language is perfect" error={errors.note?.message}>
          <Textarea rows={3} placeholder="What might be useful later?" {...register("note")} />
        </FieldShell>
        <div className="form-row">
          <FieldShell label="Date and time" error={errors.occurredAt?.message}><Input type="datetime-local" {...register("occurredAt")} /></FieldShell>
          <div className="attachment-actions" aria-label="Optional attachments"><button type="button"><Mic size={18} /> Voice note <span>Coming soon</span></button><button type="button"><Camera size={18} /> Add photo</button></div>
        </div>
        <Switch checked={shared} onChange={(checked) => { setShared(checked); setValue("shared", checked); }} label={shared ? "Shared with care team" : "Private to parents"} description={shared ? "Authorized caregivers can view this log." : "Only family owners and co-parents can view it."} />
        <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" disabled={isSubmitting}>Save log</Button></div>
      </form>
    </Modal>
  );
}

type EventInput = z.input<typeof eventLogSchema>;
type EventValues = z.output<typeof eventLogSchema>;
export function EventLogModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions, child } = useAppStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<EventInput, unknown, EventValues>({ resolver: zodResolver(eventLogSchema) });
  const submit = (values: EventValues) => { actions.addEvent(values); onSaved("The observation was saved in supportive, neutral language."); reset(); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title="Record a challenging moment" description={`Focus on what ${child.preferredName} may have needed and what appeared to help.`} size="lg">
      <form onSubmit={handleSubmit(submit)} className="form-stack numbered-form">
        <FieldShell label="1. What was happening beforehand?" error={errors.before?.message}><Textarea rows={2} placeholder="A change, request, environment, transition…" {...register("before")} /></FieldShell>
        <FieldShell label={`2. What did ${child.preferredName} appear to communicate or need?`} error={errors.need?.message}><Textarea rows={2} placeholder="Space, predictability, food, help, a break…" {...register("need")} /></FieldShell>
        <FieldShell label="3. What happened?" error={errors.happened?.message}><Textarea rows={2} placeholder="Describe what you observed, without judgment." {...register("happened")} /></FieldShell>
        <FieldShell label="4. What strategies were tried?" hint="Separate with commas" error={errors.strategies?.message}><Input placeholder="Countdown, quiet space, visual choice" {...register("strategies")} /></FieldShell>
        <FieldShell label="5. What appeared to help?" error={errors.helped?.message}><Textarea rows={2} placeholder="Even a small shift is useful to note." {...register("helped")} /></FieldShell>
        <div className="form-row">
          <FieldShell label="6. Recovery time" hint="Minutes" error={errors.recoveryMinutes?.message}><Input type="number" min="0" placeholder="10" {...register("recoveryMinutes")} /></FieldShell>
          <FieldShell label="7. Parent-only note" hint="Never shared with the care team" error={errors.privateNote?.message}><Input placeholder="Optional private context" {...register("privateNote")} /></FieldShell>
        </div>
        <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Save observation</Button></div>
      </form>
    </Modal>
  );
}

type RoutineValues = z.infer<typeof routineSchema>;
export function RoutineModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RoutineValues>({ resolver: zodResolver(routineSchema) });
  const submit = (values: RoutineValues) => { actions.addRoutine(values); onSaved("The visual routine is ready to use."); reset(); onClose(); };
  return <Modal open={open} onClose={onClose} title="Create a visual routine" description="Keep each step short and concrete. You can adjust it any time." size="md"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <div className="form-row"><FieldShell label="Routine name" error={errors.title?.message}><Input placeholder="Leaving home" {...register("title")} /></FieldShell><FieldShell label="When" error={errors.timeLabel?.message}><Input placeholder="8:00 AM or Before school" {...register("timeLabel")} /></FieldShell></div>
    <FieldShell label="Steps" hint="One step per line" error={errors.steps?.message}><Textarea rows={6} placeholder={"Put on shoes\nChoose a comfort item\nGet in the car"} {...register("steps")} /></FieldShell>
    <FieldShell label="Preferred next activity" hint="Optional"><Input placeholder="Choose the car music" {...register("preferredNext")} /></FieldShell>
    <div className="soft-note">Child-facing mode will show these as large, simple step cards.</div>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Create routine</Button></div>
  </form></Modal>;
}

export function RoutineEditModal({ routine, open, onClose, onSaved }: { routine: Routine | null; open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const [childFacing, setChildFacing] = useState(() => routine?.childFacing ?? true);
  const { register, handleSubmit, formState: { errors } } = useForm<RoutineValues>({
    resolver: zodResolver(routineSchema),
    values: routine ? { title: routine.title, timeLabel: routine.timeLabel, steps: routine.steps.map((step) => step.title).join("\n"), preferredNext: routine.preferredNext ?? "" } : undefined,
  });
  const submit = (values: RoutineValues) => {
    if (!routine) return;
    actions.updateRoutine(routine.id, { ...values, childFacing });
    onSaved("Routine changes saved."); onClose();
  };
  return <Modal open={open} onClose={onClose} title="Edit routine" description="Update the name, timing, steps, and the child-facing setting." size="md"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <div className="form-row"><FieldShell label="Routine name" error={errors.title?.message}><Input {...register("title")} /></FieldShell><FieldShell label="When" error={errors.timeLabel?.message}><Input {...register("timeLabel")} /></FieldShell></div>
    <FieldShell label="Steps" hint="One step per line" error={errors.steps?.message}><Textarea rows={6} {...register("steps")} /></FieldShell>
    <FieldShell label="Preferred next activity" hint="Optional"><Input {...register("preferredNext")} /></FieldShell>
    <Switch checked={childFacing} onChange={setChildFacing} label="Enable child-facing view" description="Shows large, simple step cards without caregiver details." />
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Save routine</Button></div>
  </form></Modal>;
}

export function ChildRoutineModal({ routine, childName, open, onClose }: { routine: Routine | null; childName: string; open: boolean; onClose: () => void }) {
  const { actions } = useAppStore();
  if (!routine) return null;
  const done = routine.steps.filter((step) => step.completed).length;
  const current = routine.steps.find((step) => !step.completed);
  return <Modal open={open} onClose={onClose} title={`${childName}'s routine`} description={current ? "Tap a card when it is finished." : "All done — you worked through every step."} size="full">
    <div className="child-routine-view">
      <div className="child-routine-head"><span className="child-routine-count">{done} / {routine.steps.length}</span><div><p className="eyebrow">{routine.timeLabel}</p><h3>{routine.title}</h3></div><button className="child-routine-reset" type="button" onClick={() => routine.steps.filter((step) => step.completed).forEach((step) => actions.toggleRoutineStep(routine.id, step.id))}><RotateCcw size={16} /> Start again</button></div>
      <div className="child-routine-steps">{routine.steps.map((step, index) => <button key={step.id} type="button" className={step.completed ? "child-routine-step completed" : "child-routine-step"} onClick={() => actions.toggleRoutineStep(routine.id, step.id)}><span>{step.completed ? <CircleCheck size={30} /> : index + 1}</span><strong>{step.title}</strong>{step.instruction && <small>{step.instruction}</small>}{step.timerMinutes && <em><TimerReset size={16} /> {step.timerMinutes} minutes</em>}</button>)}</div>
      {routine.preferredNext && <div className="child-routine-then"><Check size={22} /><span><strong>Then</strong>{routine.preferredNext}</span></div>}
      <div className="form-actions"><Button variant="secondary" onClick={onClose}><ChevronLeft size={17} /> Back to plan</Button><Button onClick={onClose}><Eye size={17} /> Done for now</Button></div>
    </div>
  </Modal>;
}

type GoalValues = z.infer<typeof goalSchema>;
export function GoalModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<GoalValues>({ resolver: zodResolver(goalSchema) });
  const submit = (values: GoalValues) => { actions.addGoal(values); onSaved("A small, practical goal was added."); reset(); onClose(); };
  return <Modal open={open} onClose={onClose} title="Create a goal" description="Celebrate effort and support needs—not a performance score." size="md"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <FieldShell label="What are you working toward?" error={errors.title?.message}><Input placeholder="Request help" {...register("title")} /></FieldShell>
    <FieldShell label="One small next step" error={errors.nextStep?.message}><Textarea rows={2} placeholder="Point to or say 'help' during one familiar activity" {...register("nextStep")} /></FieldShell>
    <FieldShell label="Why this matters to your family" error={errors.whyItMatters?.message}><Textarea rows={2} placeholder="This can help every caregiver respond consistently." {...register("whyItMatters")} /></FieldShell>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Create goal</Button></div>
  </form></Modal>;
}

type InvitationValues = z.infer<typeof invitationSchema>;
export function InviteModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<InvitationValues>({ resolver: zodResolver(invitationSchema), defaultValues: { role: "Caregiver" } });
  const submit = (values: InvitationValues) => { actions.inviteMember(values as InvitationValues & { role: FamilyRole }); onSaved(`Invitation prepared for ${values.name}.`); reset(); onClose(); };
  return <Modal open={open} onClose={onClose} title="Invite a care-team member" description="You can adjust exactly what this person can see or edit." size="sm"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <FieldShell label="Name" error={errors.name?.message}><Input autoComplete="name" placeholder="Morgan Lee" {...register("name")} /></FieldShell>
    <FieldShell label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" placeholder="morgan@example.com" {...register("email")} /></FieldShell>
    <FieldShell label="Role" error={errors.role?.message}><Select {...register("role")}>{(["Co-Parent", "Caregiver", "Teacher", "Therapist", "Healthcare Viewer"] as FamilyRole[]).map((role) => <option key={role}>{role}</option>)}</Select></FieldShell>
    <div className="soft-note">This demo simulates the invitation. Connect Supabase email delivery before production.</div>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Prepare invite</Button></div>
  </form></Modal>;
}

type HandoffValues = z.infer<typeof handoffSchema>;
export function HandoffModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<HandoffValues>({ resolver: zodResolver(handoffSchema) });
  const submit = (values: HandoffValues) => { actions.addHandoff(values); onSaved("The care-team handoff is ready."); reset(); onClose(); };
  return <Modal open={open} onClose={onClose} title="Create today's handoff" description="A quick, factual snapshot helps the next caregiver start with context." size="lg"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <div className="form-row"><FieldShell label="Sleep" error={errors.sleep?.message}><Input placeholder="9 hours, slept through" {...register("sleep")} /></FieldShell><FieldShell label="Food & hydration" error={errors.food?.message}><Input placeholder="Breakfast and snack went well" {...register("food")} /></FieldShell></div>
    <div className="form-row"><FieldShell label="Mood & energy" error={errors.mood?.message}><Input placeholder="Playful, lower energy after lunch" {...register("mood")} /></FieldShell><FieldShell label="What helped" error={errors.helped?.message}><Input placeholder="A five-minute countdown" {...register("helped")} /></FieldShell></div>
    <FieldShell label="Positive moment" error={errors.positiveMoment?.message}><Textarea rows={2} placeholder="A connection, effort, new skill, or joyful moment" {...register("positiveMoment")} /></FieldShell>
    <FieldShell label="Important reminder" hint="Optional"><Input placeholder="Headphones are in the backpack" {...register("reminder")} /></FieldShell>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Create handoff</Button></div>
  </form></Modal>;
}

export function DocumentModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const [file, setFile] = useState<File | null>(null);
  const [shared, setShared] = useState(false);
  type DocumentValues = z.infer<typeof documentSchema>;
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<DocumentValues>({ resolver: zodResolver(documentSchema), defaultValues: { category: "School & IEP", shared: false } });
  const submit = (values: DocumentValues) => {
    if (!file) return;
    actions.addDocument(file, values.category, values.shared); onSaved(`${file.name} was added to Records.`); setFile(null); setShared(false); reset(); onClose();
  };
  return <Modal open={open} onClose={onClose} title="Add a document" description="In production, files are stored in a private Supabase bucket and opened with time-limited links." size="sm"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <label className={file ? "file-drop has-file" : "file-drop"}><Upload size={24} /><strong>{file ? file.name : "Choose a file"}</strong><span>{file ? `${Math.max(1, Math.round(file.size / 1024))} KB selected` : "PDF, image, or document · up to 10 MB"}</span><input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
    {!file && <p className="field-error">Choose a file before saving.</p>}
    <FieldShell label="Category" error={errors.category?.message}><Select {...register("category")}><option>School & IEP</option><option>Therapy</option><option>Medical</option><option>Insurance</option><option>Provider contacts</option><option>Other</option></Select></FieldShell>
    <Switch checked={shared} onChange={(checked) => { setShared(checked); setValue("shared", checked); }} label={shared ? "Visible to authorized team members" : "Private to parents"} />
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!file}>Save document</Button></div>
  </form></Modal>;
}

export function GoalUpdateModal({ open, onClose, goalId, onSaved }: { open: boolean; onClose: () => void; goalId: string | null; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  const [level, setLevel] = useState<GoalSupportLevel>("Attempted");
  const [strategy, setStrategy] = useState(""); const [note, setNote] = useState("");
  const save = () => { if (!goalId) return; actions.updateGoal(goalId, level, note, strategy); onSaved("Progress saved—effort counts."); setLevel("Attempted"); setStrategy(""); setNote(""); onClose(); };
  return <Modal open={open} onClose={onClose} title="Add a goal update" description="Record the support that made participation possible." size="sm"><div className="form-stack">
    <FieldShell label="How did it go?"><div className="support-levels">{(["Attempted", "Full support", "Some support", "Independent"] as GoalSupportLevel[]).map((item) => <button type="button" key={item} className={level === item ? "selected" : ""} onClick={() => setLevel(item)}>{item}</button>)}</div></FieldShell>
    <FieldShell label="Strategy used" hint="Optional"><Input value={strategy} onChange={(event) => setStrategy(event.target.value)} placeholder="Visual timer, model first step…" /></FieldShell>
    <FieldShell label="Note" hint="Optional"><Textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What would you like to remember?" /></FieldShell>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Save update</Button></div>
  </div></Modal>;
}

export function AddChildModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { actions } = useAppStore();
  type ChildValues = z.infer<typeof childSchema>;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ChildValues>({ resolver: zodResolver(childSchema) });
  const submit = (values: ChildValues) => { actions.addChild(values); onSaved(`${values.preferredName}'s guide is ready to personalize.`); reset(); onClose(); };
  return <Modal open={open} onClose={onClose} title="Add a child" description="A diagnosis is never required. Start with only what feels useful." size="sm"><form onSubmit={handleSubmit(submit)} className="form-stack">
    <FieldShell label="Preferred name" error={errors.preferredName?.message}><Input {...register("preferredName")} /></FieldShell>
    <FieldShell label="Birthdate or approximate date" error={errors.birthdate?.message}><Input type="date" {...register("birthdate")} /></FieldShell>
    <FieldShell label="Pronouns" hint="Optional"><Input placeholder="they/them" {...register("pronouns")} /></FieldShell>
    <FieldShell label="Strengths or interests" hint="Separate with commas" error={errors.strengths?.message}><Textarea rows={2} placeholder="Animals, puzzles, remembers songs" {...register("strengths")} /></FieldShell>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Add child</Button></div>
  </form></Modal>;
}
