import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Building2, Mail, Phone, Lock, User, Loader2, Eye, EyeOff, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+92", label: "PK +92", flag: "\u{1F1F5}\u{1F1F0}" },
  { code: "+1", label: "US +1", flag: "\u{1F1FA}\u{1F1F8}" },
  { code: "+44", label: "UK +44", flag: "\u{1F1EC}\u{1F1E7}" },
  { code: "+971", label: "AE +971", flag: "\u{1F1E6}\u{1F1EA}" },
  { code: "+966", label: "SA +966", flag: "\u{1F1F8}\u{1F1E6}" },
  { code: "+91", label: "IN +91", flag: "\u{1F1EE}\u{1F1F3}" },
  { code: "+61", label: "AU +61", flag: "\u{1F1E6}\u{1F1FA}" },
  { code: "+49", label: "DE +49", flag: "\u{1F1E9}\u{1F1EA}" },
  { code: "+33", label: "FR +33", flag: "\u{1F1EB}\u{1F1F7}" },
  { code: "+86", label: "CN +86", flag: "\u{1F1E8}\u{1F1F3}" },
  { code: "+81", label: "JP +81", flag: "\u{1F1EF}\u{1F1F5}" },
  { code: "+82", label: "KR +82", flag: "\u{1F1F0}\u{1F1F7}" },
  { code: "+90", label: "TR +90", flag: "\u{1F1F9}\u{1F1F7}" },
  { code: "+20", label: "EG +20", flag: "\u{1F1EA}\u{1F1EC}" },
  { code: "+234", label: "NG +234", flag: "\u{1F1F3}\u{1F1EC}" },
  { code: "+27", label: "ZA +27", flag: "\u{1F1FF}\u{1F1E6}" },
  { code: "+55", label: "BR +55", flag: "\u{1F1E7}\u{1F1F7}" },
  { code: "+52", label: "MX +52", flag: "\u{1F1F2}\u{1F1FD}" },
  { code: "+60", label: "MY +60", flag: "\u{1F1F2}\u{1F1FE}" },
  { code: "+65", label: "SG +65", flag: "\u{1F1F8}\u{1F1EC}" },
];

const PASSWORD_RULES = [
  { test: (p: string) => p.length >= 6, label: "At least 6 characters" },
  { test: (p: string) => /[A-Z]/.test(p), label: "One uppercase letter" },
  { test: (p: string) => /[0-9]/.test(p), label: "One number" },
];

export default function EmployerRegister() {
  const [form, setForm] = useState({
    employerName: "",
    email: "",
    countryCode: "+92",
    phone: "",
    companyName: "",
    password: "",
    confirmPassword: "",
  });
  const [phoneError, setPhoneError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const passwordsMatch = form.password === form.confirmPassword && form.confirmPassword.length > 0;
  const allRulesPassed = PASSWORD_RULES.every(r => r.test(form.password));
  const phoneDigits = form.phone.replace(/\D/g, "");
  const phoneValid = phoneDigits.length === 10;
  const canSubmit =
    form.employerName.trim() &&
    form.email.trim() &&
    phoneValid &&
    form.companyName.trim() &&
    allRulesPassed &&
    passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employerName: form.employerName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: `${form.countryCode} ${form.phone.trim()}`,
          companyName: form.companyName.trim(),
          password: form.password,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Registration failed", description: err.error || "Something went wrong.", variant: "destructive" });
        return;
      }

      const data = await res.json();
      localStorage.setItem("employerId", String(data.id));
      localStorage.setItem("employerName", data.employerName || "");
      localStorage.setItem("employerCompany", data.companyName || "");
      toast({ title: "Welcome aboard!", description: "Your employer account has been created successfully." });
      navigate(`/employer/${data.id}`);
    } catch {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-white">
      <div className="flex items-center justify-center min-h-[90vh] px-4 py-8">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 font-display">Employer Registration</h1>
              <p className="text-slate-500 mt-2 text-sm">Create your employer account to start hiring</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    value={form.employerName}
                    onChange={e => update("employerName", e.target.value)}
                    placeholder="Your full name"
                    className="pl-10 bg-slate-50"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Company Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    value={form.companyName}
                    onChange={e => update("companyName", e.target.value)}
                    placeholder="Your company name"
                    className="pl-10 bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    type="email"
                    value={form.email}
                    onChange={e => update("email", e.target.value)}
                    placeholder="company@example.com"
                    className="pl-10 bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Phone Number</label>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <select
                      value={form.countryCode}
                      onChange={e => update("countryCode", e.target.value)}
                      className="appearance-none w-[120px] pl-3 pr-8 h-10 rounded-md border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    >
                      {COUNTRY_CODES.map(c => (
                        <option key={c.code} value={c.code}>{c.flag} {c.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="tel"
                      value={form.phone}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                        update("phone", val);
                        if (val && val.length !== 10) setPhoneError("Phone number must be exactly 10 digits");
                        else setPhoneError("");
                      }}
                      placeholder="3334199233"
                      maxLength={10}
                      className="pl-10 bg-slate-50"
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">Format: {form.countryCode} + 10 digits</p>
                {phoneError && form.phone && <p className="text-xs text-red-500">{phoneError}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={e => update("password", e.target.value)}
                    placeholder="Create a strong password"
                    className="pl-10 pr-10 bg-slate-50"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                    {PASSWORD_RULES.map((r, i) => (
                      <span key={i} className={`text-xs flex items-center gap-1 ${r.test(form.password) ? "text-green-600" : "text-slate-400"}`}>
                        {r.test(form.password) ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                        {r.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={e => update("confirmPassword", e.target.value)}
                    placeholder="Confirm your password"
                    className="pl-10 bg-slate-50"
                    required
                  />
                </div>
                {form.confirmPassword && !passwordsMatch && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3 h-3" /> Passwords do not match
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full py-3 text-base bg-blue-600 hover:bg-blue-700 mt-2" disabled={loading || !canSubmit}>
                {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Building2 className="w-5 h-5 mr-2" />}
                {loading ? "Creating Account…" : "Create Employer Account"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-500 mb-3">Already have an employer account?</p>
              <Link href="/employer-login" className="block w-full py-3 text-center text-base font-bold border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors rounded-xl">
                Sign In as Employer
              </Link>
              <p className="text-xs text-slate-400 mt-4">
                Looking for a job? <Link href="/register" className="text-primary font-semibold hover:underline">Register as Candidate</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
