"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify, PageHeader, Btn, Input, Select, FormActions } from "@/components/app-shell";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { Plus, ArrowDownCircle, ArrowUpCircle, AlertTriangle } from "lucide-react";

interface InventoryItem {
  id: string; name: string; sku: string; unit: string;
  quantity: number; minQuantity: number;
}

const UNITS = ["Nos", "Mtr", "Kg", "Ltr", "Box", "Set", "Lot", "Sqm"];

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [modal, setModal] = useState<"create" | "stockIn" | "stockOut" | null>(null);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", sku: "", unit: "Nos", quantity: "0", minQuantity: "5" });
  const [stockForm, setStockForm] = useState({ quantity: "", note: "", projectId: "" });

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try { setItems(await api.get<InventoryItem[]>("/inventory")); }
    catch (e) { showNotify("error", (e as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/inventory", { ...form, quantity: Number(form.quantity), minQuantity: Number(form.minQuantity) });
      setModal(null);
      setForm({ name: "", sku: "", unit: "Nos", quantity: "0", minQuantity: "5" });
      showNotify("success", "Item added to inventory.");
      await fetchItems();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.post("/inventory/stock-in", { inventoryItemId: selected.id, quantity: Number(stockForm.quantity), note: stockForm.note });
      setModal(null);
      showNotify("success", `Stock-in successful: +${stockForm.quantity} ${selected.unit}`);
      await fetchItems();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const handleStockOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.post("/inventory/stock-out", { inventoryItemId: selected.id, quantity: Number(stockForm.quantity), projectId: stockForm.projectId || undefined, note: stockForm.note });
      setModal(null);
      showNotify("success", `Stock-out successful: -${stockForm.quantity} ${selected.unit}`);
      await fetchItems();
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSaving(false); }
  };

  const lowStock = items.filter(i => i.quantity <= i.minQuantity);

  return (
    <AppShell>
      <div className="p-6 max-w-7xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="Inventory"
          subtitle="Real-time stock tracking with atomic transactions and low-stock alerts"
          action={<Btn onClick={() => setModal("create")}><Plus size={15} /> New Item</Btn>}
        />

        {lowStock.length > 0 && (
          <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">
              <strong>{lowStock.length} item(s)</strong> at or below minimum stock:{" "}
              {lowStock.map(i => i.name).join(", ")}
            </p>
          </div>
        )}

        {loading ? <Spinner /> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Item Name", "SKU", "Unit", "In Stock", "Min Qty", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No inventory items.</td></tr>
                ) : items.map(item => {
                  const isLow = item.quantity <= item.minQuantity;
                  return (
                    <tr key={item.id} className={`border-b border-slate-50 last:border-0 hover:bg-slate-50 ${isLow ? "bg-amber-50/40" : ""}`}>
                      <td className="px-4 py-3 font-medium text-sm text-slate-900">{item.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-500 font-mono">{item.sku}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{item.unit}</td>
                      <td className={`px-4 py-3 text-sm font-bold ${isLow ? "text-red-600" : "text-green-700"}`}>{item.quantity}</td>
                      <td className="px-4 py-3 text-sm text-slate-400">{item.minQuantity}</td>
                      <td className="px-4 py-3">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-600 border border-red-200">
                            <AlertTriangle size={10} /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-600 border border-green-200">OK</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Btn size="sm" variant="ghost" onClick={() => { setSelected(item); setStockForm({ quantity: "", note: "", projectId: "" }); setModal("stockIn"); }}>
                            <ArrowDownCircle size={13} className="text-green-600" /> In
                          </Btn>
                          <Btn size="sm" variant="ghost" onClick={() => { setSelected(item); setStockForm({ quantity: "", note: "", projectId: "" }); setModal("stockOut"); }}>
                            <ArrowUpCircle size={13} className="text-red-500" /> Out
                          </Btn>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Item */}
        <Modal open={modal === "create"} onClose={() => setModal(null)} title="Add Inventory Item">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Item Name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Addressable Smoke Detector" />
              <Input label="SKU" required value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="ASD-001" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Select label="Unit" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </Select>
              <Input label="Opening Stock" type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
              <Input label="Min Qty Alert" type="number" value={form.minQuantity} onChange={e => setForm(f => ({ ...f, minQuantity: e.target.value }))} />
            </div>
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Add Item" />
          </form>
        </Modal>

        {/* Stock In */}
        <Modal open={modal === "stockIn"} onClose={() => setModal(null)} title={`Stock In — ${selected?.name}`} size="sm">
          <form onSubmit={handleStockIn} className="space-y-4">
            <p className="text-sm text-slate-600">Current stock: <strong className="text-green-700">{selected?.quantity} {selected?.unit}</strong></p>
            <Input label={`Quantity to receive (${selected?.unit})`} required type="number" value={stockForm.quantity} onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="50" />
            <Input label="Note / PO Reference" value={stockForm.note} onChange={e => setStockForm(f => ({ ...f, note: e.target.value }))} placeholder="PO-2024-001" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Stock In" />
          </form>
        </Modal>

        {/* Stock Out */}
        <Modal open={modal === "stockOut"} onClose={() => setModal(null)} title={`Stock Out — ${selected?.name}`} size="sm">
          <form onSubmit={handleStockOut} className="space-y-4">
            <p className="text-sm text-slate-600">Available: <strong className="text-blue-700">{selected?.quantity} {selected?.unit}</strong></p>
            <Input label={`Quantity to issue (${selected?.unit})`} required type="number" value={stockForm.quantity} onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="10" min="1" max={selected?.quantity} />
            <Input label="Project ID (optional)" value={stockForm.projectId} onChange={e => setStockForm(f => ({ ...f, projectId: e.target.value }))} />
            <Input label="Note" value={stockForm.note} onChange={e => setStockForm(f => ({ ...f, note: e.target.value }))} placeholder="Site: Shree Mall" />
            <FormActions onCancel={() => setModal(null)} saving={saving} label="Issue Stock" />
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
