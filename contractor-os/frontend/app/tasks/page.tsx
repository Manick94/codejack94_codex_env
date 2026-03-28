"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, CheckSquare } from "lucide-react";

interface Lead { id: string; name: string; }
interface Project { id: string; name: string; }
interface User { id: string; name: string; email: string; }
interface Task {
  id: string; title: string; status: string; assignedTo?: string;
  lead?: Lead; project?: Project; assignee?: User; createdAt: string;
}

// Match Prisma TaskStatus enum exactly
const STATUS_OPTIONS = [
  { value: "TODO",        label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE",        label: "Done" },
];

function statusBadgeVariant(status: string) {
  const map: Record<string, "slate" | "blue" | "green"> = {
    TODO: "slate",
    IN_PROGRESS: "blue",
    DONE: "green",
  };
  return map[status] ?? "slate";
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ title: "", assignedTo: "", leadId: "", projectId: "", status: "TODO" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, l, p] = await Promise.all([
        api.get<Task[]>("/tasks"),
        api.get<Lead[]>("/leads"),
        api.get<Project[]>("/projects")
      ]);
      setTasks(t); setLeads(l); setProjects(p);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/tasks", {
        ...form,
        leadId: form.leadId || undefined,
        projectId: form.projectId || undefined,
        assignedTo: form.assignedTo || undefined,
      });
      setShowCreate(false);
      setForm({ title: "", assignedTo: "", leadId: "", projectId: "", status: "TODO" });
      showNotify("success", "Task created.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const autoTasks = tasks.filter(t => t.lead && !t.project);

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Tasks"
          subtitle="Work assignments — includes tasks auto-created by the automation engine"
          action={<Btn onClick={() => setShowCreate(true)}><Plus size={15} /> New Task</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="space-y-4">
            {autoTasks.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700 flex items-center gap-2">
                <CheckSquare size={15} />
                <span><strong>{autoTasks.length} task(s)</strong> were auto-created by the automation engine (site visit triggers).</span>
              </div>
            )}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {["Title", "Lead", "Project", "Assigned To", "Status", "Created"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tasks.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">No tasks yet.</td></tr>
                  ) : tasks.map(t => (
                    <tr key={t.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-sm text-slate-900">{t.title}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{t.lead?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{t.project?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{t.assignee?.name ?? "Unassigned"}</td>
                      <td className="px-4 py-3">
                        <Badge variant={statusBadgeVariant(t.status)}>
                          {STATUS_OPTIONS.find(s => s.value === t.status)?.label ?? t.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">{new Date(t.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Task">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Task Title" required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Perform site survey — Gate C area" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Link to Lead</label>
                <select value={form.leadId} onChange={e => setForm(f => ({ ...f, leadId: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">None</option>
                  {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Link to Project</label>
                <select value={form.projectId} onChange={e => setForm(f => ({ ...f, projectId: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">None</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Assign To (User ID)" value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))} placeholder="Optional — user ID" />
              <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </div>
            <FormActions onCancel={() => setShowCreate(false)} saving={saving} label="Create Task" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
