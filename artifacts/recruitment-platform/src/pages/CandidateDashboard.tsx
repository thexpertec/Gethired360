import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";

import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SectionWrapper } from "@/components/dashboard/SectionWrapper";
import { BasicInfoForm, OverviewForm, AddressForm } from "@/components/dashboard/ProfileForms";
import {
  EducationSection, ExperienceSection, SkillsSection,
  CertificationsSection, ProjectsSection, StrengthsSection,
  PreferencesSection, PrivacySection, InsightsSection, CVDownloadSection,
} from "@/components/dashboard/SectionForms";
import { JobsForYouSection, MyApplicationsSection, SavedJobsSection } from "@/components/dashboard/JobsSection";
import { AccountSettingsSection } from "@/components/dashboard/AccountSettingsSection";
import { useGetCandidate } from "@workspace/api-client-react";
import {
  User, FileText, GraduationCap, Briefcase,
  Wrench, Award, FolderKanban, TrendingUp,
  Settings, Shield, PieChart, FileDown,
  AlertCircle, CheckCircle2, UserPlus,
  Sparkles, Send, Bookmark, KeyRound, MapPin, Camera,
  Share2, Copy, Check, X, Mail, Phone, Loader2,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

const PROFILE_SECTIONS = [
  { id: "insights",       label: "Profile Insights",         icon: PieChart },
  { id: "basic-info",     label: "Basic Profile",            icon: User },
  { id: "address",        label: "Address Details",          icon: MapPin },
  { id: "overview",       label: "Professional Overview",    icon: FileText },
  { id: "education",      label: "Education Details",        icon: GraduationCap },
  { id: "experience",     label: "Work Experience",          icon: Briefcase },
  { id: "skills",         label: "Skills & Expertise",       icon: Wrench },
  { id: "certifications", label: "Certifications",           icon: Award },
  { id: "projects",       label: "Portfolio / Projects",     icon: FolderKanban },
  { id: "strengths",      label: "Strengths & Improvements", icon: TrendingUp },
  { id: "preferences",   label: "Job Preferences",          icon: Settings },
  { id: "privacy",        label: "Visibility & Privacy",     icon: Shield },
  { id: "documents",      label: "Download CV",              icon: FileDown },
];

const PORTAL_SECTIONS = [
  { id: "jobs",           label: "Jobs for You",             icon: Sparkles },
  { id: "applications",   label: "My Applications",          icon: Send },
  { id: "saved-jobs",     label: "Saved Jobs",               icon: Bookmark },
  { id: "account",        label: "Account Settings",         icon: KeyRound },
];

const ALL_SECTIONS = [...PROFILE_SECTIONS, ...PORTAL_SECTIONS];

export default function CandidateDashboard() {
  const [, params] = useRoute("/candidate/:id");
  const id = params?.id ? parseInt(params.id, 10) : NaN;
  const [activeSection, setActiveSection] = useState("insights");
  const [shareOpen, setShareOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [verifyModal, setVerifyModal] = useState<{ type: "email" | "phone"; step: "send" | "verify" } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpHint, setOtpHint] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  const [adminImpersonated, setAdminImpersonated] = useState(false);
  const [adminCheckDone, setAdminCheckDone] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    const adminToken = url.searchParams.get("adminToken");
    if (adminToken && !isNaN(id)) {
      fetch(`/api/admin/impersonate/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(d => {
          localStorage.setItem("candidateId", String(d.candidateId));
          if (d.candidateName) localStorage.setItem("candidateName", d.candidateName);
          sessionStorage.setItem("adminImpersonating", "1");
          setAdminImpersonated(true);
          url.searchParams.delete("adminToken");
          window.history.replaceState({}, "", url.toString());
        })
        .catch(() => {})
        .finally(() => setAdminCheckDone(true));
    } else {
      setAdminCheckDone(true);
    }
  }, [id]);

  const loggedInId = localStorage.getItem("candidateId");
  const isAuthed = (loggedInId && parseInt(loggedInId, 10) === id) || adminImpersonated;
  const isAdminView = adminImpersonated || sessionStorage.getItem("adminImpersonating") === "1";

  const { data, isLoading, error } = useGetCandidate(id, { query: { enabled: !isNaN(id) && !!isAuthed && adminCheckDone } });

  useEffect(() => {
    if (data && !isNaN(id)) {
      const profile: any = (data as any).profile ?? data;
      localStorage.setItem("candidateId", String(id));
      if (profile?.fullName) localStorage.setItem("candidateName", profile.fullName);
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }
    }
  }, [data, id]);

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll("section[id]");
      let current = "insights";
      sections.forEach((sec) => {
        if (window.scrollY >= (sec as HTMLElement).offsetTop - 120) {
          current = sec.getAttribute("id") || "insights";
        }
      });
      setActiveSection(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSendOtp = async (type: "email" | "phone") => {
    setOtpLoading(true);
    setOtpCode("");
    setOtpHint("");
    try {
      const res = await fetch("/api/candidates/verification/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: id, type }),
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
      const res = await fetch("/api/candidates/verification/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: id, type: verifyModal.type, code: otpCode.trim() }),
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
      qc.invalidateQueries({ queryKey: [`/api/candidates/${id}`] });
    } catch {
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  if (isNaN(id)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
          <UserPlus className="w-14 h-14 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-slate-900">No Profile Selected</h2>
          <p className="text-slate-500 mb-6">Register as a new candidate to get started.</p>
          <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition">
            Register as a Candidate
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex items-center justify-center py-16">
          <div className="bg-white p-10 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
            <Shield className="w-14 h-14 text-amber-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2 text-slate-900">Login Required</h2>
            <p className="text-slate-500 mb-6">You need to log in to access this dashboard. Looking for the public profile?</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition">
                Login
              </Link>
              <Link href={`/profile/${id}`} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition">
                View Public Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-slate-500 font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2 text-slate-900">Profile Not Found</h2>
          <p className="text-slate-500 mb-6">Candidate #{id} does not exist or could not be loaded.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/register" className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition">
              Register New Profile
            </Link>
            <Link href="/" className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const profile = (data as any).profile;
  const completionPct = (data as any).insights?.completionPercentage ?? 0;
  const missingSections: string[] = (data as any).insights?.missingSections ?? [];

  const sectionNameToId: Record<string, string> = {
    "Basic Info": "basic-info",
    "Education": "education",
    "Experience": "experience",
    "Skills": "skills",
    "Certifications": "certifications",
    "Projects": "projects",
    "Job Preferences": "preferences",
  };

  const scrollToFirstIncomplete = () => {
    const firstMissing = missingSections[0];
    if (!firstMissing) return;
    const sectionId = sectionNameToId[firstMissing] || "basic-info";
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="pt-16 flex max-w-[1400px] mx-auto">
        {/* ─── Sidebar ─────────────────────────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-200 bg-white py-5 px-3">

          {/* Profile Sections */}
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-2">Profile</p>
          <nav className="space-y-0.5">
            {PROFILE_SECTIONS.map(({ id: sid, label, icon: Icon }) => (
              <a
                key={sid}
                href={`#${sid}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  setActiveSection(sid);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${activeSection === sid ? "bg-primary/10 text-primary" : "text-slate-600 hover:text-primary hover:bg-slate-50"}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </a>
            ))}
          </nav>

          {/* Divider */}
          <div className="my-4 border-t border-slate-100" />

          {/* Portal Sections */}
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-2">Candidate Portal</p>
          <nav className="space-y-0.5">
            {PORTAL_SECTIONS.map(({ id: sid, label, icon: Icon }) => (
              <a
                key={sid}
                href={`#${sid}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  setActiveSection(sid);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${activeSection === sid ? "bg-primary/10 text-primary" : "text-slate-600 hover:text-primary hover:bg-slate-50"}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </a>
            ))}
          </nav>
        </aside>

        {/* ─── Main Content ─────────────────────────────────────────── */}
        <main className="flex-1 p-4 sm:p-8 lg:p-10 space-y-8 pb-32 min-w-0">

          {/* Profile Header */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col items-center sm:flex-row sm:items-start justify-between gap-6">
            <div className="flex flex-col items-center sm:flex-row sm:items-center gap-4 sm:gap-5 w-full sm:w-auto">
              <label className="relative group cursor-pointer shrink-0">
                <img
                  src={profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                  alt="Profile"
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm"
                />
                <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = async () => {
                      const base64 = reader.result as string;
                      try {
                        const res = await fetch(`/api/candidates/${id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ ...profile, profilePhotoUrl: base64 }),
                        });
                        if (res.ok) {
                          qc.invalidateQueries({ queryKey: [`/api/candidates/${id}`] });
                        }
                      } catch {}
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl font-bold text-slate-900">{profile.fullName}</h1>
                <p className="text-slate-500 text-sm">{profile.email}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                  {profile.emailVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Email Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => { setVerifyModal({ type: "email", step: "send" }); handleSendOtp("email"); }}
                      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Email Unverified
                    </button>
                  )}
                  {profile.phoneVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Phone Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => { setVerifyModal({ type: "phone", step: "send" }); handleSendOtp("phone"); }}
                      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Phone Unverified
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 shrink-0">
              <div className="relative">
                <button
                  onClick={() => setShareOpen(!shareOpen)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-md hover:bg-primary/90 transition w-full justify-center"
                >
                  <Share2 className="w-4 h-4" /> Share Profile
                </button>

                {shareOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShareOpen(false)} />
                    <div className="absolute right-0 top-12 z-50 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-3 space-y-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">Share on</p>
                      {[
                        { name: "WhatsApp", color: "bg-green-500", icon: "M.067 20.516c-.073.587-.117 1.177-.117 1.768 0 10.141 8.243 18.384 18.384 18.384 3.16 0 6.131-.8 8.731-2.207l9.093 2.417-2.474-8.87A18.27 18.27 0 0 0 36.317 22.3C36.317 12.16 28.074 3.917 17.933 3.917S-.451 12.16-.451 22.3c0 3.48.98 6.727 2.676 9.5", url: (u: string, t: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(t + " " + u)}` },
                        { name: "LinkedIn", color: "bg-blue-600", icon: "", url: (u: string, t: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
                        { name: "Facebook", color: "bg-blue-500", icon: "", url: (u: string, t: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
                        { name: "X (Twitter)", color: "bg-black", icon: "", url: (u: string, t: string) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}` },
                        { name: "Email", color: "bg-slate-600", icon: "", url: (u: string, t: string) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent("Check out my professional profile: " + u)}` },
                      ].map((platform) => {
                        const shareUrl = `${window.location.origin}/profile/${id}`;
                        const shareText = `Check out ${profile.fullName}'s professional profile on GetHired360`;
                        return (
                          <a
                            key={platform.name}
                            href={platform.url(shareUrl, shareText)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setShareOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition text-sm font-medium text-slate-700"
                          >
                            <span className={`w-8 h-8 rounded-lg ${platform.color} flex items-center justify-center text-white text-xs font-bold`}>
                              {platform.name[0]}
                            </span>
                            {platform.name}
                          </a>
                        );
                      })}
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/profile/${id}`);
                            setLinkCopied(true);
                            setTimeout(() => setLinkCopied(false), 2000);
                            setShareOpen(false);
                          }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition text-sm font-medium text-slate-700 w-full"
                        >
                          <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            {linkCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </span>
                          {linkCopied ? "Link Copied!" : "Copy Profile Link"}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2 w-full sm:w-60">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-600">Profile Strength</span>
                  <span className="text-primary font-bold">{completionPct}%</span>
                </div>
                <Progress value={completionPct} className="h-2.5 bg-slate-200" />
                <p className="text-xs text-slate-400">
                  {completionPct < 50 ? "Keep going! Add more sections." : completionPct < 80 ? "Good progress! Almost there." : "Great profile!"}
                </p>
              </div>
            </div>
          </div>

          {/* ── Profile Sections ─────────────────────────────────── */}
          <div className="space-y-8">

            <section id="insights">
              <SectionWrapper id="s-insights" title="Profile Strength & AI Insights" icon={PieChart}>
                <InsightsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="basic-info">
              <SectionWrapper id="s1" title="Basic Profile Information" icon={User}>
                <BasicInfoForm profile={profile} />
              </SectionWrapper>
            </section>

            <section id="address">
              <SectionWrapper id="s1b" title="Address Details" icon={MapPin}>
                <AddressForm profile={profile} />
              </SectionWrapper>
            </section>

            <section id="overview">
              <SectionWrapper id="s2" title="Professional Overview" icon={FileText}>
                <OverviewForm profile={profile} />
              </SectionWrapper>
            </section>

            <section id="education">
              <SectionWrapper id="s3" title="Education Details" icon={GraduationCap}>
                <EducationSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="experience">
              <SectionWrapper id="s4" title="Work Experience" icon={Briefcase}>
                <ExperienceSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="skills">
              <SectionWrapper id="s5" title="Skills & Expertise" icon={Wrench}>
                <SkillsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="certifications">
              <SectionWrapper id="s6" title="Certifications & Courses" icon={Award}>
                <CertificationsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="projects">
              <SectionWrapper id="s7" title="Portfolio / Projects" icon={FolderKanban}>
                <ProjectsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="strengths">
              <SectionWrapper id="s8" title="Strengths & Areas of Improvement" icon={TrendingUp}>
                <StrengthsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="preferences">
              <SectionWrapper id="s9" title="Job Preferences" icon={Settings}>
                <PreferencesSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="privacy">
              <SectionWrapper id="s10" title="Visibility, Privacy & Security" icon={Shield}>
                <PrivacySection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="documents">
              <SectionWrapper id="s11" title="Download CV (PDF)" icon={FileDown}>
                <CVDownloadSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* ── Portal Sections divider ────────────────────────── */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative flex justify-center">
                <span className="bg-slate-50 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">Candidate Portal</span>
              </div>
            </div>

            <section id="jobs">
              <SectionWrapper id="s-jobs" title="Jobs for You" icon={Sparkles}>
                <JobsForYouSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="applications">
              <SectionWrapper id="s-applications" title="My Applications" icon={Send}>
                <MyApplicationsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="saved-jobs">
              <SectionWrapper id="s-saved" title="Saved Jobs" icon={Bookmark}>
                <SavedJobsSection candidateId={id} />
              </SectionWrapper>
            </section>

            <section id="account">
              <SectionWrapper id="s-account" title="Account Settings" icon={KeyRound}>
                <AccountSettingsSection candidateId={id} profile={profile} />
              </SectionWrapper>
            </section>

          </div>
        </main>
      </div>
      {/* Sticky Profile Completion CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        {completionPct < 100 ? (
          <div className="bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    You Can't be Shortlisted for Interview With Incomplete Profile
                  </span>
                  <span className="text-xs font-bold text-primary">{completionPct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-700" style={{ width: `${completionPct}%` }} />
                </div>
              </div>
              <button
                onClick={scrollToFirstIncomplete}
                className="w-full sm:w-auto shrink-0 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
              >
                Complete Your Profile
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
                All Set! Your Profile is Complete
              </div>
              <Link href={`/candidate/${id}#jobs`} className="w-full sm:w-auto shrink-0 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors shadow-md shadow-primary/20 text-center" onClick={() => setActiveSection("jobs")}>
                Jobs for You
              </Link>
            </div>
          </div>
        )}
      </div>

      {verifyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setVerifyModal(null); setOtpCode(""); setOtpHint(""); }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {verifyModal.type === "email" ? <Mail className="w-5 h-5 text-primary" /> : <Phone className="w-5 h-5 text-primary" />}
                <h3 className="text-lg font-bold">Verify {verifyModal.type === "email" ? "Email" : "Phone"}</h3>
              </div>
              <button onClick={() => { setVerifyModal(null); setOtpCode(""); setOtpHint(""); }} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {verifyModal.step === "send" && otpLoading && (
              <div className="flex flex-col items-center gap-3 py-8">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-sm text-slate-500">Sending verification code...</p>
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
                    className="w-full h-12 text-center text-xl font-bold tracking-[0.5em] border-2 rounded-xl px-4 focus:outline-none focus:border-primary transition-colors"
                    autoFocus
                  />
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={otpCode.length !== 6 || otpLoading}
                  className="w-full py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {otpLoading ? "Verifying..." : "Verify"}
                </button>

                <button
                  onClick={() => handleSendOtp(verifyModal.type)}
                  disabled={otpLoading}
                  className="w-full text-sm text-slate-500 hover:text-primary transition-colors"
                >
                  Didn't receive the code? Resend
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <WhatsAppButton />
    </div>
  );
}
