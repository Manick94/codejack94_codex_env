"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { Badge, invoiceStatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, CreditCard } from "lucide-react";

interface Client { id: string; companyName: string; }
interface Project { id: string; name: string; }
interface Payment { id: string; amount: number; mode: string; }
interface Invoice {
  id: string; milestone?: string; amount: number; gstPercent: number; totalAmount: number;
  status: string; issuedAt: string;
  client?: Client; project?: Project; payments?: Payment[];
}

// Match Prisma InvoiceStatus enum
const INVOICE_STATUSES = ["DRAFT", "SENT", "PAID", "PARTIAL", "OVERDUE"];

const PAYMENT_METHODS = ["Bank Transfer", "NEFT", "RTGS", "Cheque", "UPI", "Cash"];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"create" | "payment" | null>(null);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ clientId: "", projectId: "", milestone: "", amount: "", gstPercent: "18" });
  const [payForm, setPayForm] = useState({ amount: "", method: "Bank Transfer", reference: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inv, c, p] = await Promise.all([
        api.get<Invoice[]>("/invoices"),
        api.get<Client[]>("/clients"),
        api.get<Project[]>("/projects")
      ]);
      setInvoices(inv); setClients(c); setProjects(p);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const calcTotal = () => {
    const base = Number(form.amount) || 0;
    const gst = base * (Number(form.gstPercent) / 100);
    return { base, gst, total: base + gst };
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/invoices", {
        clientId: form.clientId,
        projectId: form.projectId,
        milestone: form.milestone || "Manual Invoice",
        amount: Number(form.amount),
        gstPercent: Number(form.gstPercent)
      });
      setModal(null);
      setForm({ clientId: "", projectId: "", milestone: "", amount: "", gstPercent: "18" });
      showNotify("success", "Invoice created.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      // Send as "mode" to match Prisma Payment schema (backend also accepts "method")
      await api.post(`/invoices/${selected.id}/payments`, {
        amount: Number(payForm.amount),
        mode: payForm.method,
        method: payForm.method,
        reference: payForm.reference
      });
      setModal(null);
      setPayForm({ amount: "", method: "Bank Transfer", reference: "" });
      showNotify("success", "Payment recorded. Invoice status updated.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const { base, gst, total } = calcTotal();

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Invoices"
          subtitle="Milestone-linked billing with GST auto-calculation and payment tracking"
          action={<Btn onClick={() => setModal("create")}><Plus size={15} /> New Invoice</Btn>}
        />

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Client", "Project", "Milestone", "Amount", "GST", "Total", "Status", "Action"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">No invoices yet.</td></tr>
                ) : invoices.map(inv => (
                  <tr key={inv.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{inv.client?.companyName ?? "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{inv.project?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-500 max-w-32 truncate">{inv.milestone ?? "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">₹{inv.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">₹{(inv.totalAmount - inv.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm font-bold text-slate-900">₹{inv.totalAmount.toLocaleString()}</td>
                    <td className="px-4 py-3"><Badge variant={invoiceStatusBadge(inv.status)}>{inv.status}</Badge></td>
                    <td className="px-4 py-3">
                      {inv.status !== "PAID" && (
                        <Btn size="sm" variant="ghost" onClick={() => {
                          setSelected(inv);
                          setPayForm({ amount: String(inv.totalAmount), method: "Bank Transfer", reference: "" });
                          setModal("payment");
                        }}>
                          <CreditCard size={13} /> Pay
                        </Btn>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Invoice */}
        <Modal open={modal === "create"} onClose={() => setModal(null)} title="New Invoice">
          <form onSubmit={handleCreate} className="space-y-4">
            <Select label="Client" required value={form.clientId} onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}>
              <option value="">Select client…</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </Select>
            <Select label="Project" required value={form.projectId} onChange={e => setForm(f => ({ ...f, projectId: e.target.value }))}>
              <option value="">Select project…</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            <Input label="Milestone Description" value={form.milestone} onChange={e => setForm(f => ({ ...f, milestone: e.target.value }))} placeholder="Installation Complete — 60% billing" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Amount (₹, excl. GST)" required type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="500000" />
              <Input label="GST %" type="number" value={form.gstPercent} onChange={e => setForm(f => ({ ...f, gstPercent: e.target.value }))} />
            </div>
            {base > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm">
                <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>₹{base.toLocaleString()}</span></div>
                <div className="flex justify-between text-slate-500"><span>GST ({form.gstPercent}%)</span><span>₹{gst.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold text-slate-900 mt-1 pt-1 border-t border-slate-200"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
              </div>
            )}
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Create Invoice" />
          </form>
        </Modal>

        {/* Record Payment */}
        <Modal open={modal === "payment"} onClose={() => setModal(null)} title="Record Payment" size="sm">
          <form onSubmit={handlePayment} className="space-y-4">
            <p className="text-sm text-slate-600">
              Invoice total: <strong className="text-slate-900">₹{selected?.totalAmount.toLocaleString()}</strong>
            </p>
            <Input label="Amount Received (₹)" required type="number" value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount: e.target.value }))} />
            <Select label="Payment Method" value={payForm.method} onChange={e => setPayForm(f => ({ ...f, method: e.target.value }))}>
              {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
            </Select>
            <Input label="UTR / Reference Number" value={payForm.reference} onChange={e => setPayForm(f => ({ ...f, reference: e.target.value }))} placeholder="UTR123456789" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Record Payment" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
