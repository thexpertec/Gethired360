import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCreateCandidate } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowRight, User, Mail, Phone, CreditCard, Loader2, CheckCircle2 } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const { mutate: createCandidate, isPending } = useCreateCandidate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    cnic: "",
    gender: "",
    city: "",
    dateOfBirth: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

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
    if (!formData.cnic.trim()) e.cnic = "CNIC / ID number is required";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    createCandidate(
      {
        data: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          cnic: formData.cnic,
          gender: formData.gender || null,
          city: formData.city || null,
          dateOfBirth: formData.dateOfBirth || null,
          emailVerified: false,
          phoneVerified: false,
          profileStatus: "draft",
        },
      },
      {
        onSuccess: (data: any) => {
          localStorage.setItem("candidateId", String(data.id));
          localStorage.setItem("candidateName", formData.fullName || "");
          setDone(true);
          setTimeout(() => setLocation(`/candidate/${data.id}`), 1500);
        },
        onError: (err: any) => {
          setErrors({ form: err?.data?.message || "Registration failed. This email might already be registered." });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-lg mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Create Your Profile</h1>
            <p className="mt-2 text-slate-500">Start building your professional candidate profile. It only takes a minute.</p>
          </div>

          {done ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 mb-2">Profile Created!</h2>
              <p className="text-slate-500">Taking you to your dashboard...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
              {errors.form && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {errors.form}
                </div>
              )}

              {/* Full Name */}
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
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors.fullName ? "border-red-400" : "border-slate-200"}`}
                  />
                </div>
                {errors.fullName && <p className="text-xs text-red-500">{errors.fullName}</p>}
              </div>

              {/* Email */}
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
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors.email ? "border-red-400" : "border-slate-200"}`}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="+92-300-0000000"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors.phone ? "border-red-400" : "border-slate-200"}`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
              </div>

              {/* CNIC */}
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
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${errors.cnic ? "border-red-400" : "border-slate-200"}`}
                  />
                </div>
                {errors.cnic && <p className="text-xs text-red-500">{errors.cnic}</p>}
              </div>

              {/* Gender + City in a row */}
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

              {/* Date of Birth */}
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
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Creating profile...</>
                ) : (
                  <>Create My Profile <ArrowRight className="w-5 h-5" /></>
                )}
              </button>

              <p className="text-center text-sm text-slate-500">
                Already have a profile?{" "}
                <Link href="/candidates" className="text-primary font-medium hover:underline">
                  Browse profiles
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
