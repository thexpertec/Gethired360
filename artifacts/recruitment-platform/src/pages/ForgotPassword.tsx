import { useState } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft, Loader2, CheckCircle2, User, Building2 } from "lucide-react";

type Props = { type: "candidate" | "employer" };

export default function ForgotPassword({ type }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const isEmployer = type === "employer";
  const accentBg = isEmployer ? "bg-blue-600/10" : "bg-primary/10";
  const accentText = isEmployer ? "text-blue-600" : "text-primary";
  const btnClass = isEmployer ? "bg-blue-600 hover:bg-blue-700" : "";
  const Icon = isEmployer ? Building2 : User;
  const loginPath = isEmployer ? "/employer-login" : "/login";
  const apiPath = isEmployer ? "/api/employers/forgot-password" : "/api/candidates/forgot-password";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}${apiPath}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.error || "Failed to send reset email");
        return;
      }
      setDone(true);
    } catch (err: any) {
      setError(err?.message || "Failed to send reset email");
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
              <h1 className="text-2xl font-bold text-slate-900 font-display">Forgot Password</h1>
              <p className="text-slate-500 mt-2 text-sm">Enter the email for your {isEmployer ? "employer" : "candidate"} account and we'll send you a reset link</p>
            </div>

            {done ? (
              <div className="space-y-5">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3" data-testid="reset-sent">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-800">
                    If an account with that email exists, a password reset link has been sent. The link will expire in 1 hour.
                    <p className="mt-2 text-xs text-emerald-700">Check your inbox (and spam folder).</p>
                  </div>
                </div>
                <Link href={loginPath}>
                  <Button variant="outline" className="w-full py-3 rounded-xl">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg" data-testid="reset-error">{error}</div>}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor="email">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      id="email" type="email" placeholder="Enter your email"
                      value={email} onChange={e => setEmail(e.target.value)}
                      className="pl-10 bg-slate-50" required autoFocus
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <Button type="submit" className={`w-full py-3 text-base rounded-xl ${btnClass}`} disabled={loading} data-testid="button-submit">
                  {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                  {loading ? "Sending…" : "Send Reset Link"}
                </Button>

                <div className="text-center">
                  <Link href={loginPath} className="text-sm text-slate-600 hover:text-primary inline-flex items-center gap-1">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
