const actions = [
  "Create Lead",
  "Generate Quotation",
  "Stock In Material",
  "Send WhatsApp Follow-up",
  "Create Invoice"
];

export function QuickActions() {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100">
      <h2 className="font-semibold mb-3">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {actions.map((action) => (
          <button key={action} className="rounded-lg bg-slate-100 hover:bg-slate-200 transition px-3 py-2 text-left text-sm">
            {action}
          </button>
        ))}
      </div>
    </div>
  );
}
