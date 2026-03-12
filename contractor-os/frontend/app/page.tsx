import { DashboardCard } from "@/components/dashboard-card";
import { QuickActions } from "@/components/quick-actions";

const modules = ["Leads", "Clients", "Projects", "Quotations", "Inventory", "Procurement", "Invoices", "Tasks"];

export default function Home() {
  return (
    <main className="min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">ContractorOS</h1>
          <p className="text-slate-600">Simple AI-first CRM + ERP for Electrical, Fire, CCTV and EPC contractors.</p>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <DashboardCard label="Total Leads" value={42} />
          <DashboardCard label="Active Projects" value={11} />
          <DashboardCard label="Pending Quotations" value={7} />
          <DashboardCard label="Revenue Pipeline" value="₹1.9 Cr" />
          <DashboardCard label="Pending Payments" value="₹22.5 L" />
          <DashboardCard label="Low Stock" value={3} />
        </section>

        <QuickActions />

        <section className="rounded-xl bg-white p-4 shadow-sm border border-slate-100">
          <h2 className="font-semibold mb-3">Modules</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {modules.map((module) => (
              <div key={module} className="rounded-lg border border-slate-200 p-3 text-sm font-medium bg-slate-50">
                {module}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
