"use client";

import { format } from "date-fns";
import { Apple, BatteryMedium, BedDouble, BookOpenCheck, Brain, CircleEllipsis, Droplets, GraduationCap, HeartPulse, MessageSquareText, Plus, RefreshCw, ShieldPlus, Sparkles, Waves } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { useAppStore } from "@/lib/store";
import type { LogCategory } from "@/lib/types";

const iconMap: Record<LogCategory, React.ReactNode> = {
  Sleep: <BedDouble />, "Food & hydration": <Apple />, Bathroom: <Droplets />, Medication: <HeartPulse />, Mood: <Brain />, Energy: <BatteryMedium />, "Sensory load": <Waves />, Communication: <MessageSquareText />, Transition: <RefreshCw />, School: <GraduationCap />, Therapy: <ShieldPlus />, "New skill or win": <Sparkles />, "Challenging moment": <CircleEllipsis />, "General note": <BookOpenCheck />,
};

export function LogScreen({ openQuickLog, openEvent }: { openQuickLog: () => void; openEvent: () => void }) {
  const { state, child } = useAppStore();
  const logs = state.logs.filter((item) => item.childId === child.id);
  const events = state.events.filter((item) => item.childId === child.id);
  const categories = Object.keys(iconMap) as LogCategory[];
  return <div className="screen-stack">
    <section className="page-title-row"><div><p className="eyebrow">Small notes, useful context</p><h1>Log</h1><p>Capture only what feels useful. Most logs take about ten seconds.</p></div><Button size="lg" onClick={openQuickLog}><Plus size={18} /> Quick log</Button></section>
    <Card className="log-start-card"><div className="log-start-copy"><span className="icon-box teal"><Sparkles size={21} /></span><div><h2>What would you like to remember?</h2><p>Tap a category to open a quick log.</p></div></div><div className="log-category-grid">{categories.map((category) => <button key={category} onClick={category === "Challenging moment" ? openEvent : openQuickLog}><span>{iconMap[category]}</span>{category}</button>)}</div></Card>
    <div className="section-heading"><div><h2>Recent activity</h2><p>Shared and private notes are labeled clearly.</p></div><Badge tone="blue">{logs.length + events.length} observations</Badge></div>
    <Card className="activity-list">
      {logs.map((log) => <article className="activity-row" key={log.id}><span className="activity-icon">{iconMap[log.category]}</span><div><div className="activity-title"><h3>{log.category}</h3><Badge tone={log.shared ? "teal" : "sand"}>{log.shared ? "Shared" : "Parent-only"}</Badge></div><p><strong>{log.value}</strong>{log.note ? ` · ${log.note}` : ""}</p><small>{format(new Date(log.occurredAt), "MMM d · h:mm a")} · {log.caregiver}</small></div></article>)}
      {events.map((event) => <article className="activity-row" key={event.id}><span className="activity-icon"><CircleEllipsis /></span><div><div className="activity-title"><h3>Challenging moment</h3><Badge tone="blue">Supportive observation</Badge></div><p><strong>Possible need:</strong> {event.need} · <strong>What helped:</strong> {event.helped}</p><small>{format(new Date(event.occurredAt), "MMM d · h:mm a")} · {event.caregiver}</small></div></article>)}
    </Card>
  </div>;
}
