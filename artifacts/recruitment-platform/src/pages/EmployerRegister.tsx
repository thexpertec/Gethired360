import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Building2, Mail, Phone, Lock, User, Loader2, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";

const PASSWORD_RULES = [
  { test: (p: string) => p.length >= 6, label: "At least 6 characters" },
  { test: (p: string) => /[A-Z]/.test(p), label: "One uppercase letter" },
  { test: (p: string) => /[0-9]/.test(p), label: "One number" },
];

export default function EmployerRegister() {
  const [form, setForm] = useState({
    employerName: "",
    email: "",
    phone: "",
    companyName: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const passwordsMatch = form.password === form.confirmPassword && form.confirmPassword.length > 0;
  const allRulesPassed = PASSWORD_RULES.every(r => r.test(form.password));
  const canSubmit =
    form.employerName.trim() &&
    form.email.trim() &&
    form.phone.trim() &&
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
          phone: form.phone.trim(),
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
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={e => update("phone", e.target.value)}
                    placeholder="+92-300-0000000"
                    className="pl-10 bg-slate-50"
                    required
                  />
                </div>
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
