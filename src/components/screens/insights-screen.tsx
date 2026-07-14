"use client";

import { ChevronDown, EyeOff, Info, Lightbulb, LockKeyhole, Sparkles } from "lucide-react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { generateInsights } from "@/lib/insights";
import { useAppStore } from "@/lib/store";

export function InsightsScreen({ onSaved }: { onSaved: (message: string) => void }) {
  const { state, child, actions } = useAppStore();
  const insights = generateInsights(state, child.id).filter((item) => !item.dismissed);
  return <div className="screen-stack">
    <section className="page-title-row"><div><p className="eyebrow">Your family&apos;s observations</p><h1>Possible patterns</h1><p>Simple summaries may help you notice what to watch—not what to conclude.</p></div><div className="date-filter">Past 14 days <ChevronDown size={16} /></div></section>
    <div className="safety-banner"><Info size={20} /><p><strong>Patterns are possibilities, not proof.</strong> My Child Guide never diagnoses, claims causation, or makes medical recommendations.</p></div>
    {insights.length ? <div className="insight-grid">{insights.map((insight, index) => <Card className="insight-card" key={insight.id}>
      <div className="insight-card-top"><span className={index % 2 ? "insight-orb blue" : "insight-orb teal"}><Lightbulb /></span><div><Badge tone={insight.confidence === "repeated" ? "blue" : "teal"}>{insight.confidence === "repeated" ? "Repeated observation" : "Emerging observation"}</Badge><small>{insight.dateRange}</small></div><button className="icon-button" aria-label={`Hide ${insight.title}`} onClick={() => { actions.dismissInsight(insight.id); onSaved("The possible pattern was hidden."); }}><EyeOff size={18} /></button></div>
      <h2>{insight.title}</h2><p>{insight.summary}</p>
      <details><summary>See the {insight.evidence.length} observations <ChevronDown size={16} /></summary><ul>{insight.evidence.map((item, evidenceIndex) => <li key={`${insight.id}-${evidenceIndex}`}>{item}</li>)}</ul></details>
    </Card>)}</div> : <EmptyState icon={<Sparkles />} title="No visible patterns yet" description="Keep logging only what is useful. A possible pattern appears after enough related observations." />}
    <Card className="privacy-mini"><LockKeyhole size={21} /><div><h3>Your family data stays scoped to your family</h3><p>The rules-based engine runs on authorized observations and never uses family data for advertising or model training.</p></div><Button variant="ghost">Privacy details</Button></Card>
  </div>;
}
