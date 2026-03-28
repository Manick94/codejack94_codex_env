"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Textarea, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { Plus, Building2 } from "lucide-react";

interface Client {
  id: string; companyName: string; contactPerson: string; phone: string;
  email?: string; address?: string;
  projects?: unknown[]; quotations?: unknown[]; payments?: unknown[];
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ companyName: "", contactPerson: "", phone: "", email: "", address: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try { setClients(await api.get<Client[]>("/clients")); }
    catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/clients", form);
      setShowCreate(false);
      setForm({ companyName: "", contactPerson: "", phone: "", email: "", address: "" });
      showNotify("success", "Client created successfully.");
      await fetchClients();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Clients"
          subtitle="Company directory with project and payment history"
          action={<Btn onClick={() => setShowCreate(true)}><Plus size={15} /> New Client</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Company", "Contact Person", "Phone", "Email", "Projects", "Quotations"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm"><Building2 className="mx-auto mb-2 opacity-30" size={32} />No clients yet. Add your first client.</td></tr>
                ) : clients.map(c => (
                  <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 text-sm">{c.companyName}</p>
                      {c.address && <p className="text-xs text-slate-400 truncate max-w-48">{c.address}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{c.contactPerson}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{c.phone}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{c.email || "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{(c.projects ?? []).length}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{(c.quotations ?? []).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Client">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Company Name" required value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))} placeholder="Infra Builders Ltd" />
              <Input label="Contact Person" required value={form.contactPerson} onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))} placeholder="Rajesh Kumar" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Phone" required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="rajesh@infra.com" />
            </div>
            <Textarea label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="123 Industrial Estate, Chennai - 600001" />
            <FormActions onCancel={() => setShowCreate(false)} saving={saving} label="Create Client" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
