"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Badge, quotationStatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, Sparkles, Trash2, CheckCircle } from "lucide-react";

interface Client { id: string; companyName: string; }
interface QuotationItem { item: string; description: string; quantity: number; unit: string; rate: number; }
interface Quotation {
  id: string; projectName: string; status: string; gstPercent: number;
  subtotal: number; grandTotal: number; client?: Client;
  items?: QuotationItem[]; createdAt: string;
}

const PROJECT_TYPES = ["Fire Alarm", "CCTV", "EPC", "Electrical", "Plumbing", "HVAC"];

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"create" | "approve" | null>(null);
  const [selected, setSelected] = useState<Quotation | null>(null);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [form, setForm] = useState({ clientId: "", projectName: "", gstPercent: "18" });
  const [items, setItems] = useState<QuotationItem[]>([{ item: "", description: "", quantity: 1, unit: "Nos", rate: 0 }]);
  const [boqProjectType, setBoqProjectType] = useState("Fire Alarm");

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [q, c] = await Promise.all([api.get<Quotation[]>("/quotations"), api.get<Client[]>("/clients")]);
      setQuotations(q); setClients(c);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const calcTotals = () => {
    const sub = items.reduce((s, i) => s + i.quantity * i.rate, 0);
    const gst = sub * (Number(form.gstPercent) / 100);
    return { subtotal: sub, grand: sub + gst };
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/quotations", { ...form, gstPercent: Number(form.gstPercent), items });
      setModal(null);
      setForm({ clientId: "", projectName: "", gstPercent: "18" });
      setItems([{ item: "", description: "", quantity: 1, unit: "Nos", rate: 0 }]);
      showNotify("success", "Quotation created successfully.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleAiBOQ = async () => {
    setAiLoading(true);
    try {
      const draft = await api.post<QuotationItem[]>("/quotations/ai-boq", { projectType: boqProjectType });
      setItems(draft);
      showNotify("success", `AI generated ${draft.length} line items for ${boqProjectType}.`);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setAiLoading(false); }
  };

  const handleApprove = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.post(`/quotations/${selected.id}/approve`);
      setModal(null);
      showNotify("success", "Quotation approved! Project has been auto-created.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const updateItem = (i: number, field: keyof QuotationItem, val: string | number) => {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: val } : item));
  };

  const { subtotal, grand } = calcTotals();

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Quotations"
          subtitle="BOQ builder with AI draft generation and approval automation"
          action={<Btn onClick={() => setModal("create")}><Plus size={15} /> New Quotation</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Project Name", "Client", "Status", "Subtotal", "GST", "Grand Total", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quotations.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No quotations yet.</td></tr>
                ) : quotations.map(q => (
                  <tr key={q.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-sm text-slate-900">{q.projectName}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{q.client?.companyName ?? "—"}</td>
                    <td className="px-4 py-3"><Badge variant={quotationStatusBadge(q.status)}>{q.status}</Badge></td>
                    <td className="px-4 py-3 text-sm text-slate-600">₹{(q.subtotal / 100000).toFixed(2)}L</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{q.gstPercent}%</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">₹{(q.grandTotal / 100000).toFixed(2)}L</td>
                    <td className="px-4 py-3">
                      {q.status === "DRAFT" || q.status === "SENT" ? (
                        <Btn size="sm" variant="ghost" onClick={() => { setSelected(q); setModal("approve"); }}>
                          <CheckCircle size={13} /> Approve
                        </Btn>
                      ) : <span className="text-xs text-slate-400">{q.status}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Quotation Modal */}
        <Modal open={modal === "create"} onClose={() => setModal(null)} title="New Quotation — BOQ Builder" size="xl">
          <form onSubmit={handleCreate} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Select label="Client" required value={form.clientId} onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}>
                <option value="">Select client…</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
              </Select>
              <Input label="Project Name" required value={form.projectName} onChange={e => setForm(f => ({ ...f, projectName: e.target.value }))} placeholder="Shree Mall — CCTV Installation" />
            </div>
            <Input label="GST %" type="number" value={form.gstPercent} onChange={e => setForm(f => ({ ...f, gstPercent: e.target.value }))} />

            {/* AI BOQ Generator */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-1.5"><Sparkles size={14} /> AI BOQ Generator</p>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <Select label="Project Type" value={boqProjectType} onChange={e => setBoqProjectType(e.target.value)}>
                    {PROJECT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </Select>
                </div>
                <Btn onClick={handleAiBOQ} disabled={aiLoading} variant="primary">
                  <Sparkles size={14} /> {aiLoading ? "Generating…" : "Generate BOQ"}
                </Btn>
              </div>
              {aiLoading && <p className="text-xs text-blue-600 mt-2 animate-pulse">AI is drafting your line items…</p>}
            </div>

            {/* Line Items */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-700">Line Items</p>
                <Btn size="sm" variant="secondary" onClick={() => setItems(prev => [...prev, { item: "", description: "", quantity: 1, unit: "Nos", rate: 0 }])}>
                  <Plus size={13} /> Add Row
                </Btn>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {["Item", "Description", "Qty", "Unit", "Rate (₹)", "Amount", ""].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        <td className="px-2 py-1.5">
                          <input className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-slate-50 rounded px-1" value={item.item} onChange={e => updateItem(i, "item", e.target.value)} placeholder="Smoke Detector" />
                        </td>
                        <td className="px-2 py-1.5">
                          <input className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-slate-50 rounded px-1" value={item.description} onChange={e => updateItem(i, "description", e.target.value)} placeholder="EN54 certified" />
                        </td>
                        <td className="px-2 py-1.5 w-16">
                          <input type="number" className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-slate-50 rounded px-1" value={item.quantity} onChange={e => updateItem(i, "quantity", Number(e.target.value))} />
                        </td>
                        <td className="px-2 py-1.5 w-16">
                          <input className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-slate-50 rounded px-1" value={item.unit} onChange={e => updateItem(i, "unit", e.target.value)} />
                        </td>
                        <td className="px-2 py-1.5 w-24">
                          <input type="number" className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-slate-50 rounded px-1" value={item.rate} onChange={e => updateItem(i, "rate", Number(e.target.value))} />
                        </td>
                        <td className="px-2 py-1.5 text-right font-medium text-slate-700 w-24">
                          ₹{(item.quantity * item.rate).toLocaleString()}
                        </td>
                        <td className="px-2 py-1.5 w-8">
                          {items.length > 1 && (
                            <button type="button" onClick={() => setItems(prev => prev.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-red-400">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end mt-3 space-y-1">
                <div className="text-right space-y-1">
                  <p className="text-sm text-slate-500">Subtotal: <span className="text-slate-800 font-medium">₹{subtotal.toLocaleString()}</span></p>
                  <p className="text-sm text-slate-500">GST ({form.gstPercent}%): <span className="text-slate-800 font-medium">₹{(grand - subtotal).toLocaleString()}</span></p>
                  <p className="text-base font-bold text-slate-900">Grand Total: ₹{grand.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <FormActions onCancel={() => setModal(null)} saving={saving} label="Save Quotation" />
          </form>
        </Modal>

        {/* Approve Modal */}
        <Modal open={modal === "approve"} onClose={() => setModal(null)} title="Approve Quotation" size="sm">
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">
              Approving this quotation will automatically create a project via the automation engine. No manual steps needed.
            </div>
            <p className="text-sm text-slate-600"><strong>{selected?.projectName}</strong> — Grand Total: ₹{selected?.grandTotal.toLocaleString()}</p>
            <div className="flex justify-end gap-3">
              <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={handleApprove} disabled={saving}><CheckCircle size={14} /> {saving ? "Approving…" : "Approve & Create Project"}</Btn>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
