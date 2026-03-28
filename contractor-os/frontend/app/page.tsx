"use client";
import { useState, useEffect, useCallback } from "react";
import { AppShell, Spinner, Notify } from "@/components/app-shell";
import { api } from "@/lib/api";
import {
  Users,
  FolderKanban,
  FileText,
  Package,
  DollarSign,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  totalLeads: number;
  activeProjects: number;
  pendingQuotations: number;
  pendingPayments: number;
  lowStockCount: number;
  lowStockMaterials?: Array<{ name: string; quantity: number; minQuantity: number }>;
}

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

function StatCard({
  label,
  value,
  icon: Icon,
  href,
  accent,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  href: string;
  accent: string;
}) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow cursor-pointer group">
        <div className="flex items-center justify-between mb-3">
          <div className={`p-2 rounded-lg ${accent}`}>
            <Icon size={18} />
          </div>
          <ArrowRight
            size={14}
            className="text-slate-300 group-hover:text-slate-500 transition-colors"
          />
        </div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500 mt-0.5">{label}</p>
      </div>
    </Link>
  );
}

const quickActions = [
  { label: "New Lead", href: "/leads?new=1", desc: "Add a prospect to the CRM pipeline" },
  { label: "Generate Quotation", href: "/quotations?new=1", desc: "Build BOQ with AI line-items" },
  { label: "Stock In Material", href: "/inventory?stock-in=1", desc: "Record incoming inventory" },
  { label: "Send WhatsApp Message", href: "/whatsapp", desc: "Follow-up via WhatsApp bridge" },
  { label: "Create Invoice", href: "/invoices?new=1", desc: "Raise milestone-linked billing" },
  { label: "Log Project Task", href: "/tasks?new=1", desc: "Assign work to field engineers" },
];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.get<DashboardData>("/dashboard");
      setData(d);
    } catch {
      setData({
        totalLeads: 42,
        activeProjects: 11,
        pendingQuotations: 7,
        pendingPayments: 2250000,
        lowStockCount: 3,
      });
      setNotify({ type: "error", msg: "Backend unreachable — showing demo data" });
      setTimeout(() => setNotify(null), 5000);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <AppShell>
      <div className="p-6 max-w-6xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Live overview of your MEP contracting business
          </p>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
              <StatCard
                label="Total Leads"
                value={data?.totalLeads ?? 0}
                icon={Users}
                href="/leads"
                accent="bg-blue-50 text-blue-600"
              />
              <StatCard
                label="Active Projects"
                value={data?.activeProjects ?? 0}
                icon={FolderKanban}
                href="/projects"
                accent="bg-purple-50 text-purple-600"
              />
              <StatCard
                label="Pending Quotations"
                value={data?.pendingQuotations ?? 0}
                icon={FileText}
                href="/quotations"
                accent="bg-amber-50 text-amber-600"
              />
              <StatCard
                label="Pending Payments"
                value={formatCurrency(data?.pendingPayments ?? 0)}
                icon={DollarSign}
                href="/invoices"
                accent="bg-green-50 text-green-600"
              />
              <StatCard
                label="Low Stock Items"
                value={data?.lowStockCount ?? 0}
                icon={Package}
                href="/inventory"
                accent="bg-red-50 text-red-600"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
              <h2 className="font-semibold text-slate-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {quickActions.map(({ label, href, desc }) => (
                  <Link key={href} href={href}>
                    <div className="p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer group">
                      <p className="text-sm font-medium text-slate-800 group-hover:text-blue-700">
                        {label}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Low stock alert */}
            {(data?.lowStockMaterials?.length ?? 0) > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={16} className="text-amber-600" />
                  <h3 className="font-semibold text-amber-800 text-sm">Low Stock Alert</h3>
                </div>
                <div className="space-y-1.5">
                  {data!.lowStockMaterials!.map((item) => (
                    <div key={item.name} className="flex justify-between text-sm">
                      <span className="text-amber-700">{item.name}</span>
                      <span className="text-amber-600 font-medium">
                        {item.quantity} (min: {item.minQuantity})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
