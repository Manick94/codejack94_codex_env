"use client";
import { useState } from "react";
import { AppShell, Notify, PageHeader, Btn, Input, Textarea } from "@/components/app-shell";
import { api } from "@/lib/api";
import { Send, Sparkles } from "lucide-react";

const TEMPLATES = [
  {
    label: "Payment Follow-up",
    message: "Dear {Name}, this is a gentle reminder that your invoice of ₹{Amount} is due. Kindly arrange payment at your earliest convenience. Thank you — ContractorOS",
  },
  {
    label: "Site Visit Confirmation",
    message: "Dear {Name}, your site visit has been scheduled. Our engineer will visit on the agreed date. Please ensure site access is available. — ContractorOS",
  },
  {
    label: "Quotation Sent",
    message: "Dear {Name}, we have sent the detailed quotation for your {ProjectType} project. Please review and let us know if you need any clarification. — ContractorOS",
  },
];

export default function WhatsAppPage() {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ delivered: boolean; sentAt: string; phone: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [notify, setNotify] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const showNotify = (type: "success" | "error", msg: string) => {
    setNotify({ type, msg }); setTimeout(() => setNotify(null), 4000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const res = await api.post<{ delivered: boolean; sentAt: string; phone: string }>("/whatsapp/send", { phone, message });
      setResult(res);
      showNotify("success", `Message delivered to ${res.phone}`);
    } catch (e) { showNotify("error", (e as Error).message); }
    finally { setSending(false); }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-2xl mx-auto">
        {notify && <Notify type={notify.type} msg={notify.msg} />}
        <PageHeader
          title="WhatsApp Bridge"
          subtitle="Send follow-up messages and payment reminders via WhatsApp Cloud API"
        />

        <div className="grid gap-6">
          {/* Message Composer */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <form onSubmit={handleSend} className="space-y-4">
              <Input
                label="WhatsApp Number"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                type="tel"
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  required
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={5}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Type your message here…"
                />
              </div>
              <Btn type="submit" disabled={sending}>
                <Send size={14} /> {sending ? "Sending…" : "Send Message"}
              </Btn>
            </form>

            {result && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                ✓ Delivered to {result.phone} at {new Date(result.sentAt).toLocaleTimeString("en-IN")}
              </div>
            )}
          </div>

          {/* Quick Templates */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles size={16} className="text-blue-500" /> Message Templates
            </h2>
            <div className="space-y-3">
              {TEMPLATES.map(t => (
                <div
                  key={t.label}
                  onClick={() => setMessage(t.message)}
                  className="p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-colors"
                >
                  <p className="text-sm font-medium text-slate-800">{t.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{t.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
