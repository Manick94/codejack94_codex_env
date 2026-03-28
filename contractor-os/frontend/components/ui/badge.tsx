type Variant = "green" | "blue" | "amber" | "red" | "slate" | "purple" | "orange";

const styles: Record<Variant, string> = {
  green: "bg-green-100 text-green-700 border-green-200",
  blue: "bg-blue-100 text-blue-700 border-blue-200",
  amber: "bg-amber-100 text-amber-700 border-amber-200",
  red: "bg-red-100 text-red-700 border-red-200",
  slate: "bg-slate-100 text-slate-600 border-slate-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
  orange: "bg-orange-100 text-orange-700 border-orange-200",
};

export function Badge({
  children,
  variant = "slate",
}: {
  children: React.ReactNode;
  variant?: Variant;
}) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

// Invoice status — matches Prisma InvoiceStatus enum: DRAFT | SENT | PAID | PARTIAL | OVERDUE
export function invoiceStatusBadge(status: string): Variant {
  const map: Record<string, Variant> = {
    DRAFT: "slate",
    SENT: "blue",
    PAID: "green",
    PARTIAL: "amber",
    OVERDUE: "red",
  };
  return map[status] ?? "slate";
}

// Quotation status (String field in schema): DRAFT | SENT | APPROVED | REJECTED
export function quotationStatusBadge(status: string): Variant {
  const map: Record<string, Variant> = {
    DRAFT: "slate",
    SENT: "blue",
    APPROVED: "green",
    REJECTED: "red",
  };
  return map[status] ?? "slate";
}
