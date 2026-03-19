import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { SectionWrapper } from "@/components/dashboard/SectionWrapper";
import { BasicInfoForm, OverviewForm } from "@/components/dashboard/ProfileForms";
import {
  EducationSection, ExperienceSection, SkillsSection,
  CertificationsSection, ProjectsSection, StrengthsSection,
  PreferencesSection, PrivacySection, InsightsSection, CVDownloadSection,
} from "@/components/dashboard/SectionForms";
import { useGetCandidate } from "@workspace/api-client-react";
import {
  User, FileText, GraduationCap, Briefcase,
  Wrench, Award, FolderKanban, TrendingUp,
  Settings, Shield, PieChart, FileDown,
  AlertCircle, CheckCircle2, UserPlus,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

const NAV_SECTIONS = [
  { id: "insights",      label: "Profile Insights",         icon: PieChart },
  { id: "basic-info",    label: "Basic Profile",            icon: User },
  { id: "overview",      label: "Professional Overview",    icon: FileText },
  { id: "education",     label: "Education Details",        icon: GraduationCap },
  { id: "experience",    label: "Work Experience",          icon: Briefcase },
  { id: "skills",        label: "Skills & Expertise",       icon: Wrench },
  { id: "certifications",label: "Certifications",           icon: Award },
  { id: "projects",      label: "Portfolio / Projects",     icon: FolderKanban },
  { id: "strengths",     label: "Strengths & Improvements", icon: TrendingUp },
  { id: "preferences",   label: "Job Preferences",          icon: Settings },
  { id: "privacy",       label: "Visibility & Privacy",     icon: Shield },
  { id: "documents",     label: "Download CV",              icon: FileDown },
];

export default function CandidateDashboard() {
  const [, params] = useRoute("/candidate/:id");
  const id = params?.id ? parseInt(params.id, 10) : NaN;
  const [activeSection, setActiveSection] = useState("insights");

  const { data, isLoading, error } = useGetCandidate(id, { query: { enabled: !isNaN(id) } });

  useEffect(() => {
    if (data && !isNaN(id)) {
      const profile: any = (data as any).profile ?? data;
      localStorage.setItem("candidateId", String(id));
      if (profile?.fullName) localStorage.setItem("candidateName", profile.fullName);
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
            <Link href="/candidates" className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition">
              Browse Candidates
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const profile = (data as any).profile;
  const completionPct = (data as any).insights?.completionPercentage ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Navbar candidateId={id} />

      <div className="pt-16 flex max-w-[1400px] mx-auto">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-200 bg-white py-6 px-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-3">Profile Sections</p>
          <nav className="space-y-0.5">
            {NAV_SECTIONS.map(({ id: sid, label, icon: Icon }) => (
              <a
                key={sid}
                href={`#${sid}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  setActiveSection(sid);
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeSection === sid ? "bg-primary/10 text-primary" : "text-slate-600 hover:text-primary hover:bg-slate-50"}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8 lg:p-10 space-y-8 pb-32 min-w-0">

          {/* Profile Header */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                alt="Profile"
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
              />
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{profile.fullName}</h1>
                <p className="text-slate-500 text-sm">{profile.email}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${profile.emailVerified ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                    <CheckCircle2 className="w-3 h-3" /> Email {profile.emailVerified ? "Verified" : "Unverified"}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${profile.phoneVerified ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                    <CheckCircle2 className="w-3 h-3" /> Phone {profile.phoneVerified ? "Verified" : "Unverified"}
                  </span>
                </div>
              </div>
            </div>
            <div className="w-full sm:w-60 shrink-0 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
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

          {/* All Sections */}
          <div className="space-y-8">

            {/* 1. Profile Insights — FIRST for clear visibility */}
            <section id="insights">
              <SectionWrapper id="s-insights" title="Profile Strength & AI Insights" icon={PieChart}>
                <InsightsSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 2. Basic Info */}
            <section id="basic-info">
              <SectionWrapper id="s1" title="Basic Profile Information" icon={User}>
                <BasicInfoForm profile={profile} />
              </SectionWrapper>
            </section>

            {/* 3. Overview */}
            <section id="overview">
              <SectionWrapper id="s2" title="Professional Overview" icon={FileText}>
                <OverviewForm profile={profile} />
              </SectionWrapper>
            </section>

            {/* 4. Education */}
            <section id="education">
              <SectionWrapper id="s3" title="Education Details" icon={GraduationCap}>
                <EducationSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 5. Experience */}
            <section id="experience">
              <SectionWrapper id="s4" title="Work Experience" icon={Briefcase}>
                <ExperienceSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 6. Skills */}
            <section id="skills">
              <SectionWrapper id="s5" title="Skills & Expertise" icon={Wrench}>
                <SkillsSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 7. Certifications */}
            <section id="certifications">
              <SectionWrapper id="s6" title="Certifications & Courses" icon={Award}>
                <CertificationsSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 8. Projects */}
            <section id="projects">
              <SectionWrapper id="s7" title="Portfolio / Projects" icon={FolderKanban}>
                <ProjectsSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 9. Strengths */}
            <section id="strengths">
              <SectionWrapper id="s8" title="Strengths & Areas of Improvement" icon={TrendingUp}>
                <StrengthsSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 10. Preferences */}
            <section id="preferences">
              <SectionWrapper id="s9" title="Job Preferences" icon={Settings}>
                <PreferencesSection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 11. Privacy & Security */}
            <section id="privacy">
              <SectionWrapper id="s10" title="Visibility, Privacy & Security" icon={Shield}>
                <PrivacySection candidateId={id} />
              </SectionWrapper>
            </section>

            {/* 12. Documents */}
            <section id="documents">
              <SectionWrapper id="s11" title="Download CV (PDF)" icon={FileDown}>
                <CVDownloadSection candidateId={id} />
              </SectionWrapper>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
