"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, CheckCircle, PlusCircle } from "lucide-react";

interface Client { id: string; companyName: string; }
interface Milestone { id: string; name: string; completedAt?: string; dueDate?: string; }
interface Project {
  id: string; name: string; stage: string; engineerId?: string;
  client?: Client; milestones?: Milestone[]; createdAt: string;
}

// Match Prisma ProjectStage enum exactly
const STAGE_OPTIONS = [
  { value: "DESIGN",       label: "Design" },
  { value: "QUOTATION",    label: "Quotation" },
  { value: "APPROVAL",     label: "Approval" },
  { value: "PROCUREMENT",  label: "Procurement" },
  { value: "INSTALLATION", label: "Installation" },
  { value: "TESTING",      label: "Testing" },
  { value: "COMPLETED",    label: "Completed" },
];

function stageBadgeVariant(stage: string) {
  const map: Record<string, "slate" | "amber" | "blue" | "orange" | "purple" | "green"> = {
    DESIGN: "slate",
    QUOTATION: "blue",
    APPROVAL: "amber",
    PROCUREMENT: "orange",
    INSTALLATION: "blue",
    TESTING: "purple",
    COMPLETED: "green",
  };
  return map[stage] ?? "slate";
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"create" | "addMilestone" | "completeMilestone" | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", clientId: "", stage: "DESIGN", engineerId: "" });
  const [msForm, setMsForm] = useState({ name: "", dueDate: "" });
  const [completeForm, setCompleteForm] = useState({ milestoneId: "", milestone: "", amount: "", clientId: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([api.get<Project[]>("/projects"), api.get<Client[]>("/clients")]);
      setProjects(p); setClients(c);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/projects", { ...form, engineerId: form.engineerId || undefined });
      setModal(null);
      setForm({ name: "", clientId: "", stage: "DESIGN", engineerId: "" });
      showNotify("success", "Project created.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.post(`/projects/${selected.id}/milestones`, { name: msForm.name, dueDate: msForm.dueDate || undefined });
      setModal(null);
      setMsForm({ name: "", dueDate: "" });
      showNotify("success", "Milestone added.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleCompleteMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.post(`/projects/${selected.id}/milestones/${completeForm.milestoneId}/complete`, {
        milestone: completeForm.milestone,
        amount: Number(completeForm.amount),
        clientId: completeForm.clientId || selected.client?.id,
      });
      setModal(null);
      showNotify("success", "Milestone completed! Invoice auto-created with 18% GST via automation.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Projects"
          subtitle="Track milestones, stages, and engineer assignments"
          action={<Btn onClick={() => setModal("create")}><Plus size={15} /> New Project</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Project Name", "Client", "Stage", "Milestones", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">No projects yet.</td></tr>
                ) : projects.map(p => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-sm text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{p.client?.companyName ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={stageBadgeVariant(p.stage)}>
                        {STAGE_OPTIONS.find(s => s.value === p.stage)?.label ?? p.stage}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {(p.milestones ?? []).length} total, {(p.milestones ?? []).filter(m => m.completedAt).length} done
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Btn size="sm" variant="ghost" onClick={() => { setSelected(p); setMsForm({ name: "", dueDate: "" }); setModal("addMilestone"); }}>
                          <PlusCircle size={13} /> Milestone
                        </Btn>
                        {(p.milestones ?? []).filter(m => !m.completedAt).length > 0 && (
                          <Btn size="sm" variant="ghost" onClick={() => {
                            setSelected(p);
                            const pending = (p.milestones ?? []).filter(m => !m.completedAt)[0];
                            setCompleteForm({ milestoneId: pending?.id ?? "", milestone: pending?.name ?? "", amount: "", clientId: p.client?.id ?? "" });
                            setModal("completeMilestone");
                          }}>
                            <CheckCircle size={13} /> Complete
                          </Btn>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Project */}
        <Modal open={modal === "create"} onClose={() => setModal(null)} title="New Project">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Project Name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Shree Mall — Fire Alarm System" />
            <Select label="Client" required value={form.clientId} onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}>
              <option value="">Select client…</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Stage" value={form.stage} onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}>
                {STAGE_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
              <Input label="Engineer User ID (optional)" value={form.engineerId} onChange={e => setForm(f => ({ ...f, engineerId: e.target.value }))} />
            </div>
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Create Project" />
          </form>
        </Modal>

        {/* Add Milestone */}
        <Modal open={modal === "addMilestone"} onClose={() => setModal(null)} title={`Add Milestone — ${selected?.name}`} size="sm">
          <form onSubmit={handleAddMilestone} className="space-y-4">
            <Input label="Milestone Name" required value={msForm.name} onChange={e => setMsForm(f => ({ ...f, name: e.target.value }))} placeholder="Installation Complete" />
            <Input label="Due Date" type="date" value={msForm.dueDate} onChange={e => setMsForm(f => ({ ...f, dueDate: e.target.value }))} />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Add Milestone" />
          </form>
        </Modal>

        {/* Complete Milestone → auto-creates invoice */}
        <Modal open={modal === "completeMilestone"} onClose={() => setModal(null)} title={`Complete Milestone — ${selected?.name}`} size="sm">
          <form onSubmit={handleCompleteMilestone} className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
              Completing this milestone will automatically generate an invoice with 18% GST via the automation engine.
            </div>
            <Select label="Milestone" required value={completeForm.milestoneId} onChange={e => {
              const ms = (selected?.milestones ?? []).find(m => m.id === e.target.value);
              setCompleteForm(f => ({ ...f, milestoneId: e.target.value, milestone: ms?.name ?? "" }));
            }}>
              <option value="">Select milestone…</option>
              {(selected?.milestones ?? []).filter(m => !m.completedAt).map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
            <Input label="Billing Amount (₹, excl. GST)" required type="number" value={completeForm.amount} onChange={e => setCompleteForm(f => ({ ...f, amount: e.target.value }))} placeholder="500000" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Complete & Raise Invoice" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
