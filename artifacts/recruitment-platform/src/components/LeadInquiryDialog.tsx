import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2, Phone, CheckCircle2, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";

interface LeadInquiryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional: passed to backend so we can see which CTA produced the lead. */
  source?: string;
  /** Optional: heading override. */
  title?: string;
  /** Optional: short subtitle override. */
  subtitle?: string;
}

interface FormState {
  name: string;
  phone: string;
  companyName: string;
  email: string;
  city: string;
}

const EMPTY: FormState = { name: "", phone: "", companyName: "", email: "", city: "" };

export function LeadInquiryDialog({ open, onOpenChange, source, title, subtitle }: LeadInquiryDialogProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Reset state every time the dialog opens fresh.
  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setError(null);
      setSuccess(false);
      setLoading(false);
    }
  }, [open]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const phoneOk = /^[+()\-\s\d]{6,}$/.test(form.phone.trim());
  const canSubmit = form.name.trim().length >= 2 && form.companyName.trim() && phoneOk;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    setError(null);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const page = typeof window !== "undefined" ? window.location.pathname + window.location.search : null;
      const res = await fetch(`${base}/api/public/lead-inquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          companyName: form.companyName.trim(),
          email: form.email.trim() || undefined,
          city: form.city.trim() || undefined,
          source: source || "Website Popup",
          page,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      setSuccess(true);
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || "Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-[calc(100vw-1.5rem)] max-w-md sm:max-w-lg
          max-h-[92vh] overflow-y-auto
          p-0 rounded-2xl
          gap-0
        "
        // Stop the dialog from closing when the user taps inside the form on touch devices.
        onPointerDownOutside={(e) => loading && e.preventDefault()}
        onEscapeKeyDown={(e) => loading && e.preventDefault()}
      >
        {/* Coloured header */}
        <div className="relative bg-gradient-to-br from-primary to-emerald-600 text-white p-5 sm:p-6 rounded-t-2xl overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider backdrop-blur">
              <Sparkles className="w-3 h-3" /> Free Hiring Consultation
            </span>
            <DialogHeader className="mt-3 text-left">
              <DialogTitle className="text-xl sm:text-2xl font-extrabold leading-tight text-white">
                {success ? "Thank you! We've got your details." : title || "Tell us how to reach you"}
              </DialogTitle>
              <DialogDescription className="text-white/90 text-sm sm:text-base mt-1.5">
                {success
                  ? "One of our representatives will call you shortly to collect your hiring requirements."
                  : subtitle || "One of our representatives will call you to collect your requirements and share the best candidate options."}
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        {/* Body */}
        {success ? (
          <SuccessState onClose={() => onOpenChange(false)} />
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            <Field
              label="Your Name"
              required
              type="text"
              autoComplete="name"
              placeholder="e.g. Ahmed Khan"
              value={form.name}
              onChange={(v) => set("name", v)}
            />
            <Field
              label="Phone Number"
              required
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="e.g. 0300-1234567"
              value={form.phone}
              onChange={(v) => set("phone", v)}
              hint="We'll call this number within the next business hour."
              error={form.phone && !phoneOk ? "Please enter a valid phone number" : undefined}
            />
            <Field
              label="Company Name"
              required
              type="text"
              autoComplete="organization"
              placeholder="e.g. Acme Logistics Pvt Ltd"
              value={form.companyName}
              onChange={(v) => set("companyName", v)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="optional"
                value={form.email}
                onChange={(v) => set("email", v)}
              />
              <Field
                label="City"
                type="text"
                autoComplete="address-level2"
                placeholder="optional"
                value={form.city}
                onChange={(v) => set("city", v)}
              />
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm p-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4" /> Request a Call Back
                </>
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Your details stay private. No spam.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SuccessState({ onClose }: { onClose: () => void }) {
  return (
    <div className="p-5 sm:p-6 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
        <CheckCircle2 className="w-9 h-9" />
      </div>
      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">You're on our priority list.</h3>
      <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
        A senior recruitment consultant will call you to understand your hiring need and share the best matched candidates.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
        <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" /> Want a faster shortlist?
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          Register as an employer and submit your detailed requirements right now —
          our team will start matching candidates immediately so the call becomes a shortlist review.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2.5">
        <Link href="/employer-register" onClick={onClose}>
          <button className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all text-base">
            Register & Submit Requirements <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
        <button
          onClick={onClose}
          className="w-full px-6 py-3 text-slate-600 hover:text-slate-900 font-semibold text-sm"
        >
          I'll wait for the call
        </button>
      </div>
    </div>
  );
}

/* ─── Reusable input field ─────────────────────────────────────────────── */
function Field({
  label, required, type = "text", value, onChange, placeholder, hint, error,
  autoComplete, inputMode,
}: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "numeric" | "url";
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-slate-800 mb-1.5">
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={required}
        className={`
          w-full px-4 py-3 text-base rounded-xl border bg-white
          focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary
          transition-all
          ${error ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200" : "border-slate-200"}
        `}
      />
      {(hint || error) && (
        <span className={`block mt-1.5 text-xs ${error ? "text-rose-600" : "text-slate-500"}`}>
          {error || hint}
        </span>
      )}
    </label>
  );
}
