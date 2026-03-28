"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Textarea, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { Plus, ShoppingCart } from "lucide-react";

interface Vendor { id: string; name: string; phone?: string; email?: string; }
interface PurchaseOrder { id: string; description: string; amount: number; status: string; vendor?: Vendor; createdAt: string; }

export default function ProcurementPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"vendor" | "po" | null>(null);
  const [saving, setSaving] = useState(false);

  const [vendorForm, setVendorForm] = useState({ name: "", phone: "", email: "", address: "" });
  // Match Prisma PurchaseOrder schema: description (String), amount (Float)
  const [poForm, setPoForm] = useState({ vendorId: "", description: "", amount: "", notes: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [v, po] = await Promise.all([
        api.get<Vendor[]>("/procurement/vendors"),
        api.get<PurchaseOrder[]>("/procurement/purchase-orders").catch(() => [])
      ]);
      setVendors(v); setOrders(po);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/procurement/vendors", vendorForm);
      setModal(null);
      setVendorForm({ name: "", phone: "", email: "", address: "" });
      showNotify("success", "Vendor added.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/procurement/purchase-orders", {
        vendorId: poForm.vendorId,
        description: poForm.description || poForm.notes || "Purchase Order",
        amount: Number(poForm.amount) || 0
      });
      setModal(null);
      setPoForm({ vendorId: "", description: "", amount: "", notes: "" });
      showNotify("success", "Purchase order created.");
      await fetchAll();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Procurement"
          subtitle="Vendor directory and purchase orders"
          action={
            <div className="flex gap-2">
              <Btn variant="secondary" onClick={() => setModal("po")}>
                <ShoppingCart size={15} /> New PO
              </Btn>
              <Btn onClick={() => setModal("vendor")}>
                <Plus size={15} /> Add Vendor
              </Btn>
            </div>
          }
        />

        {loading ? <Spinner /> : (
          <div className="space-y-6">
            {/* Vendors */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                <h2 className="font-semibold text-sm text-slate-700">Vendors ({vendors.length})</h2>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Vendor Name", "Phone", "Email"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vendors.length === 0 ? (
                    <tr><td colSpan={3} className="text-center py-8 text-slate-400 text-sm">No vendors yet.</td></tr>
                  ) : vendors.map(v => (
                    <tr key={v.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-sm text-slate-900">{v.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{v.phone ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{v.email ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Purchase Orders */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                <h2 className="font-semibold text-sm text-slate-700">Purchase Orders ({orders.length})</h2>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Vendor", "Description", "Amount", "Status", "Date"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-slate-400 text-sm">No purchase orders yet.</td></tr>
                  ) : orders.map(o => (
                    <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-900">{o.vendor?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 max-w-64 truncate">{o.description}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{o.amount > 0 ? `₹${o.amount.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{o.status}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add Vendor */}
        <Modal open={modal === "vendor"} onClose={() => setModal(null)} title="Add Vendor">
          <form onSubmit={handleCreateVendor} className="space-y-4">
            <Input label="Vendor Name" required value={vendorForm.name} onChange={e => setVendorForm(f => ({ ...f, name: e.target.value }))} placeholder="ABC Electricals Pvt Ltd" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Phone" value={vendorForm.phone} onChange={e => setVendorForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98000 11223" />
              <Input label="Email" type="email" value={vendorForm.email} onChange={e => setVendorForm(f => ({ ...f, email: e.target.value }))} placeholder="vendor@abc.com" />
            </div>
            <Input label="Address" value={vendorForm.address} onChange={e => setVendorForm(f => ({ ...f, address: e.target.value }))} placeholder="Industrial area, Chennai" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Add Vendor" />
          </form>
        </Modal>

        {/* Create PO */}
        <Modal open={modal === "po"} onClose={() => setModal(null)} title="New Purchase Order">
          <form onSubmit={handleCreatePO} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor <span className="text-red-500">*</span></label>
              <select required value={poForm.vendorId} onChange={e => setPoForm(f => ({ ...f, vendorId: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="">Select vendor…</option>
                {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <Textarea label="Description *" value={poForm.description} onChange={e => setPoForm(f => ({ ...f, description: e.target.value }))} placeholder="50 Nos Smoke Detectors (ASD-001) @ ₹3200 each. Delivery within 7 days. BIS certified." required />
            <Input label="Total Amount (₹)" type="number" value={poForm.amount} onChange={e => setPoForm(f => ({ ...f, amount: e.target.value }))} placeholder="160000" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Create PO" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
