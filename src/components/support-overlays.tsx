"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { AlertTriangle, Check, ClipboardCopy, Heart, MessageCircle, Pencil, Phone, Printer, ShieldAlert, ShieldCheck, Sparkles, VolumeX } from "lucide-react";
import { Badge, Button, FieldShell, Modal, Textarea } from "@/components/ui";
import { useAppStore } from "@/lib/store";
import { childGuideSchema } from "@/lib/validation";

const splitLines = (value: string) => value.split(/\n|,/).map((item) => item.trim()).filter(Boolean);
const joinLines = (items: string[]) => items.join("\n");
type GuideValues = z.infer<typeof childGuideSchema>;

export function SupportNowModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, child } = useAppStore();
  const plan = state.supportPlans.find((item) => item.childId === child.id);
  if (!plan) return null;
  return <Modal open={open} onClose={onClose} title={`Support ${child.preferredName} right now`} description="A calm, personalized reference for the adult who is here." size="full">
    <div className="support-modal-content">
      <div className="danger-guidance"><AlertTriangle size={21} /><p><strong>If anyone is in immediate physical danger, contact local emergency services.</strong> This plan does not provide emergency treatment or crisis counseling.</p></div>
      <div className="support-top-grid"><section className="support-section primary"><span className="support-section-icon"><MessageCircle /></span><div><p className="eyebrow">Start here</p><h2>Communicate simply</h2><ul>{plan.communicationPreferences.map((item) => <li key={item}><Check size={16} /> {item}</li>)}</ul><div className="phrase-box"><span>Helpful phrases</span>{plan.helpfulPhrases.map((phrase) => <button key={phrase}>“{phrase}”</button>)}</div></div></section><section className="support-section"><span className="support-section-icon rose"><Heart /></span><div><p className="eyebrow">Early signs</p><h2>Overwhelm may be building when…</h2><ul>{plan.earlySigns.map((item) => <li key={item}><span className="dot" /> {item}</li>)}</ul></div></section></div>
      <div className="support-grid"><section className="support-section"><span className="support-section-icon teal"><Sparkles /></span><div><p className="eyebrow">What may help</p><h2>Sensory tools & activities</h2><div className="support-pills">{[...plan.sensoryTools, ...plan.regulationActivities].map((item) => <span key={item}>{item}</span>)}</div></div></section><section className="support-section"><span className="support-section-icon sand"><VolumeX /></span><div><p className="eyebrow">Please avoid</p><h2>Reduce extra demand</h2><ul>{plan.avoid.map((item) => <li key={item}><span className="minus">—</span> {item}</li>)}</ul></div></section><section className="support-section"><span className="support-section-icon blue"><ShieldCheck /></span><div><p className="eyebrow">Preferred safe space</p><h2>Quiet, low-demand area</h2><p>{plan.safeSpace}</p></div></section><section className="support-section"><span className="support-section-icon rose"><ShieldAlert /></span><div><p className="eyebrow">Safety instructions</p><h2>If {child.preferredName} moves toward an exit</h2><ul>{plan.safetyInstructions.map((item) => <li key={item}><Check size={16} /> {item}</li>)}</ul></div></section></div>
      <section className="emergency-contacts"><Phone size={21} /><div><p className="eyebrow">Family contacts</p><div>{plan.emergencyContacts.map((contact) => <a key={contact} href={`tel:${contact.replace(/[^\d+]/g, "")}`}>{contact}</a>)}</div></div><Badge tone="teal">Saved for offline use</Badge></section>
    </div>
  </Modal>;
}

export function ChildGuideEditModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { child, actions } = useAppStore();
  const profile = child.profile;
  const { register, handleSubmit, formState: { errors } } = useForm<GuideValues>({
    resolver: zodResolver(childGuideSchema),
    values: {
      strengths: joinLines(profile.strengths), interests: joinLines(profile.interests), communication: joinLines(profile.communication), sensoryPreferences: joinLines(profile.sensoryPreferences), stressSignals: joinLines(profile.stressSignals), helpfulStrategies: joinLines(profile.helpfulStrategies), thingsToAvoid: joinLines(profile.thingsToAvoid), dailyLivingNeeds: joinLines(profile.dailyLivingNeeds), foodAndAllergies: profile.foodAndAllergies, safetyInformation: profile.safetyInformation, emergencyContacts: joinLines(profile.emergencyContacts),
    },
  });
  const save = (values: GuideValues) => {
    actions.updateChildGuide(child.id, { ...profile, strengths: splitLines(values.strengths), interests: splitLines(values.interests), communication: splitLines(values.communication), sensoryPreferences: splitLines(values.sensoryPreferences), stressSignals: splitLines(values.stressSignals), helpfulStrategies: splitLines(values.helpfulStrategies), thingsToAvoid: splitLines(values.thingsToAvoid), dailyLivingNeeds: splitLines(values.dailyLivingNeeds), foodAndAllergies: values.foodAndAllergies, safetyInformation: values.safetyInformation, emergencyContacts: splitLines(values.emergencyContacts) });
    onSaved(`${child.preferredName}'s guide was saved for your family.`); onClose();
  };
  return <Modal open={open} onClose={onClose} title={`Edit ${child.preferredName}'s guide`} description="Use one short item per line. Keep the details that help an adult connect and respond consistently." size="lg"><form onSubmit={handleSubmit(save)} className="form-stack">
    <div className="form-row"><FieldShell label="Strengths" hint="One per line" error={errors.strengths?.message}><Textarea rows={3} {...register("strengths")} /></FieldShell><FieldShell label="Interests" hint="One per line" error={errors.interests?.message}><Textarea rows={3} {...register("interests")} /></FieldShell></div>
    <FieldShell label="Communication" hint="How this child shares needs and choices" error={errors.communication?.message}><Textarea rows={3} {...register("communication")} /></FieldShell>
    <div className="form-row"><FieldShell label="Sensory preferences" hint="One per line" error={errors.sensoryPreferences?.message}><Textarea rows={3} {...register("sensoryPreferences")} /></FieldShell><FieldShell label="Stress signals" hint="One per line" error={errors.stressSignals?.message}><Textarea rows={3} {...register("stressSignals")} /></FieldShell></div>
    <div className="form-row"><FieldShell label="Helpful strategies" hint="One per line" error={errors.helpfulStrategies?.message}><Textarea rows={3} {...register("helpfulStrategies")} /></FieldShell><FieldShell label="Things to avoid" hint="One per line" error={errors.thingsToAvoid?.message}><Textarea rows={3} {...register("thingsToAvoid")} /></FieldShell></div>
    <div className="form-row"><FieldShell label="Food & daily living" hint="Allergies, routines, or support needs" error={errors.foodAndAllergies?.message}><Textarea rows={3} {...register("foodAndAllergies")} /></FieldShell><FieldShell label="Daily living needs" hint="One per line" error={errors.dailyLivingNeeds?.message}><Textarea rows={3} {...register("dailyLivingNeeds")} /></FieldShell></div>
    <FieldShell label="Safety information" hint="Clear, factual, and parent-reviewed" error={errors.safetyInformation?.message}><Textarea rows={3} {...register("safetyInformation")} /></FieldShell>
    <FieldShell label="Family contacts" hint="One contact per line" error={errors.emergencyContacts?.message}><Textarea rows={3} {...register("emergencyContacts")} /></FieldShell>
    <div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Save guide</Button></div>
  </form></Modal>;
}

export function ChildGuideModal({ open, onClose, onSaved, onEdit }: { open: boolean; onClose: () => void; onSaved: (message: string) => void; onEdit: () => void }) {
  const { child, actions } = useAppStore();
  const [audience, setAudience] = useState("Caregiver");
  const profile = child.profile;
  const sections = [
    { key: "strengths", title: "Strengths & interests", items: [...profile.strengths, ...profile.interests] },
    { key: "communication", title: "Communication", items: profile.communication },
    { key: "sensory", title: "Sensory preferences", items: profile.sensoryPreferences },
    { key: "signals", title: "Stress signals", items: profile.stressSignals },
    { key: "strategies", title: "Helpful strategies", items: profile.helpfulStrategies },
    { key: "avoid", title: "Things to avoid", items: profile.thingsToAvoid },
  ];
  const includedSections = sections.filter((section) => profile.shareSections.includes(section.key));
  const includeFoodSafety = profile.shareSections.includes("foodSafety");
  const toggleSection = (key: string) => {
    const shareSections = profile.shareSections.includes(key) ? profile.shareSections.filter((item) => item !== key) : [...profile.shareSections, key];
    actions.updateChildGuide(child.id, { ...profile, shareSections });
    onSaved("Guide sections saved.");
  };
  const text = [`Supporting ${child.preferredName}`, `Prepared for: ${audience}`, ...includedSections.map((section) => `${section.title}\n${section.items.map((item) => `• ${item}`).join("\n")}`), includeFoodSafety ? `Food & daily living\n${profile.foodAndAllergies}\n${profile.dailyLivingNeeds.map((item) => `• ${item}`).join("\n")}\n\nSafety & contacts\n${profile.safetyInformation}\n${profile.emergencyContacts.join("\n")}` : ""].filter(Boolean).join("\n\n");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); onSaved("Guide summary copied. Review it before sharing."); }
    catch { onSaved("Your browser blocked copying. Use Print / save PDF instead."); }
  };
  const print = () => { window.print(); onSaved("Print view opened. Choose ‘Save as PDF’ to download."); };
  return <Modal open={open} onClose={onClose} title={`${child.preferredName}'s child guide`} description="Choose exactly what appears in the parent-reviewed copy." size="full">
    <div className="guide-modal-layout"><aside className="share-controls"><p className="eyebrow">Prepare for</p><div className="audience-pills">{["Caregiver", "Teacher", "Doctor", "Family", "Emergency"].map((item) => <button key={item} className={audience === item ? "selected" : ""} onClick={() => setAudience(item)}>{item}</button>)}</div><p className="eyebrow">Included sections</p>{sections.map((section) => <label key={section.key}><input type="checkbox" checked={profile.shareSections.includes(section.key)} onChange={() => toggleSection(section.key)} /> <span>{section.title}</span></label>)}<label><input type="checkbox" checked={includeFoodSafety} onChange={() => toggleSection("foodSafety")} /> <span>Food & safety</span></label><div className="share-actions"><Button onClick={print}><Printer size={17} /> Print / save PDF</Button><Button variant="secondary" onClick={() => void copy()}><ClipboardCopy size={17} /> Copy summary</Button><Button variant="ghost" onClick={onEdit}><Pencil size={17} /> Edit guide</Button></div><p className="micro-copy">Review before sharing. This tool prepares a copy; it does not send a link or email.</p></aside>
      <article className="one-page-guide"><header><span className="guide-mark large">MG</span><div><p>MY CHILD GUIDE</p><h1>Supporting {child.preferredName}</h1><span>Prepared for {audience.toLocaleLowerCase()} · Parent reviewed</span></div></header><div className="guide-hero-note"><Heart size={19} fill="currentColor" /><p><strong>{child.preferredName} is more than a list of supports.</strong> Lead with connection, allow time, and assume communication has meaning.</p></div><div className="print-guide-grid">{includedSections.map((section) => <section key={section.key}><h2>{section.title}</h2>{section.items.length > 0 ? <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul> : <p>Not added yet.</p>}</section>)}{includeFoodSafety && <><section><h2>Food & daily living</h2><p>{profile.foodAndAllergies || "Not added yet."}</p><ul>{profile.dailyLivingNeeds.map((item) => <li key={item}>{item}</li>)}</ul></section><section className="safety-print"><h2>Safety & contacts</h2><p>{profile.safetyInformation || "Not added yet."}</p>{profile.emergencyContacts.map((contact) => <strong key={contact}>{contact}</strong>)}</section></>}</div><footer><ShieldCheck size={16} /> Parent-reviewed · Share only with trusted people · Not a medical record</footer></article>
    </div>
  </Modal>;
}
