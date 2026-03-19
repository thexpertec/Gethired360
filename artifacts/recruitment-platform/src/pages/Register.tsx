import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowRight, User, Mail, Phone, CreditCard, Loader2, CheckCircle2, Lock, Eye, EyeOff, ChevronDown } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+92", label: "PK +92", flag: "🇵🇰" },
  { code: "+1", label: "US +1", flag: "🇺🇸" },
  { code: "+44", label: "UK +44", flag: "🇬🇧" },
  { code: "+971", label: "AE +971", flag: "🇦🇪" },
  { code: "+966", label: "SA +966", flag: "🇸🇦" },
  { code: "+91", label: "IN +91", flag: "🇮🇳" },
  { code: "+61", label: "AU +61", flag: "🇦🇺" },
  { code: "+49", label: "DE +49", flag: "🇩🇪" },
  { code: "+33", label: "FR +33", flag: "🇫🇷" },
  { code: "+86", label: "CN +86", flag: "🇨🇳" },
  { code: "+81", label: "JP +81", flag: "🇯🇵" },
  { code: "+82", label: "KR +82", flag: "🇰🇷" },
  { code: "+90", label: "TR +90", flag: "🇹🇷" },
  { code: "+20", label: "EG +20", flag: "🇪🇬" },
  { code: "+234", label: "NG +234", flag: "🇳🇬" },
  { code: "+27", label: "ZA +27", flag: "🇿🇦" },
  { code: "+55", label: "BR +55", flag: "🇧🇷" },
  { code: "+52", label: "MX +52", flag: "🇲🇽" },
  { code: "+60", label: "MY +60", flag: "🇲🇾" },
  { code: "+65", label: "SG +65", flag: "🇸🇬" },
];

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const label = score <= 1 ? "Weak" : score <= 3 ? "Medium" : "Strong";
  const color = score <= 1 ? "bg-red-500" : score <= 3 ? "bg-amber-500" : "bg-emerald-500";
  const textColor = score <= 1 ? "text-red-500" : score <= 3 ? "text-amber-500" : "text-emerald-500";

  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= score ? color : "bg-slate-200"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColor}`}>{label}</p>
    </div>
  );
}

export default function Register() {
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    countryCode: "+92",
    phone: "",
    password: "",
    cnic: "",
    gender: "",
    city: "",
    dateOfBirth: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (key: string, val: string) => {
    setFormData((p) => ({ ...p, [key]: val }));
    setErrors((p) => { const n = { ...p }; delete n[key]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.fullName.trim()) e.fullName = "Full name is required";
    if (!formData.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Enter a valid email";
    if (!formData.phone.trim()) e.phone = "Phone number is required";
    else if (!/^\d{7,12}$/.test(formData.phone.replace(/\s/g, ""))) e.phone = "Enter a valid phone number (digits only, 7-12 digits)";
    if (!formData.password) e.password = "Password is required";
    else if (formData.password.length < 6) e.password = "Password must be at least 6 characters";
    if (!formData.cnic.trim()) e.cnic = "CNIC / ID number is required";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/candidates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: `${formData.countryCode} ${formData.phone.replace(/\s/g, "")}`,
          password: formData.password,
          cnic: formData.cnic,
          gender: formData.gender || null,
          city: formData.city || null,
          dateOfBirth: formData.dateOfBirth || null,
          emailVerified: false,
          phoneVerified: false,
          profileStatus: "draft",
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrors({ form: err.error || "Registration failed. This email might already be registered." });
        return;
      }
      const data = await res.json();
      localStorage.setItem("candidateId", String(data.id));
      localStorage.setItem("candidateName", formData.fullName || "");
      setDone(true);
      setTimeout(() => setLocation(`/candidate/${data.id}`), 1500);
    } catch {
      setErrors({ form: "Registration failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors[field] ? "border-red-400" : "border-slate-200"}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Create Your Account</h1>
            <p className="mt-2 text-slate-500">Start building your professional candidate profile.</p>
          </div>

          {done ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 mb-2">Account Created!</h2>
              <p className="text-slate-500">Taking you to your dashboard...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
              {errors.form && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {errors.form}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => set("fullName", e.target.value)}
                    placeholder="Ahmed Hassan"
                    className={inputClass("fullName")}
                  />
                </div>
                {errors.fullName && <p className="text-xs text-red-500">{errors.fullName}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass("email")}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <select
                      value={formData.countryCode}
                      onChange={(e) => set("countryCode", e.target.value)}
                      className={`appearance-none w-[120px] pl-3 pr-8 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors.phone ? "border-red-400" : "border-slate-200"}`}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>{c.flag} {c.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d\s]/g, "");
                        set("phone", val);
                      }}
                      placeholder="3334199233"
                      className={inputClass("phone")}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">Format: {formData.countryCode} XXX XXXXXXX</p>
                {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => set("password", e.target.value)}
                    placeholder="Min 6 characters"
                    className={`${inputClass("password")} pr-10`}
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
                {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                <PasswordStrength password={formData.password} />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  CNIC / ID Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={formData.cnic}
                    onChange={(e) => set("cnic", e.target.value)}
                    placeholder="XXXXX-XXXXXXX-X"
                    className={inputClass("cnic")}
                  />
                </div>
                {errors.cnic && <p className="text-xs text-red-500">{errors.cnic}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => set("gender", e.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => set("city", e.target.value)}
                    placeholder="Karachi"
                    className="w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => set("dateOfBirth", e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Creating account...</>
                ) : (
                  <>Create My Account <ArrowRight className="w-5 h-5" /></>
                )}
              </button>

              <p className="text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link href="/login" className="text-primary font-medium hover:underline">
                  Sign In
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
