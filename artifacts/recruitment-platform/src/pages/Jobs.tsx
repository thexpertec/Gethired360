import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "wouter";
import {
  Search, Filter, X, ChevronDown, ChevronUp, MapPin, ArrowRight,
  Briefcase, Building2, Bookmark, BookmarkCheck, Loader2,
  UserPlus, FileText, Send, CheckCircle2, Target, GraduationCap,
  Star, Award, Lightbulb, TrendingUp, Sparkles, ChevronLeft, ChevronRight,
} from "lucide-react";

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

function JobCard({ job, stored }: { job: any; stored: { id: number; name: string } | null }) {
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
    if (!stored) { window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/login"; return; }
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
          <h3 className="font-bold text-slate-900 text-lg leading-snug">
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

function FilterSelect({ label, value, onChange, options, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  options: string[]; placeholder: string;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-slate-600 block mb-1.5">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
      >
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function CategorySlider({ title, jobs, stored }: { title: string; jobs: any[]; stored: { id: number; name: string } | null }) {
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
    const amount = el.clientWidth * 0.75;
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-xl font-display font-bold text-slate-900">{title}</h2>
          <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{jobs.length} jobs</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4 text-slate-600" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {jobs.map(job => (
          <div key={job.id} className="min-w-[320px] max-w-[360px] flex-shrink-0">
            <Link href={`/jobs/${job.id}`} className="block bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-primary/30 transition-all h-full">
              <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{job.title}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                <Building2 className="w-3.5 h-3.5" />
                <span className="line-clamp-1">{job.company}</span>
                {job.location && (
                  <>
                    <span className="text-slate-300">|</span>
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="line-clamp-1">{job.location}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {job.jobType && <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{job.jobType}</span>}
                {job.workMode && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">{job.workMode}</span>}
                {job.requiredExperienceYears && <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-xs font-medium rounded-full">{job.requiredExperienceYears}+ Years</span>}
              </div>
              {job.description && (
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{job.description.substring(0, 120)}...</p>
              )}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Jobs() {
  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    jobType: "", workMode: "", location: "", education: "",
    salaryMin: "", salaryMax: "", experience: "", degree: "",
    deadline: "", postedWithin: "",
  });
  const stored = getStoredCandidate();

  useEffect(() => {
    const params = new URLSearchParams();
    if (stored?.id) params.set("candidateId", String(stored.id));
    fetch(`/api/jobs?${params}`)
      .then(r => r.json())
      .then(d => { setAllJobs(d.jobs ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const countMap: Record<string, number> = {};
    allJobs.forEach(j => {
      const cat = j.industry || j.jobCategory;
      if (cat) countMap[cat] = (countMap[cat] || 0) + 1;
    });
    return Object.entries(countMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [allJobs]);

  const filterOptions = useMemo(() => {
    const unique = (fn: (j: any) => string | undefined) =>
      [...new Set(allJobs.map(fn).filter(Boolean))].sort() as string[];
    return {
      jobTypes: unique(j => j.jobType),
      workModes: unique(j => j.workMode),
      locations: unique(j => j.location),
      educations: unique(j => j.requiredEducation),
      degrees: unique(j => j.requiredDegree),
    };
  }, [allJobs]);

  const filtered = useMemo(() => {
    let jobs = allJobs;

    if (activeCategory) {
      jobs = jobs.filter(j => (j.industry || j.jobCategory) === activeCategory);
    }

    if (search) {
      const s = search.toLowerCase();
      jobs = jobs.filter(j =>
        j.title?.toLowerCase().includes(s) ||
        j.company?.toLowerCase().includes(s) ||
        j.industry?.toLowerCase().includes(s) ||
        j.jobCategory?.toLowerCase().includes(s) ||
        j.jobSubcategory?.toLowerCase().includes(s) ||
        j.location?.toLowerCase().includes(s) ||
        j.jobType?.toLowerCase().includes(s) ||
        j.workMode?.toLowerCase().includes(s) ||
        (j.requiredSkills as string[])?.some((sk: string) => sk.toLowerCase().includes(s))
      );
    }

    if (filters.jobType) jobs = jobs.filter(j => j.jobType === filters.jobType);
    if (filters.workMode) jobs = jobs.filter(j => j.workMode === filters.workMode);
    if (filters.location) jobs = jobs.filter(j => j.location === filters.location);
    if (filters.education) jobs = jobs.filter(j => j.requiredEducation === filters.education);
    if (filters.degree) jobs = jobs.filter(j => j.requiredDegree === filters.degree);
    if (filters.salaryMin) {
      const min = parseInt(filters.salaryMin) * 1000;
      jobs = jobs.filter(j => (j.salaryMax ?? j.salaryMin ?? 0) >= min);
    }
    if (filters.salaryMax) {
      const max = parseInt(filters.salaryMax) * 1000;
      jobs = jobs.filter(j => (j.salaryMin ?? 0) <= max);
    }
    if (filters.experience) {
      const exp = parseInt(filters.experience);
      jobs = jobs.filter(j => {
        const req = j.requiredExperienceYears ?? j.experienceMin ?? 0;
        return req <= exp;
      });
    }
    if (filters.deadline) {
      const now = new Date();
      jobs = jobs.filter(j => {
        if (!j.applicationDeadline) return filters.deadline === "no_deadline";
        const dl = new Date(j.applicationDeadline);
        if (filters.deadline === "closing_soon") {
          const daysLeft = Math.ceil((dl.getTime() - now.getTime()) / 86400000);
          return daysLeft >= 0 && daysLeft <= 7;
        }
        return dl >= now;
      });
    }
    if (filters.postedWithin) {
      const days = parseInt(filters.postedWithin);
      const cutoff = Date.now() - days * 86400000;
      jobs = jobs.filter(j => j.createdAt && new Date(j.createdAt).getTime() >= cutoff);
    }

    return jobs;
  }, [allJobs, activeCategory, search, filters]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const clearFilters = useCallback(() => {
    setFilters({
      jobType: "", workMode: "", location: "", education: "",
      salaryMin: "", salaryMax: "", experience: "", degree: "",
      deadline: "", postedWithin: "",
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="bg-gradient-to-r from-primary/5 via-emerald-50 to-primary/5 border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-center gap-2 text-sm">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <span className="text-slate-600">Discover opportunities tailored for you —</span>
          <span className="font-semibold text-primary">apply to your best matching jobs today!</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">All Job Openings</h1>
          <p className="text-slate-500">
            {loading ? "Loading jobs..." : `${filtered.length} ${filtered.length === 1 ? "job" : "jobs"} found`}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${!activeCategory ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-primary/40 hover:text-primary"}`}
            >
              All Jobs ({allJobs.length})
            </button>
            {categories.map(cat => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${activeCategory === cat.name ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-primary/40 hover:text-primary"}`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        )}

        <div className="relative w-full mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by job title, company, category, skills, location, job type, work mode..."
            className="w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white shadow-sm"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-full">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white rounded-xl text-sm font-medium text-slate-700 hover:border-primary/40 hover:text-primary transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 bg-primary text-white text-[10px] rounded-full flex items-center justify-center font-bold">{activeFilterCount}</span>
            )}
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showFilters && (
            <div className="mt-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                <FilterSelect
                  label="Job Type" value={filters.jobType}
                  onChange={v => setFilters(f => ({ ...f, jobType: v }))}
                  options={filterOptions.jobTypes} placeholder="All Types"
                />
                <FilterSelect
                  label="Work Mode" value={filters.workMode}
                  onChange={v => setFilters(f => ({ ...f, workMode: v }))}
                  options={filterOptions.workModes} placeholder="All Modes"
                />
                <FilterSelect
                  label="Location" value={filters.location}
                  onChange={v => setFilters(f => ({ ...f, location: v }))}
                  options={filterOptions.locations} placeholder="All Locations"
                />
                <FilterSelect
                  label="Education Level" value={filters.education}
                  onChange={v => setFilters(f => ({ ...f, education: v }))}
                  options={filterOptions.educations} placeholder="All Levels"
                />
                {filterOptions.degrees.length > 0 && (
                  <FilterSelect
                    label="Degree" value={filters.degree}
                    onChange={v => setFilters(f => ({ ...f, degree: v }))}
                    options={filterOptions.degrees} placeholder="All Degrees"
                  />
                )}
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Experience (Max Years)</label>
                  <input
                    type="number" min="0" max="30" placeholder="e.g. 5"
                    value={filters.experience}
                    onChange={e => setFilters(f => ({ ...f, experience: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Min Salary (K)</label>
                  <input
                    type="number" min="0" placeholder="e.g. 100"
                    value={filters.salaryMin}
                    onChange={e => setFilters(f => ({ ...f, salaryMin: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Max Salary (K)</label>
                  <input
                    type="number" min="0" placeholder="e.g. 300"
                    value={filters.salaryMax}
                    onChange={e => setFilters(f => ({ ...f, salaryMax: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Job Status</label>
                  <select
                    value={filters.deadline}
                    onChange={e => setFilters(f => ({ ...f, deadline: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  >
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="closing_soon">Closing Soon</option>
                    <option value="no_deadline">No Deadline</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Posted Within</label>
                  <select
                    value={filters.postedWithin}
                    onChange={e => setFilters(f => ({ ...f, postedWithin: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  >
                    <option value="">Any Time</option>
                    <option value="1">Last 24 Hours</option>
                    <option value="3">Last 3 Days</option>
                    <option value="7">Last Week</option>
                    <option value="14">Last 2 Weeks</option>
                    <option value="30">Last Month</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Clear Filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-700 mb-1">No jobs found</h3>
            <p className="text-sm text-slate-400 mb-4">Try adjusting your search or filters to find more results.</p>
            {(search || activeFilterCount > 0 || activeCategory) && (
              <button
                onClick={() => { setSearch(""); clearFilters(); setActiveCategory(null); }}
                className="text-sm text-primary font-medium hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(job => (
              <JobCard key={job.id} job={job} stored={stored} />
            ))}
          </div>
        )}
      </div>

      {categories.length > 0 && !loading && (
        <div className="bg-white border-t border-slate-100">
          {categories.map(cat => {
            const catJobs = allJobs.filter(j => (j.industry || j.jobCategory) === cat.name);
            if (catJobs.length < 2) return null;
            return <CategorySlider key={cat.name} title={cat.name} jobs={catJobs} stored={stored} />;
          })}
        </div>
      )}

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

    </div>
  );
}
