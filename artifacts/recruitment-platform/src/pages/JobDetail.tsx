import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import {
  ArrowLeft, MapPin, DollarSign, Clock, Building2, Briefcase,
  GraduationCap, Calendar, ArrowRight, UserPlus
} from "lucide-react";
import { WhatsAppButton } from "@/components/WhatsAppButton";

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salaryRange: string;
  jobType: string;
  workMode: string;
  industry: string;
  experienceLevel: string;
  requiredExperienceYears: number;
  requiredEducation: string;
  requiredSkills: string[];
  description: string;
  postedBy: string;
  createdAt: string;
}

export default function JobDetail() {
  const [, params] = useRoute("/job/:id");
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/jobs/${params.id}`)
      .then(r => { if (!r.ok) throw new Error("Not found"); return r.json(); })
      .then(d => { setJob(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params?.id]);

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

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors text-sm font-medium">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Link>
          <Link href="/" className="font-display font-bold text-xl text-slate-900 tracking-tight">
            GETHIRED3<span className="text-primary">6</span>0
          </Link>
          <Link href="/login" className="text-sm font-medium text-primary hover:underline">
            Sign In
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 sm:px-8 py-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{job.title}</h1>
            <div className="flex items-center gap-2 text-slate-600 mb-4">
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="font-semibold text-lg">{job.company}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />{job.location}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />{job.salaryRange}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-400" />{job.workMode}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 text-sm border border-slate-200">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />{job.jobType}
              </span>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-3 border border-slate-100 text-center">
                <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Experience</div>
                <div className="font-bold text-slate-800">{job.requiredExperienceYears}+ years</div>
              </div>
              <div className="bg-slate-50 p-3 border border-slate-100 text-center">
                <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Level</div>
                <div className="font-bold text-slate-800">{job.experienceLevel}</div>
              </div>
              <div className="bg-slate-50 p-3 border border-slate-100 text-center">
                <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Education</div>
                <div className="font-bold text-slate-800">{job.requiredEducation}+</div>
              </div>
              <div className="bg-slate-50 p-3 border border-slate-100 text-center">
                <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Industry</div>
                <div className="font-bold text-slate-800 text-sm">{job.industry}</div>
              </div>
            </div>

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

            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Job Description</h3>
              <div className="text-slate-700 leading-relaxed">
                {job.description.split("\n").map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={i} className="h-3" />;
                  const isHeading = /^(About the Role|Responsibilities|Requirements|Benefits|Qualifications|What We Offer|Who You Are|Key Duties|Perks):?$/i.test(trimmed.replace(/:$/, ""));
                  if (isHeading) return <h4 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-1">{trimmed}</h4>;
                  return <p key={i} className="text-sm text-slate-600">{line}</p>;
                })}
              </div>
            </div>

            {job.postedBy && (
              <div className="text-sm text-slate-400 pt-2 border-t border-slate-100">
                Posted by: {job.postedBy}
              </div>
            )}
          </div>

          <div className="px-6 sm:px-8 py-6 bg-slate-50 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/login" className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-bold text-base hover:bg-primary/90 transition-colors">
                Apply Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/register" className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 border-2 border-primary text-primary font-bold text-base hover:bg-primary hover:text-white transition-colors">
                <UserPlus className="w-4 h-4" /> Register Now
              </Link>
            </div>
            <p className="text-center text-xs text-slate-400 mt-3">Sign in or create an account to apply for this position</p>
          </div>
        </div>
      </main>

      <WhatsAppButton />
    </div>
  );
}
