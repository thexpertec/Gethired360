import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Building2, Briefcase, FileText, User, LogOut, Mail, Phone, MapPin, Globe, Users, Loader2 } from "lucide-react";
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
  createdAt: string;
}

export default function EmployerDashboard() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [profile, setProfile] = useState<EmployerProfile | null>(null);
  const [loading, setLoading] = useState(true);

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
            <h3 className="font-bold text-slate-900 mb-1">Submit Requirements</h3>
            <p className="text-sm text-slate-500 mb-4">Tell us what you need and we'll find the perfect candidates.</p>
            <Link href={`/employer/${profile.id}/requirements`}>
              <button className="w-full py-2.5 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 transition-colors">
                Submit Requirements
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
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-sm font-medium text-slate-700">{profile.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="text-sm font-medium text-slate-700">{profile.phone || "Not set"}</p>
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
    </div>
  );
}
