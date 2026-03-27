import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import DOMPurify from "dompurify";
import {
  Loader2, MapPin, Briefcase, DollarSign, Clock, Bookmark, BookmarkCheck,
  Send, ChevronRight, Star, Filter, Search, X, CheckCircle2, Clock3,
  Eye, AlertCircle, Building2, CalendarDays, FileText, TrendingUp,
} from "lucide-react";

/* ─── Shared primitives ─────────────────────────────────────────────────── */
const Card = ({ className = "", children, ...p }: any) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-5 ${className}`} {...p}>{children}</div>
);
const Btn = ({ className = "", variant = "primary", size = "md", children, ...p }: any) => {
  const base = "inline-flex items-center gap-1.5 font-medium rounded-xl transition-all focus:outline-none";
  const variants: any = {
    primary: "bg-primary text-white hover:bg-primary/90 shadow-sm",
    outline: "border border-slate-200 text-slate-700 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    green: "bg-emerald-600 text-white hover:bg-emerald-700",
    amber: "bg-amber-500 text-white hover:bg-amber-600",
  };
  const sizes: any = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-2.5 text-sm" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className} disabled:opacity-50`} {...p}>{children}</button>;
};

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { label: string; cls: string }> = {
    pending:     { label: "Applied",      cls: "bg-blue-50 text-blue-700 border-blue-200" },
    applied:     { label: "Applied",     cls: "bg-blue-50 text-blue-700 border-blue-200" },
    reviewed:    { label: "Screening",   cls: "bg-amber-50 text-amber-700 border-amber-200" },
    screening:   { label: "Screening",   cls: "bg-amber-50 text-amber-700 border-amber-200" },
    shortlisted: { label: "Shortlisted", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    interview:   { label: "Interview",   cls: "bg-purple-50 text-purple-700 border-purple-200" },
    offered:     { label: "Offered",     cls: "bg-cyan-50 text-cyan-700 border-cyan-200" },
    hired:       { label: "Hired",       cls: "bg-green-50 text-green-700 border-green-200" },
    rejected:    { label: "Rejected",    cls: "bg-red-50 text-red-700 border-red-200" },
  };
  const s = map[status] ?? map.pending;
  return <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>{s.label}</span>;
};

const MatchBadge = ({ score }: { score: number }) => {
  const cls = score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-blue-500" : score >= 40 ? "bg-amber-500" : "bg-slate-400";
  return (
    <div className={`${cls} text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1`}>
      <Star className="w-3 h-3" /> {score}% match
    </div>
  );
};

function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
}

function sanitizeHtml(html: string): string {
  if (!html) return "";
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "h1", "h2", "h3", "h4", "h5", "h6", "a", "span", "div"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
  });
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

function formatExperienceRange(min: number | null, max: number | null): string {
  if (min != null && max != null && max > 0) return `${min}–${max} Years`;
  if (min != null && min > 0) return `${min}+ Years`;
  if (max != null && max > 0) return `0–${max} Years`;
  return "";
}

/* ─── Job Card ────────────────────────────────────────────────────────────── */
function JobCard({
  job, candidateId, onApplied, onSaved, onUnsaved, showSavedDate
}: {
  job: any; candidateId: number;
  onApplied?: (jobId: number) => void;
  onSaved?: (jobId: number) => void;
  onUnsaved?: (jobId: number) => void;
  showSavedDate?: boolean;
}) {
  const { toast } = useToast();
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [showFullSummary, setShowFullSummary] = useState(false);

  const isApplied = !!job.applicationStatus;
  const isSaved = job.isSaved;

  const summary = stripHtml(job.jobOverview || job.description || "");
  const expRange = formatExperienceRange(job.experienceMin, job.experienceMax)
    || (job.requiredExperienceYears ? `${job.requiredExperienceYears}+ Years` : "");
  const postedAgo = job.createdAt ? timeAgo(job.createdAt) : "";
  const skills: string[] = job.requiredSkills ?? [];
  const categoryLabel = job.jobCategory || job.industry || "";

  const [profileMissing, setProfileMissing] = useState<string[]>([]);

  const handleApply = async () => {
    setApplying(true);
    setProfileMissing([]);
    try {
      const res = await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId, coverLetter }),
      });
      if (res.status === 409) { toast({ title: "Already applied to this job" }); return; }
      if (res.status === 422) {
        const data = await res.json();
        if (data.error === "incomplete_profile" && data.missingFields) {
          setProfileMissing(data.missingFields);
          return;
        }
      }
      if (!res.ok) throw new Error();
      toast({ title: "Application submitted!", description: `Applied to ${job.title} at ${job.company}` });
      setShowApplyModal(false);
      onApplied?.(job.id);
    } catch {
      toast({ title: "Failed to apply", variant: "destructive" });
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (isSaved) {
        await fetch(`/api/jobs/${job.id}/save?candidateId=${candidateId}`, { method: "DELETE" });
        toast({ title: "Job removed from saved" });
        onUnsaved?.(job.id);
      } else {
        const res = await fetch(`/api/jobs/${job.id}/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ candidateId }),
        });
        if (res.status === 409) { toast({ title: "Already saved" }); return; }
        toast({ title: "Job saved!" });
        onSaved?.(job.id);
      }
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-200 overflow-hidden">
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="font-bold text-slate-900 text-lg leading-tight">{job.title}</h3>
                {job.matchScore != null && job.matchScore > 0 && <MatchBadge score={job.matchScore} />}
                {isApplied && <StatusBadge status={job.applicationStatus} />}
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-medium">{job.company}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleSave}
                disabled={saving}
                className={`p-2 rounded-xl transition-colors ${isSaved ? "bg-primary/10 text-primary" : "hover:bg-slate-100 text-slate-400"}`}
                title={isSaved ? "Remove from saved" : "Save job"}
              >
                {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {job.location && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                <MapPin className="w-3 h-3 text-slate-500" />{job.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700">
              <Briefcase className="w-3 h-3" />{job.jobType}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-50 text-violet-700">
              <Building2 className="w-3 h-3" />{job.workMode}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700">
              <DollarSign className="w-3 h-3" />{job.salaryRange}
            </span>
          </div>

          {(expRange || job.requiredEducation || categoryLabel) && (
            <div className="flex flex-wrap gap-4 mb-3 py-2.5 px-3 bg-slate-50 rounded-xl">
              {expRange && (
                <div className="flex items-center gap-1.5 text-xs">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-slate-500">Experience:</span>
                  <span className="font-semibold text-slate-700">{expRange}</span>
                </div>
              )}
              {job.requiredEducation && (
                <div className="flex items-center gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-slate-500">Education:</span>
                  <span className="font-semibold text-slate-700">{job.requiredEducation}{job.requiredDegree ? ` (${job.requiredDegree})` : ""}</span>
                </div>
              )}
              {categoryLabel && (
                <div className="flex items-center gap-1.5 text-xs">
                  <Briefcase className="w-3.5 h-3.5 text-purple-500" />
                  <span className="text-slate-500">Category:</span>
                  <span className="font-semibold text-slate-700">{categoryLabel}</span>
                </div>
              )}
            </div>
          )}

          {summary && (
            <div className="mb-3">
              <p className={`text-slate-600 text-sm leading-relaxed ${showFullSummary ? "" : "line-clamp-2"}`}>{summary}</p>
              {summary.length > 150 && (
                <button
                  onClick={() => setShowFullSummary(!showFullSummary)}
                  className="text-primary text-xs font-medium mt-0.5 hover:underline"
                >
                  {showFullSummary ? "Show Less" : "Read More"}
                </button>
              )}
            </div>
          )}

          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {skills.slice(0, 5).map((skill: string) => (
                <span key={skill} className="px-2.5 py-1 bg-primary/5 text-primary border border-primary/15 rounded-lg text-xs font-medium">{skill}</span>
              ))}
              {skills.length > 5 && (
                <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-medium">+{skills.length - 5} more</span>
              )}
            </div>
          )}

          {showSavedDate && job.savedAt && (
            <div className="text-xs text-slate-400 mb-3">
              <Bookmark className="w-3 h-3 inline mr-1" />Saved {new Date(job.savedAt).toLocaleDateString()}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 bg-slate-50/80 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {isApplied ? (
              <Btn variant="outline" size="sm" className="opacity-70 cursor-not-allowed">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Applied
              </Btn>
            ) : (
              <Btn variant="primary" size="md" onClick={() => setShowApplyModal(true)}>
                <Send className="w-4 h-4" /> Apply Now
              </Btn>
            )}
            <Btn variant="ghost" size="sm" onClick={() => setShowDetail(!showDetail)}>
              <Eye className="w-3.5 h-3.5" /> {showDetail ? "Hide Details" : "View Details"}
            </Btn>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            {postedAgo && (
              <span className="flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />{postedAgo}
              </span>
            )}
            {job.numberOfPositions > 1 && (
              <span className="flex items-center gap-1">
                <Briefcase className="w-3 h-3" />{job.numberOfPositions} positions
              </span>
            )}
          </div>
        </div>

        {showDetail && (
          <div className="px-5 py-4 border-t border-slate-100 space-y-4 bg-white">
            {job.jobOverview && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Job Overview</div>
                <div className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.jobOverview) }} />
              </div>
            )}
            {job.responsibilities && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Responsibilities</div>
                <div className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.responsibilities) }} />
              </div>
            )}
            {job.requirements && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Requirements</div>
                <div className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.requirements) }} />
              </div>
            )}
            {job.benefits && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Benefits</div>
                <div className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.benefits) }} />
              </div>
            )}

            {(job.requiredExperienceYears != null || job.requiredEducation || job.applicationDeadline) && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl text-xs">
                {job.requiredExperienceYears != null && (
                  <div>
                    <span className="text-slate-500">Min Experience</span>
                    <p className="font-semibold text-slate-700">{job.requiredExperienceYears}+ years</p>
                  </div>
                )}
                {job.requiredEducation && (
                  <div>
                    <span className="text-slate-500">Education</span>
                    <p className="font-semibold text-slate-700">{job.requiredEducation}</p>
                  </div>
                )}
                {job.applicationDeadline && (
                  <div>
                    <span className="text-slate-500">Deadline</span>
                    <p className="font-semibold text-slate-700">{new Date(job.applicationDeadline).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            )}

            {(job.requiredCertifications as string[])?.length > 0 && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Required Certifications</div>
                <div className="flex flex-wrap gap-1.5">
                  {(job.requiredCertifications as string[]).map((c: string) => (
                    <span key={c} className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-md text-xs font-medium border border-amber-200">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {job.postedBy && (
              <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">Posted by: {job.postedBy}</div>
            )}

            {!isApplied && (
              <div className="pt-2">
                <Btn variant="primary" className="!flex w-full justify-center" onClick={() => setShowApplyModal(true)}>
                  <Send className="w-4 h-4" /> Apply Now
                </Btn>
              </div>
            )}
          </div>
        )}
      </div>

      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setShowApplyModal(false); setProfileMissing([]); }}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800">Apply to {job.title}</h3>
                <p className="text-sm text-slate-500">{job.company} · {job.location}</p>
              </div>
              <button onClick={() => { setShowApplyModal(false); setProfileMissing([]); }} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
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
                      Go to Dashboard to complete your profile <ChevronRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
              {profileMissing.length === 0 && (
                <>
                  <div className="p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                    Your profile information will be shared with the employer automatically.
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Cover Letter (Optional)</label>
                    <textarea
                      value={coverLetter}
                      onChange={e => setCoverLetter(e.target.value)}
                      placeholder="Add a personal message to stand out..."
                      className="w-full border border-slate-200 rounded-xl p-3 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-2 p-5 pt-0">
              {profileMissing.length === 0 && (
                <Btn variant="primary" className="flex-1" onClick={handleApply} disabled={applying}>
                  {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {applying ? "Submitting..." : "Submit Application"}
                </Btn>
              )}
              <Btn variant="outline" onClick={() => { setShowApplyModal(false); setProfileMissing([]); }}>Cancel</Btn>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Jobs For You ──────────────────────────────────────────────────────────── */
export function JobsForYouSection({ candidateId }: { candidateId: number }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [jobType, setJobType] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ candidateId: String(candidateId) });
    if (search) params.set("search", search);
    if (location) params.set("location", location);
    if (workMode) params.set("workMode", workMode);
    if (jobType) params.set("jobType", jobType);
    const res = await fetch(`/api/jobs?${params}`);
    const data = await res.json();
    setJobs(data.jobs ?? []);
    setLoading(false);
  }, [candidateId, search, location, workMode, jobType]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleApplied = (jobId: number) => setJobs(prev => prev.map(j => j.id === jobId ? { ...j, applicationStatus: "pending" } : j));
  const handleSaved = (jobId: number) => setJobs(prev => prev.map(j => j.id === jobId ? { ...j, isSaved: true } : j));
  const handleUnsaved = (jobId: number) => setJobs(prev => prev.map(j => j.id === jobId ? { ...j, isSaved: false } : j));

  const LOCATIONS = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Peshawar"];
  const WORK_MODES = ["On-site", "Remote", "Hybrid"];
  const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];

  return (
    <div className="space-y-5">
      {/* Search + Filter bar */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search job title or company..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50"
          />
        </div>
        <Btn variant="outline" size="md" onClick={() => setShowFilters(!showFilters)}>
          <Filter className="w-4 h-4" /> Filters {(location || workMode || jobType) ? `(${[location, workMode, jobType].filter(Boolean).length})` : ""}
        </Btn>
      </div>

      {showFilters && (
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Location</label>
            <select value={location} onChange={e => setLocation(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none bg-white">
              <option value="">All Locations</option>
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Work Mode</label>
            <select value={workMode} onChange={e => setWorkMode(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none bg-white">
              <option value="">All Modes</option>
              {WORK_MODES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Job Type</label>
            <select value={jobType} onChange={e => setJobType(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none bg-white">
              <option value="">All Types</option>
              {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {(location || workMode || jobType) && (
            <div className="col-span-full">
              <Btn variant="ghost" size="sm" onClick={() => { setLocation(""); setWorkMode(""); setJobType(""); }}>
                <X className="w-3.5 h-3.5" /> Clear Filters
              </Btn>
            </div>
          )}
        </div>
      )}

      {/* Jobs count */}
      {!loading && (
        <div className="text-sm text-slate-500">
          {jobs.length === 0 ? "No jobs found" : `${jobs.length} job${jobs.length !== 1 ? "s" : ""} found`}
          {jobs.some(j => j.matchScore) && " · sorted by match score"}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
      ) : jobs.length === 0 ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-700 mb-2">No Matching Jobs</h3>
          <p className="text-slate-500 text-sm mb-4 max-w-sm mx-auto">Complete more profile sections to unlock better job matches.</p>
          <div className="text-sm text-slate-500 space-y-1">
            <div className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-4 h-4 text-slate-400" /> Add more skills</div>
            <div className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-4 h-4 text-slate-400" /> Update job preferences</div>
            <div className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-4 h-4 text-slate-400" /> Add work experience</div>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} candidateId={candidateId} onApplied={handleApplied} onSaved={handleSaved} onUnsaved={handleUnsaved} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── My Applications ──────────────────────────────────────────────────────── */
const APPLICATION_TIMELINE: Record<string, number> = { pending: 1, applied: 1, reviewed: 2, screening: 2, shortlisted: 3, interview: 4, offered: 5, hired: 6 };

export function MyApplicationsSection({ candidateId }: { candidateId: number }) {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`/api/jobs/candidates/${candidateId}/applications`)
      .then(r => r.json())
      .then(d => { setApplications(d.applications ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [candidateId]);

  const filtered = applications.filter(a => {
    const matchSearch = !search || a.jobTitle.toLowerCase().includes(search.toLowerCase()) || a.company.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || a.status === filter || (filter === "applied" && a.status === "pending");
    return matchSearch && matchFilter;
  });

  const STATUS_FILTERS = [
    { value: "all", label: "All" },
    { value: "applied", label: "Applied" },
    { value: "screening", label: "Screening" },
    { value: "shortlisted", label: "Shortlisted" },
    { value: "interview", label: "Interview" },
    { value: "offered", label: "Offered" },
    { value: "hired", label: "Hired" },
    { value: "rejected", label: "Rejected" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by title or company..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${filter === f.value ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-700 mb-2">
            {applications.length === 0 ? "No Applications Yet" : "No Results"}
          </h3>
          <p className="text-slate-500 text-sm">
            {applications.length === 0 ? "Apply to jobs in the 'Jobs for You' section to track your applications here." : "Try a different filter or search term."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => (
            <Card key={app.id} className="hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-slate-800">{app.jobTitle}</span>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{app.company}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{app.location}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{app.jobType}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-slate-400 flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" /> Applied {new Date(app.appliedAt).toLocaleDateString()}
                  </div>
                  {app.interviewDate && (
                    <div className="text-xs text-purple-600 mt-1 flex items-center gap-1 justify-end">
                      <Clock3 className="w-3 h-3" /> Interview: {app.interviewDate}
                    </div>
                  )}
                </div>
              </div>

              {/* Progress tracker */}
              {app.status !== "rejected" && (
                <div className="mt-4">
                  <div className="flex items-center gap-0">
                    {["applied", "screening", "shortlisted", "interview", "offered", "hired"].map((step, i, arr) => {
                      const current = APPLICATION_TIMELINE[app.status] ?? 1;
                      const stepNum = i + 1;
                      const done = stepNum < current;
                      const active = stepNum === current;
                      return (
                        <div key={step} className="flex items-center flex-1">
                          <div className={`flex flex-col items-center gap-1 ${i > 0 ? "flex-1" : ""}`}>
                            {i > 0 && <div className={`h-0.5 w-full ${done || active ? "bg-primary" : "bg-slate-200"}`} />}
                          </div>
                          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0 transition-colors ${done ? "bg-primary text-white" : active ? "bg-primary/20 text-primary border-2 border-primary" : "bg-slate-100 text-slate-400"}`}>
                            {done ? "✓" : stepNum}
                          </div>
                          <div className="flex flex-col items-center gap-1 flex-1">
                            {i < arr.length - 1 && <div className={`h-0.5 w-full ${done ? "bg-primary" : "bg-slate-200"}`} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-1">
                    {["Applied", "Screening", "Shortlisted", "Interview", "Offered", "Hired"].map((label) => (
                      <span key={label} className="text-[10px] sm:text-xs text-slate-400 text-center" style={{ width: `${100/6}%` }}>{label}</span>
                    ))}
                  </div>
                </div>
              )}

              {app.recruiterNotes && (
                <div className="mt-3 p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                  <span className="font-medium">Note from Recruiter:</span> {app.recruiterNotes}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Saved Jobs ─────────────────────────────────────────────────────────────── */
export function SavedJobsSection({ candidateId }: { candidateId: number }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/jobs/candidates/${candidateId}/saved`);
    const data = await res.json();
    setJobs(data.jobs ?? []);
    setLoading(false);
  }, [candidateId]);

  useEffect(() => { fetchSaved(); }, [fetchSaved]);

  const handleApplied = (jobId: number) => setJobs(prev => prev.map(j => j.id === jobId ? { ...j, applicationStatus: "pending" } : j));
  const handleUnsaved = (jobId: number) => setJobs(prev => prev.filter(j => j.id !== jobId));

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
      ) : jobs.length === 0 ? (
        <Card className="text-center py-12">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-700 mb-2">No Saved Jobs</h3>
          <p className="text-slate-500 text-sm">Save jobs from "Jobs for You" to apply to them later.</p>
        </Card>
      ) : (
        <>
          <div className="text-sm text-slate-500">{jobs.length} saved job{jobs.length !== 1 ? "s" : ""}</div>
          {jobs.map(job => (
            <JobCard key={job.id} job={job} candidateId={candidateId} showSavedDate onApplied={handleApplied} onUnsaved={handleUnsaved} />
          ))}
        </>
      )}
    </div>
  );
}
