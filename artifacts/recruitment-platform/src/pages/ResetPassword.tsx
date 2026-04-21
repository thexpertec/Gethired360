import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, XCircle, ArrowLeft, User, Building2 } from "lucide-react";

type Props = { type: "candidate" | "employer" };

export default function ResetPassword({ type }: Props) {
  const [, navigate] = useLocation();
  const [token, setToken] = useState("");
  const [validating, setValidating] = useState(true);
  const [tokenError, setTokenError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const isEmployer = type === "employer";
  const accentBg = isEmployer ? "bg-blue-600/10" : "bg-primary/10";
  const accentText = isEmployer ? "text-blue-600" : "text-primary";
  const btnClass = isEmployer ? "bg-blue-600 hover:bg-blue-700" : "";
  const Icon = isEmployer ? Building2 : User;
  const loginPath = isEmployer ? "/employer-login" : "/login";
  const forgotPath = isEmployer ? "/employer-forgot-password" : "/forgot-password";
  const apiBase = isEmployer ? "/api/employers" : "/api/candidates";

  const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token") || "";
    setToken(t);
    if (!t) { setTokenError("Reset token missing from URL"); setValidating(false); return; }
    fetch(`${base}${apiBase}/reset-password/validate?token=${encodeURIComponent(t)}`)
      .then(r => r.json())
      .then((res: any) => { if (!res.valid) setTokenError(res.error || "Invalid reset link"); })
      .catch(() => setTokenError("Could not validate reset link"))
      .finally(() => setValidating(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    setLoading(true);
    try {
      const r = await fetch(`${base}${apiBase}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { setError(data.error || "Reset failed"); return; }
      setDone(true);
      setTimeout(() => navigate(loginPath), 2500);
    } catch (err: any) {
      setError(err?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 ${isEmployer ? "via-blue-50/30" : "via-green-50/30"} to-white`}>
      <div className="flex items-center justify-center min-h-[80vh] px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
            <div className="text-center mb-8">
              <div className={`w-16 h-16 rounded-2xl ${accentBg} flex items-center justify-center mx-auto mb-4`}>
                <Icon className={`w-8 h-8 ${accentText}`} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 font-display">Set New Password</h1>
              <p className="text-slate-500 mt-2 text-sm">Choose a strong password for your {isEmployer ? "employer" : "candidate"} account</p>
            </div>

            {validating ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-slate-600">Validating link…</span>
              </div>
            ) : tokenError ? (
              <div className="space-y-5">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3" data-testid="token-error">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <p className="font-medium">{tokenError}</p>
                    <p className="mt-1 text-xs text-red-700">Please request a new password reset link.</p>
                  </div>
                </div>
                <Link href={forgotPath}>
                  <Button className={`w-full py-3 rounded-xl ${btnClass}`}>Request New Link</Button>
                </Link>
                <Link href={loginPath}>
                  <Button variant="outline" className="w-full py-3 rounded-xl">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
                  </Button>
                </Link>
              </div>
            ) : done ? (
              <div className="space-y-5">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3" data-testid="reset-done">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-800">Password reset successfully! Redirecting to sign in…</div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg" data-testid="reset-error">{error}</div>}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor="new-password">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input id="new-password" type={showPassword ? "text" : "password"} placeholder="At least 6 characters"
                      value={password} onChange={e => setPassword(e.target.value)}
                      className="pl-10 pr-10 bg-slate-50" required minLength={6} autoFocus
                      data-testid="input-password" />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor="confirm-password">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input id="confirm-password" type={showPassword ? "text" : "password"} placeholder="Re-enter your new password"
                      value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                      className="pl-10 bg-slate-50" required minLength={6}
                      data-testid="input-confirm" />
                  </div>
                </div>

                <Button type="submit" className={`w-full py-3 text-base rounded-xl ${btnClass}`} disabled={loading} data-testid="button-reset">
                  {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                  {loading ? "Resetting…" : "Reset Password"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
