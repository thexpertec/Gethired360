import { useState, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowRight, User, Mail, Phone, Loader2, CheckCircle2, Lock, Eye, EyeOff, ChevronDown, AlertCircle } from "lucide-react";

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
  { code: "+60", label: "MY +60", flag: "🇲🇽" },
  { code: "+65", label: "SG +65", flag: "🇸🇬" },
];

const PASSWORD_RULES = [
  { test: (p: string) => p.length >= 6, label: "At least 6 characters" },
  { test: (p: string) => /[A-Z]/.test(p), label: "One uppercase letter" },
  { test: (p: string) => /[0-9]/.test(p), label: "One number" },
  { test: (p: string) => /[^A-Za-z0-9]/.test(p), label: "One special character" },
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
    <div className="mt-1.5 space-y-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= score ? color : "bg-slate-200"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColor}`}>{label}</p>
      <div className="space-y-0.5">
        {PASSWORD_RULES.map(rule => (
          <p key={rule.label} className={`text-[11px] flex items-center gap-1.5 ${rule.test(password) ? "text-emerald-600" : "text-slate-400"}`}>
            {rule.test(password) ? <CheckCircle2 className="w-3 h-3" /> : <span className="w-3 h-3 rounded-full border border-slate-300 inline-block" />}
            {rule.label}
          </p>
        ))}
      </div>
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
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const validateField = useCallback((key: string, value: string): string | null => {
    switch (key) {
      case "fullName":
        if (!value.trim()) return "Full name is required";
        if (value.trim().length < 2) return "Name must be at least 2 characters";
        return null;
      case "email":
        if (!value.trim()) return "Email address is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
        return null;
      case "phone": {
        const digits = value.replace(/\s/g, "");
        if (!digits) return "Phone number is required";
        if (!/^\d+$/.test(digits)) return "Phone number must contain only digits";
        if (digits.length < 7 || digits.length > 12) return "Phone number must be 7-12 digits";
        return null;
      }
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        return null;
      default:
        return null;
    }
  }, []);

  const set = (key: string, val: string) => {
    setFormData(p => ({ ...p, [key]: val }));
    if (touched[key]) {
      const err = validateField(key, val);
      setErrors(p => {
        const n = { ...p };
        if (err) n[key] = err; else delete n[key];
        delete n.form;
        return n;
      });
    } else {
      setErrors(p => { const n = { ...p }; delete n.form; return n; });
    }
  };

  const handleBlur = (key: string) => {
    setTouched(p => ({ ...p, [key]: true }));
    const val = (formData as any)[key] || "";
    const err = validateField(key, val);
    setErrors(p => {
      const n = { ...p };
      if (err) n[key] = err; else delete n[key];
      return n;
    });
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    for (const key of ["fullName", "email", "phone", "password"]) {
      const err = validateField(key, (formData as any)[key] || "");
      if (err) e[key] = err;
    }
    return e;
  };

  const focusFirstError = (errs: Record<string, string>) => {
    const fields = ["fullName", "email", "phone", "password"];
    for (const f of fields) {
      if (errs[f] && fieldRefs.current[f]) {
        fieldRefs.current[f]?.focus();
        break;
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, phone: true, password: true });

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      focusFirstError(errs);
      return;
    }

    setLoading(true);
    setErrors({});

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
          emailVerified: false,
          phoneVerified: false,
          profileStatus: "draft",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const newErrors: Record<string, string> = {};

        if (err.fieldErrors) {
          Object.assign(newErrors, err.fieldErrors);
        }

        if (err.code === "EMAIL_EXISTS") {
          newErrors.email = err.fieldErrors?.email || "This email is already registered. Try signing in instead.";
        } else if (err.code === "PHONE_EXISTS") {
          newErrors.phone = err.fieldErrors?.phone || "This phone number is already registered";
        } else if (err.code === "VALIDATION_ERROR") {
          if (!Object.keys(newErrors).some(k => k !== "form")) {
            newErrors.form = err.error || "Please fix the errors below";
          }
        } else if (!Object.keys(newErrors).length) {
          newErrors.form = err.error || "Something went wrong. Please try again.";
        }

        if (Object.keys(newErrors).some(k => k !== "form")) {
          newErrors.form = "Please fix the highlighted errors below";
        }

        setErrors(newErrors);
        setTouched({ fullName: true, email: true, phone: true, password: true });
        focusFirstError(newErrors);
        return;
      }

      const data = await res.json();
      localStorage.setItem("candidateId", String(data.id));
      localStorage.setItem("candidateName", formData.fullName || "");
      setDone(true);
      setTimeout(() => setLocation(`/candidate/${data.id}`), 1500);
    } catch {
      setErrors({ form: "Unable to connect. Please check your internet and try again." });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 transition ${
      errors[field] && touched[field]
        ? "border-red-400 focus:ring-red-200 focus:border-red-400"
        : touched[field] && !errors[field] && (formData as any)[field]
          ? "border-emerald-300 focus:ring-emerald-200 focus:border-emerald-400"
          : "border-slate-200 focus:ring-primary/30 focus:border-primary"
    }`;

  const FieldError = ({ field }: { field: string }) => {
    if (!errors[field] || !touched[field]) return null;
    return (
      <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
        <AlertCircle className="w-3 h-3 flex-shrink-0" />
        {errors[field]}
      </p>
    );
  };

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
            <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
              {errors.form && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errors.form}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    ref={el => { fieldRefs.current.fullName = el; }}
                    type="text"
                    value={formData.fullName}
                    onChange={e => set("fullName", e.target.value)}
                    onBlur={() => handleBlur("fullName")}
                    placeholder="Ahmed Hassan"
                    className={inputClass("fullName")}
                    autoComplete="name"
                  />
                </div>
                <FieldError field="fullName" />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    ref={el => { fieldRefs.current.email = el; }}
                    type="email"
                    value={formData.email}
                    onChange={e => set("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    placeholder="you@example.com"
                    className={inputClass("email")}
                    autoComplete="email"
                  />
                </div>
                <FieldError field="email" />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <select
                      value={formData.countryCode}
                      onChange={e => set("countryCode", e.target.value)}
                      className={`appearance-none w-[120px] pl-3 pr-8 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${
                        errors.phone && touched.phone ? "border-red-400" : "border-slate-200"
                      }`}
                    >
                      {COUNTRY_CODES.map(c => (
                        <option key={c.code} value={c.code}>{c.flag} {c.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      ref={el => { fieldRefs.current.phone = el; }}
                      type="tel"
                      value={formData.phone}
                      onChange={e => {
                        const val = e.target.value.replace(/[^\d\s]/g, "");
                        set("phone", val);
                      }}
                      onBlur={() => handleBlur("phone")}
                      placeholder="3334199233"
                      className={inputClass("phone")}
                      autoComplete="tel"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">Format: {formData.countryCode} XXX XXXXXXX</p>
                <FieldError field="phone" />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    ref={el => { fieldRefs.current.password = el; }}
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={e => set("password", e.target.value)}
                    onBlur={() => handleBlur("password")}
                    placeholder="Min 6 characters"
                    className={`${inputClass("password")} pr-10`}
                    autoComplete="new-password"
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
                <FieldError field="password" />
                <PasswordStrength password={formData.password} />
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
