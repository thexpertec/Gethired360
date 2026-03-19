import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { SectionWrapper } from "@/components/dashboard/SectionWrapper";
import { BasicInfoForm, OverviewForm } from "@/components/dashboard/ProfileForms";
import { useGetCandidate } from "@workspace/api-client-react";
import { 
  User, FileText, GraduationCap, Briefcase, 
  Wrench, Award, FolderKanban, TrendingUp, 
  Settings, Shield, ShieldCheck, PieChart, FileDown,
  AlertCircle, CheckCircle2
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function CandidateDashboard() {
  const [, params] = useRoute("/candidate/:id");
  const id = params?.id ? parseInt(params.id, 10) : 1;
  const [activeSection, setActiveSection] = useState("basic-info");
  
  const { data, isLoading, error } = useGetCandidate(id);

  // Simple scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll("section[id]");
      let currentId = "basic-info";
      
      sections.forEach((section) => {
        const sectionTop = (section as HTMLElement).offsetTop;
        if (window.scrollY >= sectionTop - 100) {
          currentId = section.getAttribute("id") || "basic-info";
        }
      });
      
      setActiveSection(currentId);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <p className="text-slate-500 font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Failed to load profile</h2>
          <p className="text-slate-600 mb-6">We couldn't retrieve your data. The API might not be connected.</p>
        </div>
      </div>
    );
  }

  const completionPct = data.insights?.completionPercentage || 65;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Navbar />
      
      <div className="pt-16 flex max-w-[1400px] mx-auto">
        <Sidebar activeSection={activeSection} />
        
        <main className="flex-1 p-4 sm:p-8 lg:p-10 space-y-10 pb-32">
          
          {/* Header & Progress */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-slide-up flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <img 
                  src={data.profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm"
                />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-slate-900">{data.profile.fullName}</h1>
                <p className="text-slate-500">{data.profile.email}</p>
              </div>
            </div>
            
            <div className="w-full sm:w-64 space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-700">Profile Strength</span>
                <span className="text-primary">{completionPct}%</span>
              </div>
              <Progress value={completionPct} className="h-2 bg-slate-200" />
            </div>
          </div>

          <div className="space-y-10">
            {/* 1. Basic Info */}
            <section id="basic-info">
              <SectionWrapper id="basic-info-wrapper" title="Basic Profile Information" icon={User}>
                <BasicInfoForm profile={data.profile} />
              </SectionWrapper>
            </section>

            {/* 2. Overview */}
            <section id="overview">
              <SectionWrapper id="overview-wrapper" title="Professional Overview" icon={FileText}>
                <OverviewForm profile={data.profile} />
              </SectionWrapper>
            </section>
            
            {/* For brevity, displaying placeholder cards for the remaining sections, assuming generic repeating list forms */}
            
            <section id="education">
              <SectionWrapper id="edu-wrapper" title="Education Details" icon={GraduationCap}>
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                   <p className="text-slate-500">Education entries will appear here.</p>
                   <button className="mt-4 text-primary font-medium hover:underline">+ Add Education</button>
                </div>
              </SectionWrapper>
            </section>

            <section id="experience">
              <SectionWrapper id="exp-wrapper" title="Work Experience" icon={Briefcase}>
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                   <p className="text-slate-500">Work experience entries will appear here.</p>
                   <button className="mt-4 text-primary font-medium hover:underline">+ Add Experience</button>
                </div>
              </SectionWrapper>
            </section>

            <section id="insights">
              <SectionWrapper id="insights-wrapper" title="AI Profile Insights" icon={PieChart}>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                    <h3 className="font-bold text-indigo-900 mb-2">Resume Score</h3>
                    <div className="text-5xl font-display font-extrabold text-indigo-600">{data.insights?.resumeScore || 85}<span className="text-xl text-indigo-400">/100</span></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4">AI Suggestions</h3>
                    <ul className="space-y-3">
                      {(data.insights?.aiSuggestions || ["Add more quantifiable achievements.", "Include industry keywords."]).map((s, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" /> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </SectionWrapper>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
