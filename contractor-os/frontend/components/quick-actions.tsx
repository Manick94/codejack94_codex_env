"use client";
import Link from "next/link";

const actions = [
  { label: "Create Lead", href: "/leads", desc: "Add to CRM pipeline" },
  { label: "Generate Quotation", href: "/quotations", desc: "AI BOQ builder" },
  { label: "Stock In Material", href: "/inventory", desc: "Update inventory" },
  { label: "Send WhatsApp Follow-up", href: "/whatsapp", desc: "Message client" },
  { label: "Create Invoice", href: "/invoices", desc: "Milestone billing" },
];

export function QuickActions() {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100">
      <h2 className="font-semibold mb-3">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {actions.map(({ label, href, desc }) => (
          <Link key={href} href={href}>
            <div className="rounded-lg bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-100 transition px-3 py-2 text-left cursor-pointer">
              <p className="text-sm font-medium text-slate-800">{label}</p>
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
