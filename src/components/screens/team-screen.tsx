"use client";

import { CheckCheck, ChevronDown, HandHeart, MailPlus, MessageCircle, MoreHorizontal, Plus, UsersRound } from "lucide-react";
import { Avatar, Badge, Button, Card, Select } from "@/components/ui";
import { getSharedActivity } from "@/lib/shared-activity";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/utils";
import type { PermissionKey, PermissionLevel } from "@/lib/types";

const permissionLabels: Record<PermissionKey, string> = { profile: "Child guide", logs: "Logs", plans: "Support plans", goals: "Goals", appointments: "Appointments", documents: "Documents" };

export function TeamScreen({ openInvite, openHandoff, onSaved }: { openInvite: () => void; openHandoff: () => void; onSaved: (message: string) => void }) {
  const { state, child, actions } = useAppStore();
  const handoffs = state.handoffs.filter((item) => item.childId === child.id);
  const sharedActivity = getSharedActivity(state, child.id);

  return <div className="screen-stack">
    <section className="page-title-row"><div><p className="eyebrow">Caregiver coordination</p><h1>Team</h1><p>Keep the people supporting {child.preferredName} informed, consistent, and appropriately scoped.</p></div><div className="desktop-actions"><Button variant="secondary" size="lg" onClick={openHandoff}><HandHeart size={18} /> New handoff</Button><Button size="lg" onClick={openInvite}><Plus size={18} /> Invite member</Button></div></section>
    <div className="team-grid">
      <main className="team-main"><div className="section-heading"><div><h2>Care team</h2><p>{state.team.length} people · Owner controls access</p></div><Badge tone="teal"><UsersRound size={14} /> Family-scoped</Badge></div>
        <Card className="team-list">{state.team.map((member) => <details className="team-member" key={member.id}><summary><Avatar name={member.name} /><div><h3>{member.name}</h3><p>{member.role} · {member.status === "invited" ? member.email : member.lastSeen}</p></div><Badge tone={member.status === "active" ? "teal" : "sand"}>{member.status}</Badge><ChevronDown size={18} /></summary><div className="permission-panel"><div className="permission-intro"><div><h4>Access for {member.name.split(" ")[0]}</h4><p>Changes apply only to this family and are recorded in the audit history.</p></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="permission-grid">{(Object.keys(permissionLabels) as PermissionKey[]).map((key) => <label key={key}><span>{permissionLabels[key]}</span><Select value={member.permissions[key]} disabled={member.role === "Family Owner"} onChange={(event) => { actions.setPermission(member.id, key, event.target.value as PermissionLevel); onSaved(`${permissionLabels[key]} access updated for ${member.name.split(" ")[0]}.`); }}><option value="none">No access</option><option value="view">Can view</option><option value="edit">Can edit</option></Select></label>)}</div></div></details>)}</Card>
      </main>
      <aside className="team-side"><Card className="handoff-card"><div className="side-card-top"><span className="icon-box blue"><HandHeart size={19} /></span><Badge tone="blue">Latest</Badge></div><p className="eyebrow">Daily handoff</p>{handoffs[0] && <><h3>{handoffs[0].from} → {handoffs[0].to}</h3><p>{handoffs[0].positiveMoment}</p><div className="read-receipt"><CheckCheck size={16} /> Shared with the care team</div></>}<Button className="full-button" variant="secondary" onClick={openHandoff}>Create today&apos;s handoff</Button></Card><Card><span className="icon-box sand"><MessageCircle size={19} /></span><h3>Shared activity</h3><p className="muted-copy">Shared logs and care-team handoffs, newest first.</p>{sharedActivity.length > 0 ? <ul className="mini-feed">{sharedActivity.map((item) => <li key={item.id}><span>{item.initials}</span><p><strong>{item.summary}</strong>{formatRelativeTime(item.occurredAt)}</p></li>)}</ul> : <p className="muted-copy">No shared activity yet. Shared logs and new handoffs will appear here.</p>}</Card><button className="invite-nudge" onClick={openInvite}><MailPlus size={20} /><span><strong>Invite someone new</strong>Start with role-based access</span></button></aside>
    </div>
  </div>;
}
