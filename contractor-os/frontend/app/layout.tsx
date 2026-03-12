import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ContractorOS",
  description: "AI-first CRM + ERP for MEP contractors"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
