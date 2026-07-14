"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, LockKeyhole, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Button, FieldShell, Input, Progress, Textarea } from "@/components/ui";
import { useAppStore } from "@/lib/store";
import { childSchema, onboardingAccountSchema } from "@/lib/validation";

const priorities = ["Communication", "Transitions", "Sleep", "Toileting", "Eating", "Sensory regulation", "School", "Daily living", "Safety", "Caregiver coordination"];

export function WelcomeScreen({ onDemo, onCreate, interactive = true }: { onDemo: () => void; onCreate: () => void; interactive?: boolean }) {
  return <main className="welcome-screen">
    <section className="welcome-brand-panel"><div className="brand-lockup light"><span className="brand-symbol"><Heart size={18} fill="currentColor" /></span><span><strong>My Child Guide</strong><small>Family support, made clearer</small></span></div><div className="welcome-quote"><Sparkles size={25} /><blockquote>“We don’t track autism.<br />We help you understand and<br />support your child.”</blockquote><p>A calm, private place to notice what helps, keep caregivers consistent, and celebrate progress.</p></div><div className="welcome-trust"><span><LockKeyhole size={16} /> Private by design</span><span><ShieldCheck size={16} /> Parent-controlled sharing</span></div></section>
    <section className="welcome-action-panel"><div className="welcome-copy"><span className="welcome-kicker">Support starts with understanding</span><h1>More clarity.<br /><em>Less to carry.</em></h1><p>Bring daily notes, routines, goals, and the people supporting your child into one reassuring guide.</p></div><div className="welcome-benefits"><div><span><Check /></span><p><strong>Notice what appears to help</strong>See possible patterns without judgment or diagnostic claims.</p></div><div><span><Check /></span><p><strong>Stay consistent across caregivers</strong>Share only the supports each trusted person needs.</p></div><div><span><Check /></span><p><strong>Be ready for important conversations</strong>Prepare clear summaries for school, therapy, or appointments.</p></div></div><div className="welcome-actions"><Button size="lg" disabled={!interactive} onClick={onCreate}>Create parent account <ArrowRight size={18} /></Button><Button size="lg" variant="secondary" disabled={!interactive} onClick={onDemo}>Explore the demo</Button><small>Demo mode uses fictional people and stays on this device.</small></div><div className="welcome-footer-note"><UsersRound size={18} /><p>Built for parents and caregivers of autistic children, with neuroaffirming language and flexible support needs.</p></div></section>
  </main>;
}

interface OnboardingData { name: string; email: string; password: string; preferredName: string; birthdate: string; pronouns: string; strengths: string; priorities: string[]; routine: string }
const initial: OnboardingData = { name: "", email: "", password: "", preferredName: "", birthdate: "", pronouns: "", strengths: "", priorities: [], routine: "Morning" };

export function OnboardingFlow({ onComplete, onBack }: { onComplete: () => void; onBack: () => void }) {
  const { actions } = useAppStore();
  const [step, setStep] = useState(1); const [data, setData] = useState(initial); const [error, setError] = useState("");
  const update = (key: keyof OnboardingData, value: string | string[]) => setData((current) => ({ ...current, [key]: value }));
  const next = () => {
    setError("");
    if (step === 2) { const parsed = onboardingAccountSchema.safeParse({ name: data.name, email: data.email, password: data.password }); if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your account details."); return; } }
    if (step === 3) { const parsed = childSchema.safeParse({ preferredName: data.preferredName, birthdate: data.birthdate, pronouns: data.pronouns, strengths: data.strengths }); if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your child's details."); return; } }
    if (step < 5) setStep((current) => current + 1);
    else {
      actions.setAccount(data.name);
      actions.addChild({ preferredName: data.preferredName, birthdate: data.birthdate, pronouns: data.pronouns, strengths: data.strengths });
      actions.addRoutine({ title: `${data.routine} routine`, timeLabel: data.routine === "Morning" ? "7:30 AM" : "7:30 PM", steps: data.routine === "Morning" ? "Get dressed\nEat breakfast\nBrush teeth\nShoes and bag" : "Pajamas\nBathroom\nChoose a book\nLights low", preferredNext: "Choose a favorite activity" });
      onComplete();
    }
  };
  return <main className="onboarding-screen"><header><button className="brand-lockup" onClick={onBack}><span className="brand-symbol"><Heart size={18} fill="currentColor" /></span><span><strong>My Child Guide</strong><small>Family support, made clearer</small></span></button><span>Step {step} of 5</span></header><div className="onboarding-progress"><Progress value={step * 20} /></div><section className="onboarding-card">
    {step === 1 && <div className="onboarding-intro"><span className="onboarding-icon"><Heart fill="currentColor" /></span><p className="eyebrow">Welcome</p><h1>A guide built around your child—not a diagnosis.</h1><p>We’ll start with the essentials, then help you create one useful support. You can skip and change almost everything later.</p><ul><li><Check /> Learn what appears to support your child</li><li><Check /> Keep trusted caregivers consistent</li><li><Check /> Celebrate strengths, effort, and progress</li></ul></div>}
    {step === 2 && <div><p className="eyebrow">Your account</p><h1>Create the parent account</h1><p>This local MVP stores the onboarding demo on this device. Supabase email authentication is ready to connect.</p><div className="form-stack"><FieldShell label="Your name"><Input value={data.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" /></FieldShell><FieldShell label="Email"><Input type="email" value={data.email} onChange={(event) => update("email", event.target.value)} autoComplete="email" /></FieldShell><FieldShell label="Password" hint="At least 8 characters"><Input type="password" value={data.password} onChange={(event) => update("password", event.target.value)} autoComplete="new-password" /></FieldShell></div></div>}
    {step === 3 && <div><p className="eyebrow">Your child</p><h1>Tell us only what feels useful.</h1><p>A formal diagnosis is never required.</p><div className="form-stack"><FieldShell label="Preferred name"><Input value={data.preferredName} onChange={(event) => update("preferredName", event.target.value)} /></FieldShell><div className="form-row"><FieldShell label="Birthdate or approximate date"><Input type="date" value={data.birthdate} onChange={(event) => update("birthdate", event.target.value)} /></FieldShell><FieldShell label="Pronouns" hint="Optional"><Input value={data.pronouns} onChange={(event) => update("pronouns", event.target.value)} placeholder="they/them" /></FieldShell></div><FieldShell label="Strengths and interests" hint="Separate with commas"><Textarea rows={3} value={data.strengths} onChange={(event) => update("strengths", event.target.value)} placeholder="Animals, maps, water play" /></FieldShell></div></div>}
    {step === 4 && <div><p className="eyebrow">Immediate priorities</p><h1>What would make daily life feel a little easier?</h1><p>Choose as many as you like. This only shapes the starting view.</p><div className="priority-grid">{priorities.map((priority) => <button key={priority} className={data.priorities.includes(priority) ? "selected" : ""} onClick={() => update("priorities", data.priorities.includes(priority) ? data.priorities.filter((item) => item !== priority) : [...data.priorities, priority])}>{data.priorities.includes(priority) && <Check size={16} />}{priority}</button>)}</div></div>}
    {step === 5 && <div><p className="eyebrow">First support</p><h1>Start with one familiar routine.</h1><p>We’ll create a simple visual version you can personalize.</p><div className="routine-choice"><button className={data.routine === "Morning" ? "selected" : ""} onClick={() => update("routine", "Morning")}><span>☀</span><strong>Morning routine</strong><small>Getting dressed, breakfast, teeth, leaving</small></button><button className={data.routine === "Bedtime" ? "selected" : ""} onClick={() => update("routine", "Bedtime")}><span>☾</span><strong>Bedtime routine</strong><small>Pajamas, bathroom, books, lights low</small></button></div></div>}
    {error && <p className="onboarding-error" role="alert">{error}</p>}
    <footer>{step > 1 ? <Button variant="ghost" onClick={() => setStep((current) => current - 1)}><ArrowLeft size={17} /> Back</Button> : <Button variant="ghost" onClick={onBack}><ArrowLeft size={17} /> Back</Button>}<Button size="lg" onClick={next}>{step === 5 ? "Open my guide" : "Continue"} <ArrowRight size={17} /></Button></footer>
  </section><p className="onboarding-trust"><LockKeyhole size={15} /> Your family controls what is shared and with whom.</p></main>;
}
