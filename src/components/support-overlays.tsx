"use client";

import { AlertTriangle, Check, Download, Heart, MessageCircle, Phone, Printer, ShieldAlert, ShieldCheck, Sparkles, VolumeX } from "lucide-react";
import { Badge, Button, Modal } from "@/components/ui";
import { useAppStore } from "@/lib/store";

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

export function ChildGuideModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { child } = useAppStore();
  const profile = child.profile;
  const sections = [
    { key: "strengths", title: "Strengths & interests", items: [...profile.strengths, ...profile.interests] },
    { key: "communication", title: "Communication", items: profile.communication },
    { key: "sensory", title: "Sensory preferences", items: profile.sensoryPreferences },
    { key: "signals", title: "Stress signals", items: profile.stressSignals },
    { key: "strategies", title: "Helpful strategies", items: profile.helpfulStrategies },
    { key: "avoid", title: "Things to avoid", items: profile.thingsToAvoid },
  ];
  const print = () => { window.print(); onSaved("Print view opened. Choose “Save as PDF” to download."); };
  return <Modal open={open} onClose={onClose} title={`${child.preferredName}'s child guide`} description="A one-page, strengths-first support profile. Choose only what you want to share." size="full">
    <div className="guide-modal-layout"><aside className="share-controls"><p className="eyebrow">Share with</p><div className="audience-pills"><button className="selected">Caregiver</button><button>Teacher</button><button>Doctor</button><button>Family</button><button>Emergency</button></div><p className="eyebrow">Included sections</p>{sections.map((section) => <label key={section.key}><input type="checkbox" defaultChecked={profile.shareSections.includes(section.key)} /> <span>{section.title}</span></label>)}<label><input type="checkbox" defaultChecked /> <span>Food & safety</span></label><div className="share-actions"><Button onClick={print}><Printer size={17} /> Print / save PDF</Button><Button variant="secondary" onClick={print}><Download size={17} /> Download</Button></div><p className="micro-copy">Review before sharing. Generated links should be time-limited in production.</p></aside>
      <article className="one-page-guide"><header><span className="guide-mark large">MG</span><div><p>MY CHILD GUIDE</p><h1>Supporting {child.preferredName}</h1><span>A quick, strengths-first guide for caring adults</span></div></header><div className="guide-hero-note"><Heart size={19} fill="currentColor" /><p><strong>{child.preferredName} is more than a list of supports.</strong> Lead with connection, allow time, and assume communication has meaning.</p></div><div className="print-guide-grid">{sections.map((section) => <section key={section.key}><h2>{section.title}</h2><ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul></section>)}<section><h2>Food & daily living</h2><p>{profile.foodAndAllergies}</p><ul>{profile.dailyLivingNeeds.map((item) => <li key={item}>{item}</li>)}</ul></section><section className="safety-print"><h2>Safety & contacts</h2><p>{profile.safetyInformation}</p>{profile.emergencyContacts.map((contact) => <strong key={contact}>{contact}</strong>)}</section></div><footer><ShieldCheck size={16} /> Parent-reviewed · Share only with trusted people · Not a medical record</footer></article>
    </div>
  </Modal>;
}
