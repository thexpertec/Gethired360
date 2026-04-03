import { useState, useEffect, useRef } from "react";
import { useRoute, Link, useLocation } from "wouter";
import {
  ArrowLeft, MapPin, DollarSign, Clock, Building2, Briefcase,
  GraduationCap, Calendar, ArrowRight, UserPlus, Users, Globe, Award,
  BookOpen, FileCheck, Tag, Hash, Send, CheckCircle2, X, Loader2, AlertCircle,
  ChevronLeft, ChevronRight, Target, Star, FileText, TrendingUp, Lightbulb, Sparkles,
} from "lucide-react";

import { useToast } from "@/hooks/use-toast";

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryNegotiable: boolean;
  salaryRange: string;
  jobType: string;
  workMode: string;
  industry: string;
  jobCategory: string | null;
  jobSubcategory: string | null;
  numberOfPositions: number;
  experienceLevel: string;
  experienceMin: number | null;
  experienceMax: number | null;
  requiredExperienceYears: number;
  requiredEducation: string;
  requiredDegree: string | null;
  requiredSkills: string[];
  requiredSubjects: string[];
  requiredCertifications: string[];
  optionalCertifications: string[];
  description: string;
  jobOverview: string | null;
  responsibilities: string | null;
  requirements: string | null;
  benefits: string | null;
  applicationDeadline: string | null;
  postedBy: string;
  createdAt: string;
}

const companyProfiles: Record<string, { about: string; founded: string; employees: string; headquarters: string; website: string }> = {
  "Systems Limited": { about: "Pakistan's largest IT services company, listed on PSX. Systems Limited delivers digital transformation, software development, and BPO services to Fortune 500 clients across 30+ countries.", founded: "1977", employees: "5,000+", headquarters: "Lahore, Pakistan", website: "systemsltd.com" },
  "10Pearls": { about: "A digital technology company with offices in the US, UK, and Pakistan. 10Pearls partners with startups and enterprises to build innovative software products and provides end-to-end digital services.", founded: "2004", employees: "1,500+", headquarters: "Washington D.C., USA", website: "10pearls.com" },
  "Arbisoft": { about: "A leading software development company building products for global clients including Kayak, edX, and Travelperk. Known for strong engineering culture and employee-first work environment.", founded: "2007", employees: "1,200+", headquarters: "Lahore, Pakistan", website: "arbisoft.com" },
  "TRG Pakistan": { about: "Part of The Resource Group (TRG), a global technology conglomerate. TRG Pakistan provides IT services, cloud solutions, and business process outsourcing to international clients.", founded: "2002", employees: "3,000+", headquarters: "Islamabad, Pakistan", website: "trg.com.pk" },
  "Tkxel": { about: "A fast-growing technology company specializing in mobile app development, AI/ML, and enterprise software solutions. Serving clients across the US, Europe, and Middle East.", founded: "2008", employees: "500+", headquarters: "Lahore, Pakistan", website: "tkxel.com" },
  "Jazz": { about: "Pakistan's leading digital communications company with 75M+ subscribers. A subsidiary of VEON Ltd., Jazz also operates JazzCash, one of Pakistan's largest mobile financial services platforms.", founded: "1994", employees: "4,000+", headquarters: "Islamabad, Pakistan", website: "jazz.com.pk" },
  "Netsol Technologies": { about: "A global IT services company specializing in asset finance and leasing software. Listed on NASDAQ, Netsol serves top-tier banks and financial institutions in 30+ countries.", founded: "1997", employees: "2,500+", headquarters: "Lahore, Pakistan", website: "netsoltech.com" },
  "Confiz": { about: "A technology services company focused on retail, e-commerce, and enterprise solutions. Confiz works with global brands including Walmart, Marks & Spencer, and Tesco.", founded: "2008", employees: "800+", headquarters: "Lahore, Pakistan", website: "confiz.com" },
  "Contour Software": { about: "A subsidiary of Constellation Software (TSX), Contour acquires and manages vertical market software companies globally. Operates 40+ software businesses across diverse industries.", founded: "2006", employees: "2,000+", headquarters: "Karachi, Pakistan", website: "contoursoftware.com" },
  "Inbox Business Technologies": { about: "A leading enterprise IT solutions provider in Pakistan, specializing in cloud services, cybersecurity, and managed IT infrastructure for banks and large enterprises.", founded: "2003", employees: "600+", headquarters: "Karachi, Pakistan", website: "intec.com.pk" },
  "Habib Bank Limited": { about: "Pakistan's largest private sector bank with 1,700+ branches across 15 countries. HBL offers retail, corporate, and digital banking services to millions of customers.", founded: "1941", employees: "18,000+", headquarters: "Karachi, Pakistan", website: "hbl.com" },
  "Folio3": { about: "A software development company with expertise in mobile apps, AI, and enterprise solutions. Folio3 serves clients including National Geographic, Toyota, and Jockey.", founded: "2005", employees: "900+", headquarters: "Karachi, Pakistan", website: "folio3.com" },
  "Programmers Force": { about: "An AI and enterprise software company building intelligent solutions for global clients. Known for cutting-edge work in NLP, computer vision, and blockchain technology.", founded: "2012", employees: "400+", headquarters: "Lahore, Pakistan", website: "programmersforce.com" },
  "Daraz Pakistan": { about: "Pakistan's largest e-commerce platform, backed by Alibaba Group. Daraz connects millions of buyers and sellers across Pakistan with a wide range of products and services.", founded: "2012", employees: "2,000+", headquarters: "Lahore, Pakistan", website: "daraz.pk" },
  "Dubizzle Labs": { about: "The technology arm of Dubizzle (OLX Group), building classified marketplace platforms used by millions across the Middle East and South Asia. Part of Prosus/Naspers group.", founded: "2015", employees: "500+", headquarters: "Lahore, Pakistan", website: "dubizzle.com" },
};

function RichContent({ html }: { html: string }) {
  if (html.includes("<")) {
    return <div className="text-slate-700 leading-relaxed prose prose-sm max-w-none prose-headings:text-slate-900 prose-p:text-slate-600 prose-li:text-slate-600 prose-a:text-primary" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <div className="text-slate-700 leading-relaxed">
      {html.split("\n").map((line: string, i: number) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-3" />;
        const isHeading = /^(About the Role|Responsibilities|Requirements|Benefits|Qualifications|What We Offer|Who You Are|Key Duties|Perks):?$/i.test(trimmed.replace(/:$/, ""));
        if (isHeading) return <h4 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-1">{trimmed}</h4>;
        return <p key={i} className="text-sm text-slate-600">{line}</p>;
      })}
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function formatExperience(min: number | null, max: number | null, legacy: number | null) {
  if (min != null && max != null && (min > 0 || max > 0)) {
    if (min === max) return `${min} year${min !== 1 ? "s" : ""}`;
    return `${min} – ${max} years`;
  }
  if (legacy) return `${legacy}+ years`;
  return null;
}

function RelatedJobsSlider({ jobs, currentJobId }: { jobs: any[]; currentJobId: number }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  useEffect(() => { checkScroll(); }, [jobs]);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -el.clientWidth * 0.75 : el.clientWidth * 0.75, behavior: "smooth" });
  };

  return (
    <section className="bg-slate-50 border-t border-slate-200 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 bg-primary rounded-full" />
            <h2 className="text-xl font-display font-bold text-slate-900">Similar Jobs You May Like</h2>
            <span className="text-xs font-medium text-slate-400 bg-slate-200 px-2.5 py-0.5 rounded-full">{jobs.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-4 overflow-x-auto pb-2"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {jobs.map(job => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="min-w-[300px] max-w-[340px] flex-shrink-0 block bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-primary/30 transition-all"
            >
              <h3 className="font-semibold text-slate-900 mb-1.5 line-clamp-1 text-[15px]">{job.title}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="line-clamp-1">{job.company}</span>
                {job.location && (
                  <>
                    <span className="text-slate-300">|</span>
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="line-clamp-1">{job.location}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {job.jobType && <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{job.jobType}</span>}
                {job.workMode && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">{job.workMode}</span>}
                {job.requiredExperienceYears != null && <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-xs font-medium rounded-full">{job.requiredExperienceYears}+ Years</span>}
              </div>
              {job.description && (
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{typeof job.description === "string" ? job.description.replace(/<[^>]*>/g, "").substring(0, 120) : ""}...</p>
              )}
              <div className="mt-3 text-xs font-semibold text-primary flex items-center gap-1">
                View Details <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function JobDetail() {
  const [, params] = useRoute("/job/:id");
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const candidateId = localStorage.getItem("candidateId");
  const candidateName = localStorage.getItem("candidateName");
  const isLoggedIn = !!candidateId;

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<any[]>([]);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/jobs/${params.id}`)
      .then(r => { if (!r.ok) throw new Error("Not found"); return r.json(); })
      .then(d => { setJob(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params?.id]);

  useEffect(() => {
    if (!job) return;
    fetch("/api/jobs")
      .then(r => r.json())
      .then(d => {
        const all = d.jobs ?? [];
        const related = all.filter((j: any) =>
          j.id !== job.id &&
          ((j.industry && j.industry === job.industry) ||
           (j.jobCategory && j.jobCategory === job.jobCategory))
        );
        setRelatedJobs(related.slice(0, 12));
      })
      .catch(() => {});
  }, [job]);

  const [profileMissing, setProfileMissing] = useState<string[]>([]);

  const handleApply = async () => {
    if (!candidateId || !job) return;
    setApplying(true);
    setProfileMissing([]);
    try {
      const res = await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: Number(candidateId), coverLetter }),
      });
      if (res.status === 409) {
        toast({ title: "Already applied to this job" });
        setApplied(true);
        setShowApplyModal(false);
        return;
      }
      if (res.status === 422) {
        const data = await res.json();
        if (data.error === "incomplete_profile" && data.missingFields) {
          setProfileMissing(data.missingFields);
          return;
        }
      }
      if (!res.ok) throw new Error();
      toast({ title: "Application submitted!", description: `Applied to ${job.title} at ${job.company}` });
      setApplied(true);
      setShowApplyModal(false);
      setCoverLetter("");
    } catch {
      toast({ title: "Failed to apply", variant: "destructive" });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white p-10 shadow-sm border border-slate-200 text-center max-w-md">
          <Briefcase className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-slate-900">Job Not Found</h2>
          <p className="text-slate-500 mb-6">This job listing may have been removed or is no longer available.</p>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-semibold hover:bg-primary/90 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const experienceText = formatExperience(job.experienceMin, job.experienceMax, job.requiredExperienceYears);
  const cp = companyProfiles[job.company];

  const summaryCards = [
    experienceText ? { label: "Experience", value: experienceText, icon: Briefcase } : null,
    job.requiredEducation ? { label: "Education", value: job.requiredEducation, icon: GraduationCap } : null,
    job.requiredDegree ? { label: "Degree", value: job.requiredDegree, icon: BookOpen } : null,
    (job.jobCategory || job.industry) ? { label: "Category", value: job.jobSubcategory ? `${job.jobCategory} › ${job.jobSubcategory}` : (job.jobCategory || job.industry), icon: Tag } : null,
  ].filter(Boolean) as { label: string; value: string; icon: any }[];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sm:sticky sm:top-0 z-40 bg-gradient-to-r from-primary/5 via-emerald-50 to-primary/5 border-b border-primary/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-center gap-2 text-sm">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <span className="text-slate-600">You're viewing a job that matches your profile —</span>
          <span className="font-semibold text-primary">apply now before the position is filled!</span>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-2">
        <Link href="/jobs" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary transition-colors text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>
      </div>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
        <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">

          <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 sm:px-8 py-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{job.title}</h1>
            <div className="flex items-center gap-2 text-slate-600 mb-4">
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="font-semibold text-lg">{job.company}</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {job.location && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />{job.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />{job.salaryRange}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-400" />{job.workMode}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />{job.jobType}
              </span>
              {job.numberOfPositions > 1 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                  <Hash className="w-3.5 h-3.5 text-slate-400" />{job.numberOfPositions} Positions
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-slate-500">
              <span>Posted: {formatDate(job.createdAt)}</span>
              {job.applicationDeadline && (
                <span className="text-orange-600 font-medium">Deadline: {formatDate(job.applicationDeadline)}</span>
              )}
            </div>
          </div>

          <div className="px-6 sm:px-8 py-6 space-y-8">

            {summaryCards.length > 0 && (
              <div className={`grid grid-cols-2 sm:grid-cols-${Math.min(summaryCards.length, 4)} gap-4`}>
                {summaryCards.map((card) => (
                  <div key={card.label} className="bg-slate-50 p-4 border border-slate-100 text-center">
                    <card.icon className="w-5 h-5 text-primary mx-auto mb-2" />
                    <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">{card.label}</div>
                    <div className="font-bold text-slate-800 text-sm">{card.value}</div>
                  </div>
                ))}
              </div>
            )}

            {job.jobOverview && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Job Overview</h3>
                <RichContent html={job.jobOverview} />
              </div>
            )}

            {job.description && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Job Description</h3>
                <RichContent html={job.description} />
              </div>
            )}

            {job.responsibilities && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Responsibilities</h3>
                <RichContent html={job.responsibilities} />
              </div>
            )}

            {job.requirements && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Requirements</h3>
                <RichContent html={job.requirements} />
              </div>
            )}

            {job.benefits && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Benefits</h3>
                <RichContent html={job.benefits} />
              </div>
            )}

            {job.requiredSkills?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((s: string) => (
                    <span key={s} className="px-3 py-1 bg-primary/5 text-primary font-medium text-sm border border-primary/10">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(job.requiredSubjects?.length > 0 || job.requiredCertifications?.length > 0 || job.optionalCertifications?.length > 0) && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Additional Information</h3>

                {job.requiredSubjects?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> Subjects
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSubjects.map((s: string) => (
                        <span key={s} className="px-3 py-1 bg-slate-50 text-slate-700 text-sm border border-slate-200">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {job.requiredCertifications?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5" /> Required Certifications
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredCertifications.map((s: string) => (
                        <span key={s} className="px-3 py-1 bg-orange-50 text-orange-700 text-sm border border-orange-200">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {job.optionalCertifications?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" /> Preferred Certifications
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {job.optionalCertifications.map((s: string) => (
                        <span key={s} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm border border-blue-200">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {cp && (
            <div className="px-6 sm:px-8 py-6 border-t border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" /> About {job.company}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{cp.about}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <div><span className="text-xs text-slate-400 block">Founded</span><span className="font-semibold">{cp.founded}</span></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <div><span className="text-xs text-slate-400 block">Employees</span><span className="font-semibold">{cp.employees}</span></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div><span className="text-xs text-slate-400 block">Headquarters</span><span className="font-semibold">{cp.headquarters}</span></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <div><span className="text-xs text-slate-400 block">Website</span><a href={`https://${cp.website}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">{cp.website}</a></div>
                </div>
              </div>
            </div>
          )}

          <div className="px-6 sm:px-8 py-6 bg-slate-50 border-t border-slate-200">
            {isLoggedIn ? (
              <>
                {applied ? (
                  <div className="flex items-center justify-center gap-2 px-6 py-3.5 bg-primary/10 text-primary font-bold text-base rounded-lg">
                    <CheckCircle2 className="w-5 h-5" /> Application Submitted
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => setShowApplyModal(true)}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-bold text-base hover:bg-primary/90 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" /> Apply Now
                    </button>
                    <Link href="/dashboard" className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 border-2 border-primary text-primary font-bold text-base hover:bg-primary hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" /> Go to Dashboard
                    </Link>
                  </div>
                )}
                <p className="text-center text-xs text-slate-400 mt-3">
                  Logged in as <span className="font-medium text-slate-600">{candidateName || "Candidate"}</span>
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/login" className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-bold text-base hover:bg-primary/90 transition-colors">
                    Apply Now <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/register" className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 border-2 border-primary text-primary font-bold text-base hover:bg-primary hover:text-white transition-colors">
                    <UserPlus className="w-4 h-4" /> Register Now
                  </Link>
                </div>
                <p className="text-center text-xs text-slate-400 mt-3">Sign in or create an account to apply for this position</p>
              </>
            )}
          </div>
        </div>
      </main>

      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-400 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-display font-bold mb-2">How to Apply</h2>
            <p className="text-slate-300 text-sm max-w-xl mx-auto">Follow these simple steps to submit your application on GetHired360</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Sign In or Register", desc: "Create your free account or log in to your existing candidate profile." },
              { step: "2", title: "Complete Your Profile", desc: "Add your skills, experience, education, and upload your CV for better visibility." },
              { step: "3", title: "Click Apply Now", desc: "Hit the Apply Now button above, add an optional cover letter, and submit." },
              { step: "4", title: "Track Your Status", desc: "Monitor your application status in real-time from your candidate dashboard." },
            ].map(item => (
              <div key={item.step} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-white/15 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">{item.step}</span>
                  <h3 className="font-semibold text-white text-sm">{item.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {relatedJobs.length > 0 && <RelatedJobsSlider jobs={relatedJobs} currentJobId={job.id} />}

      <div className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mb-3">How to Qualify for the Right Job</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Stand out from the competition and increase your chances of landing your dream role with these tips</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {[
              { icon: Target, title: "Match Your Skills", desc: "Focus on jobs that align with your core skills and experience. Quality applications beat quantity every time.", color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
              { icon: GraduationCap, title: "Highlight Education", desc: "Ensure your qualifications match the job requirements. Include certifications and relevant courses.", color: "bg-blue-50 text-blue-600 border-blue-100" },
              { icon: Star, title: "Showcase Experience", desc: "Emphasize achievements with measurable results. Quantify your impact with numbers and metrics.", color: "bg-amber-50 text-amber-600 border-amber-100" },
              { icon: FileText, title: "Tailor Your CV", desc: "Customize your resume for each application. Use keywords from the job description to pass ATS screening.", color: "bg-purple-50 text-purple-600 border-purple-100" },
              { icon: Award, title: "Build a Strong Profile", desc: "Complete your candidate profile 100%. Profiles with photos, portfolios, and references get 3x more views.", color: "bg-rose-50 text-rose-600 border-rose-100" },
              { icon: TrendingUp, title: "Keep Skills Updated", desc: "Stay current with industry trends. Add new certifications and tools to remain competitive in your field.", color: "bg-teal-50 text-teal-600 border-teal-100" },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-5 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all">
                <div className={`w-11 h-11 rounded-xl ${item.color} border flex items-center justify-center shrink-0`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-2xl p-8 text-center border border-primary/10">
            <Lightbulb className="w-8 h-8 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">Pro Tip: Complete Your Profile for Better Matches</h3>
            <p className="text-sm text-slate-600 max-w-xl mx-auto mb-5">Candidates with complete profiles (skills, experience, education, and portfolio) receive personalized job match scores and get noticed faster by recruiters.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
                <UserPlus className="w-4 h-4" /> Create Free Account
              </Link>
              <Link href="/services" className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 border border-slate-200 transition-colors">
                View Our Services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showApplyModal && job && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => { setShowApplyModal(false); setProfileMissing([]); }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Apply for this position</h3>
                <p className="text-sm text-slate-500 mt-0.5">{job.title} at {job.company}</p>
              </div>
              <button onClick={() => { setShowApplyModal(false); setProfileMissing([]); }} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {profileMissing.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800">Complete your profile to apply</p>
                      <p className="text-xs text-amber-600 mt-0.5">The following information is required before you can apply for any job:</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 ml-7">
                    {profileMissing.map(f => (
                      <span key={f} className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-medium">{f}</span>
                    ))}
                  </div>
                  <div className="mt-3 ml-7">
                    <a href={`/candidate/${candidateId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                      Go to Dashboard to complete your profile <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
              {profileMissing.length === 0 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Letter <span className="text-slate-400 font-normal">(optional)</span></label>
                  <textarea
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                    placeholder="Tell the employer why you're a great fit for this role..."
                    rows={5}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button
                onClick={() => { setShowApplyModal(false); setProfileMissing([]); }}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              {profileMissing.length === 0 && (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {applying ? "Submitting..." : "Submit Application"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
