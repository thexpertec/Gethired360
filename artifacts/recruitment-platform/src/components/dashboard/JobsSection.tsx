import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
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
    pending:     { label: "Pending",     cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
    reviewed:    { label: "Reviewed",    cls: "bg-blue-50 text-blue-700 border-blue-200" },
    shortlisted: { label: "Shortlisted", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    rejected:    { label: "Rejected",    cls: "bg-red-50 text-red-700 border-red-200" },
    interview:   { label: "Interview",   cls: "bg-purple-50 text-purple-700 border-purple-200" },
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

  const isApplied = !!job.applicationStatus;
  const isSaved = job.isSaved;

  const handleApply = async () => {
    setApplying(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId, coverLetter }),
      });
      if (res.status === 409) { toast({ title: "Already applied to this job" }); return; }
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
      <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-bold text-slate-800 text-base leading-tight">{job.title}</h3>
              {job.matchScore && <MatchBadge score={job.matchScore} />}
              {isApplied && <StatusBadge status={job.applicationStatus} />}
            </div>
            <div className="flex items-center gap-1 text-slate-600 text-sm">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium">{job.company}</span>
              <span className="text-slate-400">·</span>
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{job.location}</span>
            </div>
          </div>
          {showSavedDate && job.savedAt && (
            <div className="text-xs text-slate-400 shrink-0">
              Saved {new Date(job.savedAt).toLocaleDateString()}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-blue-50 text-blue-700">
            <Briefcase className="w-3 h-3" />{job.jobType}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-violet-50 text-violet-700">
            <Clock className="w-3 h-3" />{job.workMode}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-emerald-50 text-emerald-700">
            <DollarSign className="w-3 h-3" />{job.salaryRange}
          </span>
          {job.experienceLevel && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-amber-50 text-amber-700">
              <TrendingUp className="w-3 h-3" />{job.experienceLevel}
            </span>
          )}
        </div>

        {job.description && (
          <p className="text-slate-500 text-sm line-clamp-2 mb-3">{job.description}</p>
        )}

        {(job.requiredSkills as string[])?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {(job.requiredSkills as string[]).slice(0, 5).map((skill: string) => (
              <span key={skill} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs">{skill}</span>
            ))}
            {(job.requiredSkills as string[]).length > 5 && (
              <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded-md text-xs">+{(job.requiredSkills as string[]).length - 5} more</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-slate-100">
          {isApplied ? (
            <Btn variant="outline" size="sm" className="opacity-60 cursor-not-allowed">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Applied
            </Btn>
          ) : (
            <Btn variant="primary" size="sm" onClick={() => setShowApplyModal(true)}>
              <Send className="w-3.5 h-3.5" /> Apply Now
            </Btn>
          )}
          <Btn variant="outline" size="sm" onClick={handleSave} disabled={saving}>
            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 text-primary" /> : <Bookmark className="w-3.5 h-3.5" />}
            {isSaved ? "Saved" : "Save"}
          </Btn>
          <Btn variant="ghost" size="sm" onClick={() => setShowDetail(!showDetail)}>
            <Eye className="w-3.5 h-3.5" /> {showDetail ? "Hide" : "Details"}
          </Btn>
        </div>

        {showDetail && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Full Description</div>
              <div className="leading-relaxed">
                {job.description.split("\n").map((line: string, i: number) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={i} className="h-2" />;
                  const isHeading = /^(About the Role|Responsibilities|Requirements|Benefits|Qualifications|What We Offer|Who You Are|Key Duties|Perks):?$/i.test(trimmed.replace(/:$/, ""));
                  if (isHeading) return <h4 key={i} className="text-base font-bold text-slate-900 mt-3 mb-1">{trimmed}</h4>;
                  return <p key={i} className="text-sm text-slate-600">{line}</p>;
                })}
              </div>
            </div>
            {job.requiredExperienceYears != null && (
              <div className="text-sm text-slate-600">
                <span className="font-medium">Experience Required:</span> {job.requiredExperienceYears}+ years
              </div>
            )}
            {job.requiredEducation && (
              <div className="text-sm text-slate-600">
                <span className="font-medium">Education:</span> {job.requiredEducation}+
              </div>
            )}
            {job.postedBy && (
              <div className="text-xs text-slate-400">Posted by: {job.postedBy}</div>
            )}
          </div>
        )}
      </Card>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowApplyModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800">Apply to {job.title}</h3>
                <p className="text-sm text-slate-500">{job.company} · {job.location}</p>
              </div>
              <button onClick={() => setShowApplyModal(false)} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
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
            </div>
            <div className="flex gap-2 p-5 pt-0">
              <Btn variant="primary" className="flex-1" onClick={handleApply} disabled={applying}>
                {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {applying ? "Submitting…" : "Submit Application"}
              </Btn>
              <Btn variant="outline" onClick={() => setShowApplyModal(false)}>Cancel</Btn>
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
const APPLICATION_TIMELINE: Record<string, number> = { pending: 1, reviewed: 2, shortlisted: 3, interview: 4 };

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
    const matchFilter = filter === "all" || a.status === filter;
    return matchSearch && matchFilter;
  });

  const STATUS_FILTERS = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "reviewed", label: "Reviewed" },
    { value: "shortlisted", label: "Shortlisted" },
    { value: "interview", label: "Interview" },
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
                    {["pending", "reviewed", "shortlisted", "interview"].map((step, i) => {
                      const current = APPLICATION_TIMELINE[app.status] ?? 1;
                      const stepNum = i + 1;
                      const done = stepNum < current;
                      const active = stepNum === current;
                      return (
                        <div key={step} className="flex items-center flex-1">
                          <div className={`flex flex-col items-center gap-1 ${i > 0 ? "flex-1" : ""}`}>
                            {i > 0 && <div className={`h-0.5 w-full ${done || active ? "bg-primary" : "bg-slate-200"}`} />}
                          </div>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${done ? "bg-primary text-white" : active ? "bg-primary/20 text-primary border-2 border-primary" : "bg-slate-100 text-slate-400"}`}>
                            {done ? "✓" : stepNum}
                          </div>
                          <div className="flex flex-col items-center gap-1 flex-1">
                            {i < 3 && <div className={`h-0.5 w-full ${done ? "bg-primary" : "bg-slate-200"}`} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-1">
                    {["Pending", "Reviewed", "Shortlisted", "Interview"].map((label) => (
                      <span key={label} className="text-xs text-slate-400 text-center" style={{ width: "25%" }}>{label}</span>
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
