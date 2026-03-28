"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, Textarea, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, MapPin, MessageSquare, Sparkles } from "lucide-react";

interface Activity { id: string; type: string; note: string; createdAt: string; }
interface Lead {
  id: string; name: string; company?: string; phone: string; email?: string;
  projectType: string; location: string; estimatedValue?: number; stage: string;
  activities: Activity[];
}

// Match Prisma LeadStage enum exactly
const STAGE_OPTIONS = [
  { value: "NEW_LEAD",       label: "New Lead" },
  { value: "CONTACTED",      label: "Contacted" },
  { value: "SITE_VISIT",     label: "Site Visit" },
  { value: "QUOTATION_SENT", label: "Quotation Sent" },
  { value: "NEGOTIATION",    label: "Negotiation" },
  { value: "WON",            label: "Won" },
  { value: "LOST",           label: "Lost" },
];

function stageBadgeVariant(stage: string) {
  const map: Record<string, "slate" | "blue" | "purple" | "amber" | "green" | "red"> = {
    NEW_LEAD: "slate",
    CONTACTED: "blue",
    SITE_VISIT: "blue",
    QUOTATION_SENT: "purple",
    NEGOTIATION: "amber",
    WON: "green",
    LOST: "red",
  };
  return map[stage] ?? "slate";
}

const PROJECT_TYPES = ["Fire Alarm", "CCTV", "EPC", "Electrical", "Plumbing", "HVAC", "Other"];
const ACTIVITY_TYPES = ["Call", "Meeting", "Site Visit", "Email", "WhatsApp", "Note"];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"create" | "activity" | "siteVisit" | "aiSuggest" | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [saving, setSaving] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [form, setForm] = useState({
    name: "", company: "", phone: "", email: "", location: "",
    projectType: "Fire Alarm", estimatedValue: "", stage: "NEW_LEAD"
  });
  const [actForm, setActForm] = useState({ type: "Call", note: "" });
  const [actSummary, setActSummary] = useState("");
  const [visitForm, setVisitForm] = useState({ engineerId: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try { setLeads(await api.get<Lead[]>("/leads")); }
    catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/leads", {
        ...form,
        location: form.location || "TBD",
        estimatedValue: form.estimatedValue ? Number(form.estimatedValue) : undefined
      });
      setModal(null);
      setForm({ name: "", company: "", phone: "", email: "", location: "", projectType: "Fire Alarm", estimatedValue: "", stage: "NEW_LEAD" });
      showNotify("success", "Lead created successfully.");
      await fetchLeads();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setActSummary("");
    try {
      const res = await api.post<{ activity: Activity; summary: string }>(`/leads/${selected.id}/activities`, actForm);
      setActSummary(res.summary);
      await fetchLeads();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleSiteVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.post(`/leads/${selected.id}/site-visit`, visitForm);
      setModal(null);
      showNotify("success", "Site visit scheduled! Task auto-created for engineer.");
      await fetchLeads();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleAiSuggest = async () => {
    if (!selected) return;
    setAiLoading(true);
    setAiResult("");
    try {
      const res = await api.post<{ result: string }>("/ai/next-action", {
        context: `Lead: ${selected.name}, Company: ${selected.company}, Type: ${selected.projectType}, Stage: ${selected.stage}, Location: ${selected.location}`
      });
      setAiResult(res.result);
    } catch (e) { setAiResult("Error: " + (e as Error).message); }
    finally { setAiLoading(false); }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Leads"
          subtitle="CRM pipeline — New Lead → Site Visit → Quotation → Won"
          action={<Btn onClick={() => setModal("create")}><Plus size={15} /> New Lead</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Name / Company", "Project Type", "Location", "Est. Value", "Stage", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">No leads yet. Add your first prospect.</td></tr>
                ) : leads.map(lead => (
                  <tr key={lead.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 text-sm">{lead.name}</p>
                      {lead.company && <p className="text-xs text-slate-400">{lead.company}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{lead.projectType}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{lead.location || "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {lead.estimatedValue ? `₹${(lead.estimatedValue / 100000).toFixed(1)}L` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={stageBadgeVariant(lead.stage)}>
                        {STAGE_OPTIONS.find(s => s.value === lead.stage)?.label ?? lead.stage}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Btn size="sm" variant="ghost" onClick={() => { setSelected(lead); setActForm({ type: "Call", note: "" }); setActSummary(""); setModal("activity"); }}>
                          <MessageSquare size={13} /> Log
                        </Btn>
                        {lead.stage !== "WON" && lead.stage !== "LOST" && (
                          <Btn size="sm" variant="ghost" onClick={() => { setSelected(lead); setVisitForm({ engineerId: "" }); setModal("siteVisit"); }}>
                            <MapPin size={13} /> Visit
                          </Btn>
                        )}
                        <Btn size="sm" variant="ghost" onClick={() => { setSelected(lead); setAiResult(""); setModal("aiSuggest"); }}>
                          <Sparkles size={13} /> AI
                        </Btn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Lead */}
        <Modal open={modal === "create"} onClose={() => setModal(null)} title="New Lead">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Asha Singh" />
              <Input label="Company" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Skyline Towers" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Phone" required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="asha@skyline.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Location / City" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Mumbai" />
              <Input label="Estimated Value (₹)" type="number" value={form.estimatedValue} onChange={e => setForm(f => ({ ...f, estimatedValue: e.target.value }))} placeholder="1250000" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Project Type" required value={form.projectType} onChange={e => setForm(f => ({ ...f, projectType: e.target.value }))}>
                {PROJECT_TYPES.map(t => <option key={t}>{t}</option>)}
              </Select>
              <Select label="Stage" value={form.stage} onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}>
                {STAGE_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </div>
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Create Lead" />
          </form>
        </Modal>

        {/* Log Activity */}
        <Modal open={modal === "activity"} onClose={() => setModal(null)} title={`Log Activity — ${selected?.name}`}>
          <form onSubmit={handleLogActivity} className="space-y-4">
            <Select label="Activity Type" value={actForm.type} onChange={e => setActForm(f => ({ ...f, type: e.target.value }))}>
              {ACTIVITY_TYPES.map(t => <option key={t}>{t}</option>)}
            </Select>
            <Textarea label="Notes *" value={actForm.note} onChange={e => setActForm(f => ({ ...f, note: e.target.value }))} placeholder="Discussed fire alarm scope. Client wants EN54 certified detectors..." required />
            {actSummary && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1"><Sparkles size={11} /> AI Summary</p>
                <p className="text-sm text-blue-800">{actSummary}</p>
              </div>
            )}
            <FormActions onCancel={() => { setModal(null); setActSummary(""); }} saving={saving} label="Save Activity" />
          </form>
        </Modal>

        {/* Site Visit */}
        <Modal open={modal === "siteVisit"} onClose={() => setModal(null)} title={`Schedule Site Visit — ${selected?.name}`} size="sm">
          <form onSubmit={handleSiteVisit} className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
              Stage will update to <strong>Site Visit</strong> and a task will be auto-created for the engineer.
            </div>
            <Input label="Engineer User ID (optional)" value={visitForm.engineerId} onChange={e => setVisitForm({ engineerId: e.target.value })} placeholder="Leave blank to assign later" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Schedule Visit" />
          </form>
        </Modal>

        {/* AI Suggest */}
        <Modal open={modal === "aiSuggest"} onClose={() => setModal(null)} title={`AI Next Action — ${selected?.name}`} size="sm">
          <div className="space-y-4">
            <p className="text-sm text-slate-600">AI will analyse this lead's context and suggest the best next move.</p>
            {aiResult && (
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-blue-700 mb-2 flex items-center gap-1"><Sparkles size={12} /> Recommended Action</p>
                <p className="text-sm text-slate-800 leading-relaxed">{aiResult}</p>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <Btn variant="secondary" onClick={() => setModal(null)}>Close</Btn>
              <Btn onClick={handleAiSuggest} disabled={aiLoading}>
                <Sparkles size={14} /> {aiLoading ? "Thinking…" : "Get Suggestion"}
              </Btn>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
