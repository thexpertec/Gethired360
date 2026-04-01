import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Building2, Briefcase, FileText, User, LogOut, Mail, Phone, MapPin, Globe, Users, Loader2, CheckCircle2, Shield, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EmployerProfile {
  id: number;
  employerName: string;
  email: string;
  phone: string;
  companyName: string;
  designation: string | null;
  industry: string | null;
  companySize: string | null;
  website: string | null;
  location: string | null;
  aboutCompany: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
}

export default function EmployerDashboard() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [profile, setProfile] = useState<EmployerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifyModal, setVerifyModal] = useState<{ type: "email" | "phone"; step: "send" | "verify" } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpHint, setOtpHint] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  useEffect(() => {
    const storedId = localStorage.getItem("employerId");
    if (!storedId || storedId !== id) {
      navigate("/employer-login");
      return;
    }
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/me/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProfile(data);
    } catch {
      toast({ title: "Failed to load profile", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("employerId");
    localStorage.removeItem("employerName");
    localStorage.removeItem("employerCompany");
    toast({ title: "Logged out successfully" });
    navigate("/employer-login");
  };

  const handleSendOtp = async (type: "email" | "phone") => {
    setOtpLoading(true);
    setOtpCode("");
    setOtpHint("");
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/verification/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employerId: Number(id), type }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || "Failed to send code", variant: "destructive" });
        setVerifyModal(null);
        return;
      }
      if (data.emailNotConfigured && data.hint) {
        setOtpHint(data.hint);
      }
      setVerifyModal({ type, step: "verify" });
      toast({ title: data.message });
    } catch {
      toast({ title: "Failed to send verification code", variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!verifyModal || !otpCode.trim()) return;
    setOtpLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/verification/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employerId: Number(id), type: verifyModal.type, code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || "Verification failed", variant: "destructive" });
        return;
      }
      toast({ title: data.message });
      setVerifyModal(null);
      setOtpCode("");
      setOtpHint("");
      fetchProfile();
    } catch {
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-500">Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-slate-900">GetHired360</span>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">Employer</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600 hidden sm:block">{profile.employerName}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {profile.employerName}</h1>
          <p className="text-slate-500 mt-1">{profile.companyName} — Employer Dashboard</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {profile.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> Email Verified
              </span>
            ) : (
              <button
                onClick={() => { setVerifyModal({ type: "email", step: "send" }); handleSendOtp("email"); }}
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" /> Verify Email
              </button>
            )}
            {profile.phoneVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> Phone Verified
              </span>
            ) : (
              <button
                onClick={() => { setVerifyModal({ type: "phone", step: "send" }); handleSendOtp("phone"); }}
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" /> Verify Phone
              </button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">Explore Packages</h3>
            <p className="text-sm text-slate-500 mb-4">View our hiring packages and choose the best plan for your needs.</p>
            <Link href="/services">
              <button className="w-full py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors">
                View Packages
              </button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">Job Requirements</h3>
            <p className="text-sm text-slate-500 mb-4">Submit new requirements or view & edit your existing ones.</p>
            <Link href={`/employer/${profile.id}/requirements`}>
              <button className="w-full py-2.5 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 transition-colors">
                Manage Requirements
              </button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">Browse Candidates</h3>
            <p className="text-sm text-slate-500 mb-4">Search our database of pre-screened, job-ready candidates.</p>
            <Link href="/contact">
              <button className="w-full py-2.5 bg-purple-600 text-white text-sm font-bold rounded-xl hover:bg-purple-700 transition-colors">
                Contact Us
              </button>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Company Profile
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <User className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Contact Person</p>
                <p className="text-sm font-medium text-slate-700">{profile.employerName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Building2 className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Company</p>
                <p className="text-sm font-medium text-slate-700">{profile.companyName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Mail className="w-4 h-4 text-slate-400" />
              <div className="flex-1">
                <p className="text-xs text-slate-400">Email</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-700">{profile.email}</p>
                  {profile.emailVerified ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-100 text-amber-600">Unverified</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Phone className="w-4 h-4 text-slate-400" />
              <div className="flex-1">
                <p className="text-xs text-slate-400">Phone</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-700">{profile.phone || "Not set"}</p>
                  {profile.phoneVerified ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : profile.phone ? (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-100 text-amber-600">Unverified</span>
                  ) : null}
                </div>
              </div>
            </div>
            {profile.industry && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Industry</p>
                  <p className="text-sm font-medium text-slate-700">{profile.industry}</p>
                </div>
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <MapPin className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="text-sm font-medium text-slate-700">{profile.location}</p>
                </div>
              </div>
            )}
            {profile.website && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <Globe className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Website</p>
                  <p className="text-sm font-medium text-slate-700">{profile.website}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {verifyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => { setVerifyModal(null); setOtpCode(""); setOtpHint(""); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Verify {verifyModal.type === "email" ? "Email Address" : "Phone Number"}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {verifyModal.type === "email" ? profile.email : profile.phone}
            </p>

            {verifyModal.step === "send" && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-3 text-slate-600">Sending verification code...</span>
              </div>
            )}

            {verifyModal.step === "verify" && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Enter the 6-digit verification code sent to your {verifyModal.type}.
                </p>

                {otpHint && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs text-amber-600 font-medium">SMTP not configured — code shown here for testing:</p>
                    <p className="text-2xl font-bold text-amber-800 tracking-widest text-center mt-1">{otpHint}</p>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Verification Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="w-full h-12 text-center text-xl font-bold tracking-[0.5em] border-2 rounded-xl px-4 focus:outline-none focus:border-blue-500 transition-colors"
                    autoFocus
                  />
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={otpCode.length !== 6 || otpLoading}
                  className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {otpLoading ? "Verifying..." : "Verify"}
                </button>

                <button
                  onClick={() => handleSendOtp(verifyModal.type)}
                  disabled={otpLoading}
                  className="w-full text-sm text-slate-500 hover:text-blue-600 transition-colors"
                >
                  Didn't receive the code? Resend
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
