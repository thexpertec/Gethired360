import { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  ArrowRight, Briefcase, MapPin, DollarSign, Clock, Search, ChevronRight,
  CheckCircle2, Sparkles, Target, Zap, Users, Shield, FileText, Send,
  Building2, Star, Award, Bookmark, BookmarkCheck,
  Linkedin, Facebook, Youtube, Instagram, Phone, Mail, MapPinned, Clock3,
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
   1. TOP BAR
   ═══════════════════════════════════════════════════════════════════════════ */
function TopBar() {
  return (
    <div className="bg-slate-900 text-white text-center py-2 text-xs font-medium tracking-wide">
      <span className="block sm:inline opacity-80">Pakistan's fastest-growing recruitment platform</span>
      <span className="hidden sm:inline mx-2 opacity-40">|</span>
      <Link href="/register" className="block sm:inline text-primary hover:underline font-semibold">Join 80,000+ candidates today</Link>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. HEADER (STICKY)
   ═══════════════════════════════════════════════════════════════════════════ */
function Header() {
  const [scrolled, setScrolled] = useState(false);
  const stored = getStoredCandidate();
  const isGuest = !stored;
  const showMobileStickyButtons = isGuest && scrolled;

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const logoBar = (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
      <Link href="/" className="flex items-center gap-2 group">
        <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-10 sm:h-12 group-hover:scale-105 transition-transform" />
      </Link>

      <nav className="hidden md:flex items-center gap-1">
        {[
          { label: "Home", href: "/" },
          { label: "Jobs", href: "#jobs" },
          { label: "CV Builder", href: "#cv-builder" },
          { label: "How It Works", href: "#how-it-works" },
        ].map(link => (
          <a key={link.label} href={link.href} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary rounded-lg hover:bg-primary/5 transition-colors">
            {link.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {stored ? (
          <Link href={`/candidate/${stored.id}`} className="px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition-colors">
            My Dashboard
          </Link>
        ) : (
          <Link href="/login" className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-primary transition-colors">
            Sign In
          </Link>
        )}
        <Link href="/register" className="hidden sm:flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white font-semibold text-sm shadow-md shadow-primary/20 hover:bg-primary/90 hover:-translate-y-0.5 transition-all">
          Post a Job <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  if (showMobileStickyButtons) {
    return (
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100">
        <div className="sm:hidden flex">
          <Link href="/register" className="flex-1 py-2 bg-primary text-white text-xs font-semibold text-center">
            Register
          </Link>
          <Link href="/login" className="flex-1 py-2 bg-slate-900 text-white text-xs font-semibold text-center">
            Sign In
          </Link>
        </div>
        <div className="hidden sm:block">
          {logoBar}
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100" : "bg-white"}`}>
      {logoBar}
    </header>
  );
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
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive(p => (p + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const slide = HERO_SLIDES[active];

  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-green-50/50">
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
          <Link href="#jobs" className="w-full sm:w-auto px-8 py-3.5 bg-primary text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
            Find Jobs <Search className="w-5 h-5" />
          </Link>
          <Link href="/register" className="w-full sm:w-auto px-8 py-3.5 bg-white text-slate-900 border border-slate-200 font-semibold shadow-sm hover:border-primary/30 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
            Post a Job <Send className="w-5 h-5" />
          </Link>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {HERO_SLIDES.map((_, i) => (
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
  return (
    <section className="py-10 bg-white border-y border-slate-100 overflow-hidden">
      <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Trusted by Pakistan's top employers</p>
      <div className="relative">
        <div className="flex gap-12 animate-scroll-x">
          {[...BRANDS, ...BRANDS].map((name, i) => (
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
            <Link href={`/job/${job.id}`} className="hover:text-primary transition-colors">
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
        <Link href={`/job/${job.id}`} className="inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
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
    <section id="jobs" className="py-20 lg:py-28 bg-gradient-to-b from-white to-slate-50">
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
          <div className="flex flex-wrap justify-center gap-2 mb-10">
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
          <Link href={stored ? `/candidate/${stored.id}#jobs` : "/login"} className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all">
            View All Jobs <ChevronRight className="w-5 h-5" />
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
        <Link href="/register" className="flex-1 py-2.5 bg-white text-slate-900 text-sm font-semibold text-center hover:bg-slate-100 transition-colors">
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
            <Link href="/register" className="mt-8 flex sm:inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-semibold hover:bg-primary/90 transition-colors w-full sm:w-auto">
              Start Your Profile <ArrowRight className="w-4 h-4" />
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
            <Link href="/register" className="mt-8 flex sm:inline-flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 text-white font-semibold hover:bg-violet-700 transition-colors w-full sm:w-auto">
              Start Hiring <ArrowRight className="w-4 h-4" />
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
          <Link href={stored ? `/candidate/${stored.id}#jobs` : "/register"} className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition-all">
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
   13. FOOTER
   ═══════════════════════════════════════════════════════════════════════════ */
function Footer() {
  const stored = getStoredCandidate();

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-12 brightness-0 invert" />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">Pakistan's intelligent recruitment platform connecting top talent with leading employers.</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">For Candidates</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><a href="#jobs" className="hover:text-primary transition-colors">Browse Jobs</a></li>
              <li><a href="#cv-builder" className="hover:text-primary transition-colors">CV Builder</a></li>
              <li><Link href={stored ? `/candidate/${stored.id}` : "/register"} className="hover:text-primary transition-colors">My Dashboard</Link></li>
              <li><Link href="/register" className="hover:text-primary transition-colors">Create Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">For Employers</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/register" className="hover:text-primary transition-colors">Post a Job</Link></li>
              <li><a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/help" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2"><Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>0325 5088848<br/>0326 5088848</span></li>
              <li className="flex items-start gap-2"><Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" /><a href="mailto:info@gethired360.com" className="hover:text-primary transition-colors">info@gethired360.com</a></li>
              <li className="flex items-start gap-2"><MapPinned className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>Islamabad, Pakistan</span></li>
              <li className="flex items-start gap-2"><MapPinned className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>Hull, UK</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col items-center gap-6">
          <div className="flex items-center justify-center gap-4">
            <a href="#" aria-label="YouTube" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-red-600 transition-colors"><Youtube className="w-6 h-6" /></a>
            <a href="#" aria-label="Google Profile" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-blue-500 transition-colors">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-blue-700 transition-colors"><Linkedin className="w-6 h-6" /></a>
            <a href="#" aria-label="Facebook" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-blue-600 transition-colors"><Facebook className="w-6 h-6" /></a>
            <a href="#" aria-label="Instagram" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-pink-600 transition-colors"><Instagram className="w-6 h-6" /></a>
            <a href="#" aria-label="WhatsApp Channel" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-green-600 transition-colors">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
            </a>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4">
            <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} GetHired360. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <Link href="/login" className="hover:text-primary transition-colors">Sign In</Link>
              <Link href="/register" className="hover:text-primary transition-colors">Register</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-primary/20">
      <TopBar />
      <Header />
      <HeroSlider />
      <LogoSlider />
      <FeaturedJobs />
      <WhySection />
      <StatsSection />
      <HowItWorks />
      <CVBuilderSection />
      <GetHiredSection />
      <HireFastSection />
      <Footer />
      <WhatsAppButton />
      <StickyCTABar />
    </div>
  );
}
