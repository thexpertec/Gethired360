import { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { useCMS } from "@/hooks/useCMS";
import { useSEO } from "@/hooks/useSEO";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  ArrowRight, Briefcase, MapPin, DollarSign, Clock, Search, ChevronRight, ChevronDown, ChevronUp,
  CheckCircle2, Sparkles, Target, Zap, Users, Shield, FileText, Send,
  Building2, Star, Award, Bookmark, BookmarkCheck,
  Clock3, UserPlus, Palette, Download, Eye,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════
   0. HELPERS
   ═══════════════════════════════════════════════════════════════════════════ */
function getStoredCandidate(): { id: number; name: string } | null {
  try {
    const id = localStorage.getItem("candidateId");
    const name = localStorage.getItem("candidateName") || "";
    if (id && !isNaN(Number(id))) return { id: Number(id), name };
  } catch {}
  return null;
}

function getStoredEmployer(): { id: number } | null {
  try {
    const id = localStorage.getItem("employerId");
    if (id && !isNaN(Number(id))) return { id: Number(id) };
  } catch {}
  return null;
}

function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""} ago`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. HERO SLIDER
   ═══════════════════════════════════════════════════════════════════════════ */
const HERO_SLIDES = [
  {
    badge: "AI-Powered Matching",
    headline: ["Find Your Perfect", "Career Match"],
    sub: "Smart algorithms connect you with jobs that fit your skills, experience, and aspirations. No more endless scrolling.",
    gradient: "from-primary to-emerald-600",
  },
  {
    badge: "Verified Candidates",
    headline: ["Hire Top Talent", "In Record Time"],
    sub: "Access 80,000+ verified professionals across Pakistan. Post a job and get matched candidates within hours.",
    gradient: "from-emerald-700 to-primary",
  },
  {
    badge: "Complete Platform",
    headline: ["Build. Apply.", "Get Hired."],
    sub: "Create your professional profile, generate a polished CV, and apply to top companies — all in one platform.",
    gradient: "from-green-600 to-emerald-500",
  },
];

function HeroSlider() {
  const { cms } = useCMS();
  const slides = (cms.hero_slides && cms.hero_slides.length > 0) ? cms.hero_slides : HERO_SLIDES;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive(p => (p + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  const slide = slides[active] || slides[0];

  return (
    <section className="relative py-12 lg:py-16 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-green-50/50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-green-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div key={active} className="animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-8">
            <Sparkles className="w-4 h-4" />
            {slide.badge}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-extrabold text-slate-900 tracking-tight mb-6 leading-[1.1]">
            {slide.headline[0]} <br className="hidden sm:block" />
            <span className={`text-transparent bg-clip-text bg-gradient-to-r ${slide.gradient}`}>
              {slide.headline[1]}
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-500 mb-10 leading-relaxed">
            {slide.sub}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
          <button onClick={() => document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" })} className="w-full sm:w-auto px-8 py-3.5 bg-primary text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
            Find Jobs <Search className="w-5 h-5" />
          </button>
          <Link href="/employer-register" className="w-full sm:w-auto px-8 py-3.5 bg-white text-slate-900 border border-slate-200 font-semibold shadow-sm hover:border-primary/30 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
            Post a Job <Send className="w-5 h-5" />
          </Link>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} aria-label={`Go to slide ${i + 1}`} className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-8 bg-primary" : "w-2 bg-slate-300 hover:bg-slate-400"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. BRAND LOGOS SLIDER
   ═══════════════════════════════════════════════════════════════════════════ */
const BRANDS = [
  "Systems Limited", "10Pearls", "Arbisoft", "TRG Pakistan", "Netsol", "Confiz",
  "Jazz", "Daraz", "Folio3", "Tkxel", "HBL", "Contour Software",
];

function LogoSlider() {
  const { cms } = useCMS();
  const brands = (cms.trust_brands && cms.trust_brands.length > 0) ? cms.trust_brands : BRANDS;
  return (
    <section className="py-10 bg-white border-y border-slate-100 overflow-hidden">
      <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Trusted by Pakistan's top employers</p>
      <div className="relative">
        <div className="flex gap-12 animate-scroll-x">
          {[...brands, ...brands].map((name, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0 px-6 py-3 rounded-xl bg-slate-50 border border-slate-100">
              <Building2 className="w-5 h-5 text-slate-400" />
              <span className="text-sm font-semibold text-slate-500 whitespace-nowrap">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. FEATURED JOBS
   ═══════════════════════════════════════════════════════════════════════════ */
function FeaturedJobCard({ job, stored }: { job: any; stored: { id: number; name: string } | null }) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(!!job.isSaved);

  const overview = stripHtml(job.jobOverview || job.description || "");
  const skills: string[] = job.requiredSkills ?? [];
  const postedAgo = job.createdAt ? timeAgo(job.createdAt) : "";
  const expYears = job.requiredExperienceYears
    ? `${job.requiredExperienceYears}+ Years`
    : job.experienceMin != null && job.experienceMax != null && job.experienceMax > 0
    ? `${job.experienceMin}–${job.experienceMax} Years`
    : job.experienceMin != null && job.experienceMin > 0
    ? `${job.experienceMin}+ Years`
    : "";

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!stored) { window.location.href = "/login"; return; }
    setSaving(true);
    try {
      if (saved) {
        await fetch(`/api/jobs/${job.id}/save?candidateId=${stored.id}`, { method: "DELETE" });
        setSaved(false);
      } else {
        await fetch(`/api/jobs/${job.id}/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ candidateId: stored.id }),
        });
        setSaved(true);
      }
    } catch {}
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:shadow-lg hover:border-slate-300 transition-all duration-200 flex flex-col">
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-slate-900 text-lg leading-snug group-hover:text-primary transition-colors">
            <Link href={`/job/${job.slug || job.id}`} className="hover:text-primary transition-colors">
              {job.title}
            </Link>
          </h3>
          {job.matchScore != null && job.matchScore > 0 && (
            <div className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full text-white ${job.matchScore >= 80 ? "bg-emerald-500" : job.matchScore >= 60 ? "bg-blue-500" : "bg-amber-500"}`}>
              {job.matchScore}%
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <span className="font-medium text-slate-700">{job.company}</span>
          {job.location && (
            <>
              <span className="text-slate-300">|</span>
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{job.location}</span>
            </>
          )}
        </div>

        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500">
          {expYears && <span>{expYears}</span>}
          {expYears && job.requiredEducation && <span className="text-slate-300">|</span>}
          {job.requiredEducation && <span>{job.requiredEducation}</span>}
          {(expYears || job.requiredEducation) && job.jobType && <span className="text-slate-300">|</span>}
          {job.jobType && <span>{job.jobType}</span>}
          {job.workMode && <span className="text-slate-300">|</span>}
          {job.workMode && <span>{job.workMode}</span>}
        </div>

        {overview && (
          <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{overview}</p>
        )}

        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {skills.slice(0, 3).map((s: string) => (
              <span key={s} className="px-2.5 py-1 bg-primary/5 text-primary border border-primary/10 rounded-lg text-xs font-medium">{s}</span>
            ))}
            {skills.length > 3 && (
              <span className="px-2.5 py-1 bg-slate-50 text-slate-400 rounded-lg text-xs font-medium">+{skills.length - 3}</span>
            )}
          </div>
        )}

        {postedAgo && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            Posted {postedAgo}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100">
        <Link href={`/job/${job.slug || job.id}`} className="inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
          Apply Now <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${saved ? "text-primary" : "text-slate-400 hover:text-slate-600"}`}
        >
          {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}

function FeaturedJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const stored = getStoredCandidate();

  useEffect(() => {
    const params = new URLSearchParams();
    if (stored?.id) params.set("candidateId", String(stored.id));
    const controller = new AbortController();
    fetch(`/api/jobs?${params}`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); })
      .then(d => { setJobs(d.jobs ?? []); setLoading(false); })
      .catch(e => { if (e.name !== "AbortError") setLoading(false); });
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const cats = jobs.map(j => j.industry).filter(Boolean);
    return [...new Set(cats)].sort();
  }, [jobs]);

  const filtered = jobs
    .filter(j => !activeCategory || j.industry === activeCategory)
    .filter(j => !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()) || j.location.toLowerCase().includes(search.toLowerCase()));

  const display = filtered.slice(0, 6);

  return (
    <section id="jobs" className="py-12 lg:py-16 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-700 font-semibold text-xs mb-4 uppercase tracking-wide">
            <Briefcase className="w-3.5 h-3.5" /> Featured Opportunities
          </div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">Latest Job Openings</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Discover roles that match your skills and experience. New positions added daily.</p>
        </div>

        <div className="max-w-xl mx-auto mb-10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search jobs by title, company, or location..."
              aria-label="Search jobs by title, company, or location"
              className="w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white shadow-sm"
            />
          </div>
        </div>

        {categories.length > 0 && (
          <div className="mb-10">
            <div className={`flex flex-wrap justify-center gap-2 ${!showAllCategories ? "max-h-[160px] sm:max-h-none overflow-hidden" : ""}`}>
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${!activeCategory ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-primary/40 hover:text-primary"}`}
              >
                All Jobs
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${activeCategory === cat ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-primary/40 hover:text-primary"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {categories.length > 6 && (
              <button
                onClick={() => setShowAllCategories(!showAllCategories)}
                className="sm:hidden w-full mt-3 py-2.5 bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl border border-slate-200 flex items-center justify-center gap-1.5 hover:bg-slate-200 transition-colors"
              >
                {showAllCategories ? "Show Less" : `Show All ${categories.length} Categories`}
                {showAllCategories ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : display.length === 0 ? (
          <div className="text-center py-16 text-slate-400">No jobs found matching your search.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {display.map(job => (
              <FeaturedJobCard key={job.id} job={job} stored={stored} />
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link href="/jobs" className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all">
            View All Jobs <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   HOW TO APPLY SECTION
   ═══════════════════════════════════════════════════════════════════════════ */
function HowToApplySection() {
  const stored = getStoredCandidate();
  return (
    <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-400 rounded-full blur-3xl" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-3">How to Apply for Jobs</h2>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">Follow these simple steps to find and apply for your perfect role on GetHired360</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: UserPlus, step: "1", title: "Create Your Profile", desc: "Register and build your professional profile with skills, experience, and education details." },
            { icon: FileText, step: "2", title: "Build Your CV", desc: "Use our CV Builder to create a polished, ATS-friendly resume that highlights your strengths." },
            { icon: Search, step: "3", title: "Search & Filter Jobs", desc: "Browse jobs by category, location, experience level, or use keyword search to find the right fit." },
            { icon: Send, step: "4", title: "Apply & Track", desc: "Submit your application with one click and track your status from your candidate dashboard." },
          ].map((item) => (
            <div key={item.step} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-5 hover:bg-white/15 transition-all group">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-bold text-primary/80 uppercase tracking-wider">Step {item.step}</span>
              </div>
              <h3 className="font-semibold text-white mb-1.5 text-[15px]">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-8 flex flex-wrap justify-center gap-3">
          <Link href={stored ? `/candidate/${stored.id}` : "/register"} className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
            {stored ? "Go to Dashboard" : "Get Started"} <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href={stored ? `/candidate/${stored.id}#documents` : "/#cv-builder"} className="inline-flex items-center gap-2 px-6 py-2.5 bg-white/10 text-white text-sm font-semibold rounded-xl hover:bg-white/20 border border-white/20 transition-colors">
            <FileText className="w-4 h-4" /> Build Your CV
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   6. STICKY CTA BAR
   ═══════════════════════════════════════════════════════════════════════════ */
function StickyCTABar() {
  const [visible, setVisible] = useState(false);
  const stored = getStoredCandidate();

  useEffect(() => {
    const h = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-700 transition-transform">
      <p className="text-center text-white/70 text-xs py-1.5">Looking for a Job? or Hiring Talent?</p>
      <div className="flex">
        <Link href={stored ? `/candidate/${stored.id}#jobs` : "/login"} className="flex-1 py-2.5 bg-primary text-white text-sm font-semibold text-center hover:bg-primary/90 transition-colors">
          Apply for Jobs
        </Link>
        <Link href="/employer-register" className="flex-1 py-2.5 bg-white text-slate-900 text-sm font-semibold text-center hover:bg-slate-100 transition-colors">
          Hire a Talent
        </Link>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   7. WHY ELEVATEHIRE
   ═══════════════════════════════════════════════════════════════════════════ */
function WhySection() {
  const points = [
    { icon: Shield, title: "Verified Candidates", desc: "Every profile is verified with CNIC and professional credentials for quality assurance.", color: "bg-emerald-50 text-emerald-600" },
    { icon: Zap, title: "Fast Hiring", desc: "Reduce time-to-hire by 60% with AI-powered matching that surfaces the best candidates instantly.", color: "bg-amber-50 text-amber-600" },
    { icon: Sparkles, title: "Smart Matching", desc: "Our algorithm analyzes skills, experience, education, and preferences for precision matches.", color: "bg-violet-50 text-violet-600" },
    { icon: Target, title: "Easy Process", desc: "From profile creation to application — everything streamlined into a seamless experience.", color: "bg-blue-50 text-blue-600" },
  ];

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">Why GetHired360?</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Built for Pakistan's talent ecosystem — connecting the right people to the right opportunities.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {points.map(p => (
            <div key={p.title} className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow text-center group">
              <div className={`w-14 h-14 rounded-2xl ${p.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                <p.icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{p.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   8. STATS
   ═══════════════════════════════════════════════════════════════════════════ */
function StatsSection() {
  const stats = [
    { number: "2,800+", label: "Successful Placements", icon: CheckCircle2 },
    { number: "80,000+", label: "Verified Candidates", icon: Users },
    { number: "1,200+", label: "Partner Companies", icon: Building2 },
    { number: "95%", label: "Satisfaction Rate", icon: Star },
  ];

  return (
    <section className="py-16 bg-gradient-to-r from-primary to-emerald-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <s.icon className="w-8 h-8 text-white/60 mx-auto mb-3" />
              <div className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold text-white mb-1">{s.number}</div>
              <div className="text-xs sm:text-sm text-white/70 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   9. HOW IT WORKS (TWO COLUMNS)
   ═══════════════════════════════════════════════════════════════════════════ */
function HowItWorks() {
  const stored = getStoredCandidate();
  const employerStored = getStoredEmployer();
  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">How It Works</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Whether you're looking for a job or hiring talent, we've made it simple.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Candidates */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6">
              <Users className="w-4 h-4" /> For Candidates
            </div>
            <div className="space-y-6">
              {[
                { step: "01", title: "Create Your Profile", desc: "Build a comprehensive 12-section profile showcasing your skills and experience." },
                { step: "02", title: "Get Matched", desc: "Our AI analyzes your profile and matches you with the best job opportunities." },
                { step: "03", title: "Apply & Get Hired", desc: "Apply with one click, track your applications, and land your dream job." },
              ].map((s, i) => (
                <div key={i} className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">{s.step}</div>
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1">{s.title}</h4>
                    <p className="text-sm text-slate-500">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href={stored ? `/candidate/${stored.id}` : "/register"} className="mt-8 flex sm:inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-semibold hover:bg-primary/90 transition-colors w-full sm:w-auto">
              {stored ? "Go to Dashboard" : "Start Your Profile"} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Employers */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-600 font-semibold text-sm mb-6">
              <Building2 className="w-4 h-4" /> For Employers
            </div>
            <div className="space-y-6">
              {[
                { step: "01", title: "Post Your Job", desc: "Create a detailed job listing with requirements, salary, and work mode preferences." },
                { step: "02", title: "Get Matched Candidates", desc: "Receive AI-ranked candidates that best fit your requirements within hours." },
                { step: "03", title: "Shortlist & Hire", desc: "Review profiles, schedule interviews, and hire the perfect candidate." },
              ].map((s, i) => (
                <div key={i} className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 font-bold text-sm flex items-center justify-center shrink-0">{s.step}</div>
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1">{s.title}</h4>
                    <p className="text-sm text-slate-500">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href={employerStored ? `/employer/${employerStored.id}` : "/employer-register"} className="mt-8 flex sm:inline-flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 text-white font-semibold hover:bg-violet-700 transition-colors w-full sm:w-auto">
              {employerStored ? "Employer Dashboard" : "Start Hiring"} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   10. CV BUILDER
   ═══════════════════════════════════════════════════════════════════════════ */
function CVBuilderSection() {
  const stored = getStoredCandidate();

  return (
    <section id="cv-builder" className="py-20 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-green-500/10 blur-3xl" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Professional CV Builder</h2>
            <p className="text-white/60 max-w-xl mx-auto mb-8 text-lg">Generate a polished, ATS-friendly CV from your profile in seconds. No design skills needed.</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10 max-w-3xl mx-auto">
              {[
                { icon: UserPlus, step: "1", title: "Sign Up", desc: "Create your free account" },
                { icon: FileText, step: "2", title: "Fill Profile", desc: "Add skills & experience" },
                { icon: Palette, step: "3", title: "Pick Template", desc: "Choose a professional layout" },
                { icon: Download, step: "4", title: "Download CV", desc: "Export as polished PDF" },
              ].map((item) => (
                <div key={item.step} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-3.5 text-center hover:bg-white/15 transition-all">
                  <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center mx-auto mb-2">
                    <item.icon className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <span className="text-[10px] font-bold text-primary/70 uppercase tracking-wider">Step {item.step}</span>
                  <h4 className="font-semibold text-white text-sm mt-0.5">{item.title}</h4>
                  <p className="text-xs text-white/50 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>

            <Link
              href={stored ? `/candidate/${stored.id}#documents` : "/register"}
              className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-white text-slate-900 font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              Build Your CV <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   11. HOW TO GET HIRED
   ═══════════════════════════════════════════════════════════════════════════ */
function GetHiredSection() {
  const stored = getStoredCandidate();
  const steps = [
    { icon: Users, title: "Complete Your Profile", desc: "Fill in all 12 sections for maximum visibility to employers." },
    { icon: FileText, title: "Build Your CV", desc: "Generate a professional PDF resume with one click." },
    { icon: Send, title: "Apply to Jobs", desc: "Browse matched jobs and apply with personalized cover letters." },
  ];

  return (
    <section className="py-20 lg:py-24 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">How to Get Hired?</h2>
          <p className="text-slate-500">Three simple steps to your next career move.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {steps.map((s, i) => (
            <div key={i} className="relative text-center bg-white rounded-2xl border border-slate-200 p-8 hover:shadow-md transition-shadow">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{i + 1}</div>
              <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <s.icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{s.title}</h3>
              <p className="text-sm text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href={stored ? `/candidate/${stored.id}#jobs` : "/login"} className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition-all">
            Apply for a Job <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   12. HOW TO HIRE FAST
   ═══════════════════════════════════════════════════════════════════════════ */
function HireFastSection() {
  const steps = [
    { icon: Send, title: "Post Your Job", desc: "Describe the role, requirements, and salary to attract the right candidates." },
    { icon: Users, title: "Get Matched Candidates", desc: "Our AI instantly ranks and surfaces the best-fit candidates for your role." },
    { icon: Award, title: "Shortlist & Hire", desc: "Review detailed profiles, schedule interviews, and make data-driven hiring decisions." },
  ];

  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">How to Hire Fast?</h2>
          <p className="text-slate-500">Find qualified talent in days, not months.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {steps.map((s, i) => (
            <div key={i} className="relative text-center bg-gradient-to-br from-violet-50 to-white rounded-2xl border border-violet-100 p-8 hover:shadow-md transition-shadow">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">{i + 1}</div>
              <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mx-auto mb-4">
                <s.icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{s.title}</h3>
              <p className="text-sm text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/register" className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-violet-600 text-white font-semibold shadow-md hover:bg-violet-700 transition-all">
            Post a Job <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const seo = useSEO("home");
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-primary/20">
      <SEO
        path="/"
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        image={seo.ogImage}
        googleVerification={seo.googleVerification}
        bingVerification={seo.bingVerification}
        twitterHandle={seo.twitterHandle}
      />
      <Header />
      <HeroSlider />
      <LogoSlider />
      <FeaturedJobs />
      <HowToApplySection />
      <WhySection />
      <StatsSection />
      <HowItWorks />
      <CVBuilderSection />
      <GetHiredSection />
      <HireFastSection />
      <Footer />
      <StickyCTABar />
    </div>
  );
}
