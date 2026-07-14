"use client";

import { useState } from "react";
import { Download, FileCheck2, FileText, FolderArchive, MoreHorizontal, Plus, Printer, Search, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Input, Modal, Switch } from "@/components/ui";
import { buildWeeklyReport } from "@/lib/reports";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/utils";

export function RecordsScreen({ openDocument, onSaved }: { openDocument: () => void; onSaved: (message: string) => void }) {
  const { state, child, actions } = useAppStore();
  const [query, setQuery] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportOptions, setReportOptions] = useState({ includeWins: true, includePatterns: true, includeGoals: true, includeLogs: true, includePrivateNotes: false });
  const documents = state.documents.filter((item) => item.childId === child.id && `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  const reports = state.reports.filter((item) => item.childId === child.id);
  const preview = buildWeeklyReport(state, child.id, reportOptions);
  const downloadDemo = (name: string) => {
    const blob = new Blob([`My Child Guide demo document\n\n${name}\n\nThis is a safe mock file for the local MVP.`], { type: "text/plain" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${name.replace(/\.pdf$/i, "")}.txt`; anchor.click(); URL.revokeObjectURL(url);
  };
  return <div className="screen-stack">
    <section className="page-title-row"><div><p className="eyebrow">Private, organized, ready when needed</p><h1>Records & reports</h1><p>Keep key documents, appointments, and parent-selected summaries in one place.</p></div><Button size="lg" onClick={openDocument}><Plus size={18} /> Add document</Button></section>
    <div className="record-stats"><Card><span className="icon-box blue"><FolderArchive /></span><div><strong>{documents.length}</strong><p>Documents</p></div></Card><Card><span className="icon-box teal"><FileCheck2 /></span><div><strong>{reports.length}</strong><p>Generated reports</p></div></Card><Card><span className="icon-box sand"><ShieldCheck /></span><div><strong>Private</strong><p>Storage by default</p></div></Card></div>
    <div className="records-layout"><main><div className="section-heading"><div><h2>Documents</h2><p>Search by name or category.</p></div><label className="search-box"><Search size={17} /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" aria-label="Search documents" /></label></div><Card className="document-list">{documents.map((document) => <article className="document-row" key={document.id}><span className="document-icon"><FileText /></span><div><h3>{document.name}</h3><p>{document.category} · {document.size} · {formatRelativeTime(document.uploadedAt)}</p></div><Badge tone={document.shared ? "teal" : "sand"}>{document.shared ? "Team access" : "Parent-only"}</Badge><button className="icon-button" onClick={() => downloadDemo(document.name)} aria-label={`Download ${document.name}`}><Download size={18} /></button><button className="icon-button" aria-label={`More options for ${document.name}`}><MoreHorizontal size={18} /></button></article>)}</Card></main><aside><Card className="report-builder"><span className="icon-box teal"><Printer /></span><p className="eyebrow">Create a summary</p><h2>Bring the right context</h2><p>Generate a clean, parent-reviewed report for appointments, therapy, school, or a handoff.</p><div className="report-types"><button onClick={() => setReportOpen(true)}>Weekly summary</button><button onClick={() => setReportOpen(true)}>Pediatrician visit</button><button onClick={() => setReportOpen(true)}>IEP meeting</button><button onClick={() => setReportOpen(true)}>Caregiver handoff</button></div></Card><Card><p className="eyebrow">Upcoming</p><h3>{state.appointments[0]?.title}</h3><p>Questions and recent observations can be included in your next report.</p></Card></aside></div>
    <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Generate weekly summary" description="Only the sections you choose will be included." size="lg"><div className="report-modal-grid"><div className="report-controls">{Object.entries({ includeWins: "Progress and wins", includePatterns: "Possible patterns", includeGoals: "Goal progress", includeLogs: "Recent logs", includePrivateNotes: "Parent-only notes" }).map(([key, label]) => <Switch key={key} checked={reportOptions[key as keyof typeof reportOptions]} onChange={(checked) => setReportOptions((current) => ({ ...current, [key]: checked }))} label={label} description={key === "includePrivateNotes" ? "Keep off for shared reports." : undefined} />)}<div className="form-actions"><Button variant="ghost" onClick={() => setReportOpen(false)}>Cancel</Button><Button onClick={() => { actions.addReport("Weekly summary", preview.sections.map((section) => section.title)); onSaved("Your parent-reviewed weekly summary is ready."); setReportOpen(false); }}>Generate report</Button></div></div><article className="report-preview"><p className="eyebrow">Print preview</p><h2>{preview.title}</h2><p>{preview.subtitle}</p>{preview.sections.map((section) => <section key={section.title}><h3>{section.title}</h3><ul>{section.items.map((item, index) => <li key={index}>{item}</li>)}</ul></section>)}<small>{preview.disclaimer}</small></article></div></Modal>
  </div>;
}
