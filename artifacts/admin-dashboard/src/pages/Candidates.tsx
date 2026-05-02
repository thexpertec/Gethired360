import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  Search, ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  MoreHorizontal, Eye, ExternalLink, Pencil, Trash2, Filter,
  X, Users, ArrowUpDown, CheckSquare, Square, Check, LogIn, KeyRound, EyeOff,
  UserPlus, CalendarDays, CalendarCheck, ShieldCheck, FileText, TrendingUp,
  UserCircle, UserCircle2, HelpCircle, ClipboardList, ScanSearch, ListChecks,
  MessageSquare, Gift, UserCheck, XCircle, Briefcase, User as UserIcon, Copy,
  Phone, PhoneCall, PhoneOff, PhoneMissed, PhoneIncoming, Clock, CalendarClock, Plus,
} from "lucide-react";
import { createPortal } from "react-dom";
import { SearchableSelect } from "@/components/SearchableSelect";

const HIRING_STAGES = ["applied", "screening", "shortlisted", "interview", "offered", "hired", "rejected"];

const HIRING_STAGE_LABELS: Record<string, string> = {
  applied: "Applied", screening: "Screening", shortlisted: "Shortlisted",
  interview: "Interview", offered: "Offered", hired: "Hired", rejected: "Rejected",
  new: "Applied", pending: "Applied", reviewed: "Applied",
  interviewed: "Interview", recommended: "Offered",
  interview_scheduled: "Interview", interview_completed: "Interview",
  evaluation: "Interview", on_hold: "Applied",
};

const HIRING_STAGE_COLORS: Record<string, string> = {
  applied: "bg-slate-100 text-slate-700",
  screening: "bg-amber-100 text-amber-700",
  shortlisted: "bg-indigo-100 text-indigo-700",
  interview: "bg-purple-100 text-purple-700",
  offered: "bg-cyan-100 text-cyan-700",
  hired: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
};

const PROFILE_STATUSES = ["new", "reviewed", "verified", "blacklisted"];

const PROFILE_STATUS_LABELS: Record<string, string> = {
  new: "New", reviewed: "Reviewed", verified: "Verified", blacklisted: "Blacklisted",
  draft: "New", active: "New",
};

const PROFILE_STATUS_COLORS: Record<string, string> = {
  new: "bg-slate-100 text-slate-700",
  reviewed: "bg-blue-100 text-blue-700",
  verified: "bg-emerald-100 text-emerald-700",
  blacklisted: "bg-red-100 text-red-700",
  draft: "bg-slate-100 text-slate-700",
  active: "bg-slate-100 text-slate-700",
};

const SKILL_BASED_OPTIONS = ["blue_collar", "grey_collar", "white_collar", "new_collar"];

const SKILL_BASED_LABELS: Record<string, string> = {
  blue_collar: "Blue Collar", grey_collar: "Grey Collar",
  white_collar: "White Collar", new_collar: "New Collar",
};

const SKILL_BASED_COLORS: Record<string, string> = {
  blue_collar: "bg-blue-100 text-blue-700",
  grey_collar: "bg-slate-200 text-slate-700",
  white_collar: "bg-amber-100 text-amber-700",
  new_collar: "bg-teal-100 text-teal-700",
};

function formatExperience(years: number): string {
  if (!years || years < 0.5) return "—";
  const rounded = Math.round(years);
  if (rounded === 0) return "< 1 Year";
  return `${rounded} ${rounded === 1 ? "Year" : "Years"}`;
}

function PortalDropdown({ anchorRef, onClose, children, align = "right", width = 208 }: {
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  children: React.ReactNode;
  align?: "left" | "right";
  width?: number;
}) {
  const [pos, setPos] = useState<{ top: number; left: number; openUp: boolean } | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  useEffect(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const menuHeight = 220;
    const openUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

    let left = align === "right" ? rect.right - width : rect.left;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
    if (left < 8) left = 8;

    setPos({
      top: openUp ? rect.top - 4 : rect.bottom + 4,
      left,
      openUp,
    });
  }, [anchorRef, align, width]);

  if (!pos) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[9998]" onClick={onClose} />
      <div
        className="fixed z-[9999] bg-white border rounded-lg shadow-xl py-1 overflow-y-auto"
        style={{
          top: pos.openUp ? undefined : pos.top,
          bottom: pos.openUp ? window.innerHeight - pos.top : undefined,
          left: pos.left,
          width,
          maxHeight: 280,
        }}
      >
        {children}
      </div>
    </>,
    document.body
  );
}

function InlineDropdown({ value, options, labels, colors, onSelect, anchorRef, onClose }: {
  value: string | null;
  options: string[];
  labels: Record<string, string>;
  colors: Record<string, string>;
  onSelect: (v: string) => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  return (
    <PortalDropdown anchorRef={anchorRef} onClose={onClose} align="left" width={170}>
      {options.map(o => (
        <button
          key={o}
          className={`w-full px-3 py-1.5 text-left text-xs hover:bg-slate-50 flex items-center gap-2 ${value === o ? "font-semibold text-primary" : ""}`}
          onClick={() => onSelect(o)}
        >
          <span className={`w-2 h-2 rounded-full ${colors[o]?.split(" ")[0] || "bg-slate-200"}`} />
          {labels[o] || o}
          {value === o && <Check className="w-3 h-3 ml-auto text-primary" />}
        </button>
      ))}
    </PortalDropdown>
  );
}

interface JobItem {
  id: number;
  title: string;
  status: string;
  postedDate: string;
}

function JobSearchableSelect({ jobs, value, onChange }: {
  jobs: JobItem[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; openUp: boolean } | null>(null);

  const statusLabel = (s: string) => {
    const map: Record<string, string> = { published: "Open", open: "Open", active: "Open", closed: "Closed", draft: "Draft", paused: "Paused" };
    return map[s?.toLowerCase()] || (s ? s.charAt(0).toUpperCase() + s.slice(1) : "Draft");
  };

  const formatJob = (j: JobItem) => `J-${j.id} | ${j.title} | ${j.postedDate} | ${statusLabel(j.status)}`;

  const filtered = query
    ? jobs.filter(j => formatJob(j).toLowerCase().includes(query.toLowerCase()))
    : jobs;

  const selectedJob = jobs.find(j => String(j.id) === value);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const menuH = Math.min(filtered.length * 36 + 48, 320);
    const openUp = spaceBelow < menuH && rect.top > spaceBelow;
    setPos({ top: openUp ? rect.top : rect.bottom + 2, left: rect.left, width: rect.width, openUp });
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open]);

  return (
    <div className="w-full">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full h-10 text-sm border rounded-md px-3 bg-white flex items-center gap-2 text-left hover:border-slate-400 transition-colors cursor-pointer ${value ? "border-primary/50" : ""}`}
      >
        <span className={`flex-1 truncate ${selectedJob ? "text-slate-900" : "text-slate-400"}`}>
          {selectedJob ? formatJob(selectedJob) : "Select Job (Job ID | Title | Posted Date | Status)"}
        </span>
        {value && (
          <span onClick={e => { e.stopPropagation(); onChange(""); setQuery(""); }} className="p-0.5 hover:bg-slate-100 rounded">
            <X className="w-3.5 h-3.5 text-slate-400" />
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
      </button>

      {open && pos && createPortal(
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => { setOpen(false); setQuery(""); }} />
          <div
            className="fixed z-[9999] bg-white border rounded-lg shadow-xl overflow-hidden"
            style={{
              top: pos.openUp ? undefined : pos.top,
              bottom: pos.openUp ? window.innerHeight - pos.top + 2 : undefined,
              left: pos.left,
              width: pos.width,
              maxHeight: 320,
            }}
          >
            <div className="p-2 border-b">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search jobs by ID, title, or status..."
                  className="w-full h-8 text-sm border rounded px-8 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-y-auto max-h-[260px]">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-xs text-slate-400 text-center">No jobs found</div>
              ) : (
                filtered.map(j => {
                  const isSelected = String(j.id) === value;
                  const statusColor = j.status === "published" || j.status === "open" || j.status === "active"
                    ? "text-emerald-600 bg-emerald-50"
                    : j.status === "closed"
                    ? "text-red-600 bg-red-50"
                    : j.status === "paused"
                    ? "text-amber-600 bg-amber-50"
                    : "text-slate-600 bg-slate-50";
                  return (
                    <button
                      key={j.id}
                      className={`w-full px-3 py-2 text-left text-xs hover:bg-slate-50 flex items-center gap-3 ${isSelected ? "bg-primary/5 text-primary font-medium" : "text-slate-700"}`}
                      onClick={() => { onChange(isSelected ? "" : String(j.id)); setOpen(false); setQuery(""); }}
                    >
                      <span className="text-slate-400 font-mono flex-shrink-0 w-10">J-{j.id}</span>
                      <span className="flex-1 truncate font-medium">{j.title}</span>
                      <span className="text-slate-400 flex-shrink-0 w-20 text-right">{j.postedDate}</span>
                      <span className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium ${statusColor}`}>{statusLabel(j.status)}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

export default function Candidates() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [jobFilter, setJobFilter] = useState("");
  const [suggestedMode, setSuggestedMode] = useState(false);
  const [activeJobSkills, setActiveJobSkills] = useState<string[] | null>(null);
  const [filters, setFilters] = useState({
    city: "", stage: "all", degree: "all", minCompletion: "", maxCompletion: "",
    category: "", subcategory: "", skills: [] as string[], subjects: [] as string[], degreeName: "",
    profileStatus: "all", skillBased: "all", gender: "all",
    fromDate: "", toDate: "",
  });
  const [actionMenuId, setActionMenuId] = useState<number | null>(null);
  const [stageDropdownId, setStageDropdownId] = useState<number | null>(null);
  const [statusDropdownId, setStatusDropdownId] = useState<number | null>(null);
  const [skillBasedDropdownId, setSkillBasedDropdownId] = useState<number | null>(null);
  const [showBulkStage, setShowBulkStage] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [passwordModal, setPasswordModal] = useState<{ id: number; name: string } | null>(null);
  const [portfolioModal, setPortfolioModal] = useState<{ id: number; name: string; items: Array<{ id?: number; title?: string; type?: string; role?: string; tools?: string; description?: string; link?: string | null; url?: string }> } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPasswordField, setShowPasswordField] = useState(false);
  const [showStageStats, setShowStageStats] = useState(false);

  const actionBtnRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const stageBtnRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const statusBtnRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const skillBasedBtnRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const bulkStageBtnRef = useRef<HTMLButtonElement>(null);

  const params: Record<string, string> = { page: String(page), limit: "20" };
  if (search) params.search = search;
  if (sort) { params.sort = sort; params.order = order; }
  if (jobFilter) {
    params.jobId = jobFilter;
    if (suggestedMode) {
      params.jobMode = "suggested";
      if (activeJobSkills && activeJobSkills.length > 0) params.selectedSkills = activeJobSkills.join(",");
      if (!sort) { params.sort = "matchScore"; params.order = "desc"; }
    }
  }
  if (filters.city) params.city = filters.city;
  if (filters.stage !== "all") params.stage = filters.stage;
  if (filters.degree !== "all") params.degree = filters.degree;
  if (filters.minCompletion) params.minCompletion = filters.minCompletion;
  if (filters.maxCompletion) params.maxCompletion = filters.maxCompletion;
  if (filters.category) params.category = filters.category;
  if (filters.subcategory) params.subcategory = filters.subcategory;
  if (filters.skills.length > 0) params.skills = filters.skills.join(",");
  if (filters.subjects.length > 0) params.subjects = filters.subjects.join(",");
  if (filters.degreeName) params.degreeName = filters.degreeName;
  if (filters.profileStatus !== "all") params.profileStatus = filters.profileStatus;
  if (filters.skillBased !== "all") params.skillBased = filters.skillBased;
  if (filters.gender !== "all") params.gender = filters.gender;
  if (filters.fromDate) params.fromDate = filters.fromDate;
  if (filters.toDate) params.toDate = filters.toDate;

  const { data: filterOptions } = useQuery({
    queryKey: ["candidateFilterOptions"],
    queryFn: () => api.getCandidateFilterOptions(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: jobsListData } = useQuery({
    queryKey: ["jobsList"],
    queryFn: () => api.getJobsList(),
    staleTime: 5 * 60 * 1000,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", params],
    queryFn: () => api.getCandidates(params),
  });

  const candidates = data?.candidates || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;
  const stats = data?.stats || null;
  const suggestedJobSkills: string[] = data?.suggestedJob?.requiredSkills || [];

  useEffect(() => {
    if (suggestedMode && suggestedJobSkills.length > 0 && activeJobSkills === null) {
      setActiveJobSkills(suggestedJobSkills);
    }
  }, [suggestedMode, suggestedJobSkills, activeJobSkills]);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteCandidate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      toast({ title: "Candidate deleted" });
      setDeleteConfirm(null);
    },
  });

  const passwordMutation = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) => api.changeCandidatePassword(id, password),
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setPasswordModal(null);
      setNewPassword("");
      setShowPasswordField(false);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const stageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: number; stage: string }) => api.updateCandidateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setStageDropdownId(null);
      toast({ title: "Hiring stage updated", duration: 2000 });
    },
  });

  const profileStatusMutation = useMutation({
    mutationFn: ({ id, profileStatus, blacklistReason }: { id: number; profileStatus: string; blacklistReason?: string }) => api.updateCandidateProfileStatus(id, profileStatus, blacklistReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setStatusDropdownId(null);
      toast({ title: "Profile status updated", duration: 2000 });
    },
    onError: (e: any) => {
      toast({ title: e?.message || "Failed to update profile status", variant: "destructive" });
    },
  });

  const [blacklistTarget, setBlacklistTarget] = useState<{ id: number; name: string } | null>(null);
  const [blacklistReasonInput, setBlacklistReasonInput] = useState("");
  const [callLogModal, setCallLogModal] = useState<{ id: number; name: string; phone: string | null } | null>(null);
  const [callLogForm, setCallLogForm] = useState({ callDate: "", callTime: "", duration: "", outcome: "answered", notes: "", calledBy: "", nextCallDate: "", nextCallNotes: "" });
  const [editingCallLog, setEditingCallLog] = useState<any | null>(null);

  const skillBasedMutation = useMutation({
    mutationFn: ({ id, skillBased }: { id: number; skillBased: string | null }) => api.updateCandidateSkillBased(id, skillBased),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setSkillBasedDropdownId(null);
      toast({ title: "Skill classification updated", duration: 2000 });
    },
  });

  const bulkMutation = useMutation({
    mutationFn: ({ action, stage }: { action: string; stage?: string }) =>
      api.bulkCandidateAction(Array.from(selected), action, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setSelected(new Set());
      setShowBulkStage(false);
      toast({ title: "Bulk action completed" });
    },
  });

  const { data: callLogsData, isLoading: callLogsLoading, refetch: refetchCallLogs } = useQuery({
    queryKey: ["candidateCallLogs", callLogModal?.id],
    queryFn: () => api.getCandidateCallLogs(callLogModal!.id),
    enabled: !!callLogModal,
  });

  const addCallLogMutation = useMutation({
    mutationFn: (data: any) => api.createCandidateCallLog(callLogModal!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidateCallLogs", callLogModal?.id] });
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      setCallLogForm({ callDate: "", callTime: "", duration: "", outcome: "answered", notes: "", calledBy: callLogForm.calledBy, nextCallDate: "", nextCallNotes: "" });
      toast({ title: "Call log added", duration: 2000 });
    },
    onError: (e: any) => toast({ title: e.message, variant: "destructive" }),
  });

  const deleteCallLogMutation = useMutation({
    mutationFn: (logId: number) => api.deleteCandidateCallLog(logId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidateCallLogs", callLogModal?.id] });
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
    },
    onError: (e: any) => toast({ title: e.message, variant: "destructive" }),
  });

  const toggleSort = (col: string) => {
    if (sort === col) { setOrder(o => o === "asc" ? "desc" : "asc"); }
    else { setSort(col); setOrder("asc"); }
    setPage(1);
  };

  const allSelected = candidates.length > 0 && candidates.every((c: any) => selected.has(c.id));
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(candidates.map((c: any) => c.id)));
  };
  const toggleOne = (id: number) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const SortHeader = ({ col, label, className = "" }: { col: string; label: string; className?: string }) => (
    <th className={`px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none whitespace-nowrap ${className}`} onClick={() => toggleSort(col)}>
      <span className="inline-flex items-center gap-1">{label}
        {sort === col ? (order === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-30" />}
      </span>
    </th>
  );

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (Array.isArray(v)) return v.length > 0;
    return v && v !== "all";
  }).length + (jobFilter ? 1 : 0);

  return (
    <div className="p-6 space-y-4 max-w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Candidates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} registered candidates</p>
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-primary">{selected.size} selected</span>
            <div className="relative">
              <Button
                ref={bulkStageBtnRef}
                variant="outline" size="sm"
                onClick={() => setShowBulkStage(!showBulkStage)}
              >
                Update Stage <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
              {showBulkStage && (
                <PortalDropdown anchorRef={bulkStageBtnRef} onClose={() => setShowBulkStage(false)} width={200}>
                  {HIRING_STAGES.map(s => (
                    <button key={s} className="w-full px-3 py-1.5 text-left text-sm hover:bg-slate-50" onClick={() => bulkMutation.mutate({ action: "updateStage", stage: s })}>
                      {HIRING_STAGE_LABELS[s]}
                    </button>
                  ))}
                </PortalDropdown>
              )}
            </div>
            <Button variant="destructive" size="sm" onClick={() => { if (confirm(`Delete ${selected.size} candidates?`)) bulkMutation.mutate({ action: "delete" }); }}>
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
            </Button>
          </div>
        )}
      </div>

      {stats && (
        <>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {(() => {
            // Use UTC dates to match backend stats boundaries (server runs in UTC).
            const fmtUTC = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
            const now = new Date();
            const todayStr = fmtUTC(now);
            const startOfWeek = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - now.getUTCDay()));
            const weekStr = fmtUTC(startOfWeek);
            const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
            const monthStr = fmtUTC(startOfMonth);
            const filterIsActive = (key: string) => {
              if (key === "Total") return !filters.fromDate && !filters.toDate && filters.profileStatus === "all" && !filters.minCompletion && !filters.minApplications;
              if (key === "Today") return filters.fromDate === todayStr && filters.toDate === todayStr;
              if (key === "This Week") return filters.fromDate === weekStr && filters.toDate === todayStr;
              if (key === "This Month") return filters.fromDate === monthStr && filters.toDate === todayStr;
              if (key === "Verified") return filters.profileStatus === "verified";
              if (key === "Applications") return filters.minApplications === "1";
              if (key === "Avg Profile") return filters.minCompletion === String(stats.avgCompletion);
              return false;
            };
            const applyFilter = (key: string) => {
              setPage(1);
              setFilters(f => {
                const cleared = { ...f, fromDate: "", toDate: "", profileStatus: "all", minCompletion: "", minApplications: "" };
                if (key === "Total") return cleared;
                if (key === "Today") return { ...cleared, fromDate: todayStr, toDate: todayStr };
                if (key === "This Week") return { ...cleared, fromDate: weekStr, toDate: todayStr };
                if (key === "This Month") return { ...cleared, fromDate: monthStr, toDate: todayStr };
                if (key === "Verified") return { ...cleared, profileStatus: "verified" };
                if (key === "Applications") return { ...cleared, minApplications: "1" };
                if (key === "Avg Profile") return { ...cleared, minCompletion: String(stats.avgCompletion) };
                return f;
              });
            };
            return [
              { label: "Total", value: stats.totalCandidates, icon: Users, color: "text-slate-600", bg: "bg-slate-50", ring: "ring-slate-400" },
              { label: "Today", value: stats.joinedToday, icon: UserPlus, color: "text-green-600", bg: "bg-green-50", ring: "ring-green-400" },
              { label: "This Week", value: stats.joinedThisWeek, icon: CalendarDays, color: "text-blue-600", bg: "bg-blue-50", ring: "ring-blue-400" },
              { label: "This Month", value: stats.joinedThisMonth, icon: CalendarCheck, color: "text-indigo-600", bg: "bg-indigo-50", ring: "ring-indigo-400" },
              { label: "Verified", value: stats.verifiedCount, icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50", ring: "ring-emerald-400" },
              { label: "Applications", value: stats.totalApplications, icon: FileText, color: "text-purple-600", bg: "bg-purple-50", ring: "ring-purple-400" },
              { label: "Avg Profile", value: `${stats.avgCompletion}%`, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50", ring: "ring-amber-400" },
            ].map(s => {
              const active = filterIsActive(s.label);
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => applyFilter(s.label)}
                  data-testid={`stat-filter-${s.label.toLowerCase().replace(/\s+/g, "-")}`}
                  title={s.label === "Total" ? "Clear quick filters" : `Filter by ${s.label}`}
                  className={`${s.bg} rounded-xl border p-3 flex items-center gap-3 text-left cursor-pointer hover:shadow-sm transition-all ${active ? `ring-2 ${s.ring} shadow-sm` : ""}`}
                >
                  <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                    <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-800 leading-tight">{s.value}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{s.label}</p>
                  </div>
                </button>
              );
            });
          })()}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          {[
            { label: "Male", value: stats.maleCount ?? 0, icon: UserCircle, color: "text-blue-600", bg: "bg-blue-50", pct: stats.totalCandidates ? Math.round((stats.maleCount ?? 0) / stats.totalCandidates * 100) : 0 },
            { label: "Female", value: stats.femaleCount ?? 0, icon: UserCircle2, color: "text-pink-600", bg: "bg-pink-50", pct: stats.totalCandidates ? Math.round((stats.femaleCount ?? 0) / stats.totalCandidates * 100) : 0 },
            { label: "Other", value: stats.otherGenderCount ?? 0, icon: HelpCircle, color: "text-violet-600", bg: "bg-violet-50", pct: stats.totalCandidates ? Math.round((stats.otherGenderCount ?? 0) / stats.totalCandidates * 100) : 0 },
            { label: "Not Specified", value: stats.unspecifiedGenderCount ?? 0, icon: Users, color: "text-slate-500", bg: "bg-slate-50", pct: stats.totalCandidates ? Math.round((stats.unspecifiedGenderCount ?? 0) / stats.totalCandidates * 100) : 0 },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-xl border p-3 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow`} onClick={() => { setFilters(f => ({ ...f, gender: s.label === "Not Specified" ? "unspecified" : s.label })); setPage(1); }}>
              <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <p className="text-lg font-bold text-slate-800 leading-tight">{s.value}</p>
                  <span className="text-xs text-slate-400 font-medium">({s.pct}%)</span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <button
            onClick={() => setShowStageStats(!showStageStats)}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors px-1"
          >
            <Briefcase className="w-4 h-4" />
            <span>Hiring Stage Summary</span>
            {showStageStats ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showStageStats && stats.stageCounts && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-2">
              {[
                { key: "applied", label: "Applied", icon: ClipboardList, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200" },
                { key: "screening", label: "Screening", icon: ScanSearch, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
                { key: "shortlisted", label: "Shortlisted", icon: ListChecks, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" },
                { key: "interview", label: "Interview", icon: MessageSquare, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
                { key: "offered", label: "Offered", icon: Gift, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200" },
                { key: "hired", label: "Hired", icon: UserCheck, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
                { key: "rejected", label: "Rejected", icon: XCircle, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
              ].map(s => {
                const count = stats.stageCounts?.[s.key] || 0;
                const pct = stats.totalCandidates ? Math.round((count / stats.totalCandidates) * 100) : 0;
                return (
                  <div
                    key={s.key}
                    className={`${s.bg} ${s.border} rounded-xl border p-3 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow`}
                    onClick={() => { setFilters(f => ({ ...f, stage: s.key })); setPage(1); }}
                  >
                    <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                      <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <p className="text-lg font-bold text-slate-800 leading-tight">{count}</p>
                        <span className="text-xs text-slate-400 font-medium">({pct}%)</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">{s.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </>
      )}

      <div className="relative w-full">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search name, email, phone, city, skills..." className="pl-9 w-full h-10" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <JobSearchableSelect
            jobs={jobsListData?.jobs || []}
            value={jobFilter}
            onChange={v => { setJobFilter(v); setPage(1); if (!v) setSuggestedMode(false); }}
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="relative h-10 px-4">
          <Filter className="w-4 h-4 mr-1.5" /> Filters
          {activeFilterCount > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[10px] rounded-full flex items-center justify-center">{activeFilterCount}</span>}
        </Button>
      </div>

      {jobFilter && (
        <div className="flex flex-wrap items-center gap-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
          <button
            onClick={() => { setSuggestedMode(s => !s); setActiveJobSkills(null); setPage(1); }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md font-medium transition-colors ${suggestedMode ? "bg-emerald-600 text-white" : "bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-100"}`}
            data-testid="toggle-suggested-mode"
          >
            <span className={`w-2 h-2 rounded-full ${suggestedMode ? "bg-white" : "bg-emerald-500"}`} />
            {suggestedMode ? "Showing suggested matches" : "Show suggested matches (incl. non-applicants)"}
          </button>
          {suggestedMode && (
            suggestedJobSkills.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 w-full">
                <span className="text-emerald-700 mr-1">Match on skills (toggle to include/exclude):</span>
                {suggestedJobSkills.map(skill => {
                  const active = (activeJobSkills ?? suggestedJobSkills).some(s => s.toLowerCase() === skill.toLowerCase());
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => {
                        const current = activeJobSkills ?? suggestedJobSkills;
                        const next = active
                          ? current.filter(s => s.toLowerCase() !== skill.toLowerCase())
                          : [...current, skill];
                        setActiveJobSkills(next);
                        setPage(1);
                      }}
                      data-testid={`toggle-job-skill-${skill}`}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${active ? "bg-emerald-600 text-white border-emerald-700" : "bg-white text-slate-500 border-slate-300 hover:bg-slate-100 line-through"}`}
                    >
                      {skill}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => { setActiveJobSkills(suggestedJobSkills); setPage(1); }}
                  className="ml-2 text-[11px] text-emerald-700 underline hover:text-emerald-900"
                  data-testid="reset-job-skills"
                >
                  Reset
                </button>
              </div>
            ) : (
              <span className="text-emerald-700">This job has no required skills defined — add some to enable skill-based matching.</span>
            )
          )}
        </div>
      )}

      {showFilters && (
        <div className="bg-slate-50 border rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Profile Status</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.profileStatus} onChange={e => { setFilters(f => ({ ...f, profileStatus: e.target.value })); setPage(1); }}>
                <option value="all">All Statuses</option>
                {PROFILE_STATUSES.map(s => <option key={s} value={s}>{PROFILE_STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Hiring Stage</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.stage} onChange={e => { setFilters(f => ({ ...f, stage: e.target.value })); setPage(1); }}>
                <option value="all">All Stages</option>
                {HIRING_STAGES.map(s => <option key={s} value={s}>{HIRING_STAGE_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Skill Based</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.skillBased} onChange={e => { setFilters(f => ({ ...f, skillBased: e.target.value })); setPage(1); }}>
                <option value="all">All Types</option>
                {SKILL_BASED_OPTIONS.map(s => <option key={s} value={s}>{SKILL_BASED_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Gender</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.gender} onChange={e => { setFilters(f => ({ ...f, gender: e.target.value })); setPage(1); }}>
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="unspecified">Not Specified</option>
              </select>
            </div>
            <SearchableSelect
              label="City"
              options={filterOptions?.cities || []}
              value={filters.city}
              onChange={v => { setFilters(f => ({ ...f, city: v as string })); setPage(1); }}
              placeholder="All Cities"
            />
            <SearchableSelect
              label="Category"
              options={(filterOptions?.categories || []).map((c: any) => c.value || c)}
              value={filters.category}
              onChange={v => { setFilters(f => ({ ...f, category: v as string, subcategory: "" })); setPage(1); }}
              placeholder="All Categories"
            />
            <SearchableSelect
              label="Subcategory"
              options={
                filters.category
                  ? ((filterOptions?.categories || []).find((c: any) => (c.value || c) === filters.category)?.subcategories || filterOptions?.subcategories || [])
                  : (filterOptions?.subcategories || [])
              }
              value={filters.subcategory}
              onChange={v => { setFilters(f => ({ ...f, subcategory: v as string })); setPage(1); }}
              placeholder="All Subcategories"
              disabled={false}
            />
            <SearchableSelect
              label="Skills"
              options={filterOptions?.skills || []}
              value={filters.skills}
              onChange={v => { setFilters(f => ({ ...f, skills: v as string[] })); setPage(1); }}
              placeholder="All Skills"
              multiple
            />
            <SearchableSelect
              label="Subjects"
              options={filterOptions?.subjects || []}
              value={filters.subjects}
              onChange={v => { setFilters(f => ({ ...f, subjects: v as string[] })); setPage(1); }}
              placeholder="All Subjects"
              multiple
            />
            <SearchableSelect
              label="Degree Name"
              options={filterOptions?.degreeNames || []}
              value={filters.degreeName}
              onChange={v => { setFilters(f => ({ ...f, degreeName: v as string })); setPage(1); }}
              placeholder="All Degree Names"
            />
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Degree Level</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.degree} onChange={e => { setFilters(f => ({ ...f, degree: e.target.value })); setPage(1); }}>
                <option value="all">All Levels</option>
                {(filterOptions?.degreeLevels || ["PhD", "Masters", "Bachelor", "Diploma", "Intermediate", "Matric"]).map((d: string) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Min Profile %</label>
              <Input type="number" min="0" max="100" placeholder="0" value={filters.minCompletion} onChange={e => { setFilters(f => ({ ...f, minCompletion: e.target.value })); setPage(1); }} className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Max Profile %</label>
              <Input type="number" min="0" max="100" placeholder="100" value={filters.maxCompletion} onChange={e => { setFilters(f => ({ ...f, maxCompletion: e.target.value })); setPage(1); }} className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Joined From</label>
              <Input type="date" value={filters.fromDate} max={filters.toDate || undefined} onChange={e => { setFilters(f => ({ ...f, fromDate: e.target.value })); setPage(1); }} className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Joined To</label>
              <Input type="date" value={filters.toDate} min={filters.fromDate || undefined} onChange={e => { setFilters(f => ({ ...f, toDate: e.target.value })); setPage(1); }} className="h-8 text-sm" />
            </div>
          </div>
          {filters.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] text-slate-500 font-medium uppercase">Skills:</span>
              {filters.skills.map(s => (
                <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[11px] font-medium">
                  {s}
                  <button onClick={() => { setFilters(f => ({ ...f, skills: f.skills.filter(sk => sk !== s) })); setPage(1); }}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          {filters.subjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] text-slate-500 font-medium uppercase">Subjects:</span>
              {filters.subjects.map(s => (
                <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-[11px] font-medium">
                  {s}
                  <button onClick={() => { setFilters(f => ({ ...f, subjects: f.subjects.filter(sb => sb !== s) })); setPage(1); }}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => {
              setFilters({ city: "", stage: "all", degree: "all", minCompletion: "", maxCompletion: "", category: "", subcategory: "", skills: [], subjects: [], degreeName: "", profileStatus: "all", skillBased: "all", gender: "all", fromDate: "", toDate: "" });
              setJobFilter("");
              setPage(1);
            }}>
              <X className="w-3 h-3 mr-1" /> Clear Filters
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b sticky top-0 z-10">
              <tr>
                <th className="w-10 px-3 py-3">
                  <button onClick={toggleAll} className="text-slate-400 hover:text-slate-600">
                    {allSelected ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <SortHeader col="id" label="ID" />
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Candidate</th>
                <SortHeader col="createdAt" label="Account Created On" />
                <SortHeader col="email" label="Email" />
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
                <SortHeader col="city" label="City" />
                <SortHeader col="completionPercentage" label="Profile %" />
                <SortHeader col="matchScore" label="Match" />
                <SortHeader col="highestDegree" label="Degree" />
                <SortHeader col="totalExperience" label="Exp" />
                <SortHeader col="skillsCount" label="Skills" />
                <SortHeader col="appliedJobsCount" label="Applied" />
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Profile Status</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Hiring Stage</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Skill Based</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">Profile</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">CV</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-20">Portfolio</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-16">Calls</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-16">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={17} className="px-3 py-3"><div className="h-8 bg-slate-100 rounded animate-pulse" /></td></tr>
                ))
              ) : candidates.length === 0 ? (
                <tr><td colSpan={17} className="px-3 py-16 text-center text-muted-foreground">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />No candidates found
                </td></tr>
              ) : (
                (() => {
                  const norm = (v: any) => (v ? String(v).trim().toLowerCase() : "");
                  const normPhone = (v: any) => (v ? String(v).replace(/\D+/g, "").replace(/^0+/, "") : "");
                  const emailCounts: Record<string, number> = {};
                  const phoneCounts: Record<string, number> = {};
                  const nameCounts: Record<string, number> = {};
                  candidates.forEach((c: any) => {
                    const e = norm(c.email); if (e) emailCounts[e] = (emailCounts[e] || 0) + 1;
                    const p = normPhone(c.phone); if (p && p.length >= 7) phoneCounts[p] = (phoneCounts[p] || 0) + 1;
                    const n = norm(c.fullName); if (n) nameCounts[n] = (nameCounts[n] || 0) + 1;
                  });
                  return candidates.map((c: any) => {
                    const e = norm(c.email);
                    const p = normPhone(c.phone);
                    const n = norm(c.fullName);
                    const dupReasons: string[] = [];
                    if (e && emailCounts[e] > 1) dupReasons.push("email");
                    if (p && p.length >= 7 && phoneCounts[p] > 1) dupReasons.push("phone");
                    if (n && nameCounts[n] > 1) dupReasons.push("name");
                    const isDuplicate = dupReasons.length > 0;
                    return (
                  <tr key={c.id} className={`hover:bg-slate-50/50 transition-colors ${selected.has(c.id) ? "bg-primary/5" : ""}`}>
                    <td className="px-3 py-2.5">
                      <button onClick={() => toggleOne(c.id)} className="text-slate-400 hover:text-slate-600">
                        {selected.has(c.id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 font-mono">#{c.id}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-[180px]">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          {c.profilePhotoUrl && <AvatarImage src={c.profilePhotoUrl} />}
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                            {c.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <button onClick={() => setLocation(`/candidates/${c.id}`)} className="text-sm font-medium text-slate-900 hover:text-primary truncate text-left">
                            {c.fullName}
                          </button>
                          {isDuplicate && (
                            <span
                              className="mt-0.5 inline-flex items-center gap-1 self-start px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold border border-amber-200"
                              title={`Possible duplicate (matches by ${dupReasons.join(", ")})`}
                              data-testid={`duplicate-badge-${c.id}`}
                            >
                              <Copy className="w-2.5 h-2.5" /> Duplicate
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap" data-testid={`row-created-${c.id}`}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 max-w-[180px] truncate">{c.email}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{c.phone || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{c.city || "—"}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2 min-w-[80px]">
                        <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${c.completionPercentage >= 80 ? "bg-emerald-500" : c.completionPercentage >= 50 ? "bg-amber-500" : "bg-red-400"}`} style={{ width: `${c.completionPercentage}%` }} />
                        </div>
                        <span className="text-xs text-slate-600">{c.completionPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {c.matchScore != null ? (
                        <div className="flex items-center gap-1.5">
                          <span className={`font-semibold ${c.matchScore >= 70 ? "text-emerald-600" : c.matchScore >= 40 ? "text-amber-600" : "text-red-500"}`}>{c.matchScore}%</span>
                          {suggestedMode && jobFilter && (
                            c.hasApplied
                              ? <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[9px] font-medium uppercase">Applied</span>
                              : <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[9px] font-medium uppercase">Suggested</span>
                          )}
                        </div>
                      ) : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 capitalize">{c.highestDegree || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{formatExperience(c.totalExperience)}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{c.skillsCount || 0}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{c.appliedJobsCount || 0}</td>

                    {/* Profile Status - inline dropdown */}
                    <td className="px-3 py-2.5">
                      <button
                        ref={el => { if (el) statusBtnRefs.current.set(c.id, el); }}
                        onClick={() => setStatusDropdownId(statusDropdownId === c.id ? null : c.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer hover:opacity-80 transition-opacity ${PROFILE_STATUS_COLORS[c.profileStatus] || PROFILE_STATUS_COLORS.new}`}
                      >
                        {PROFILE_STATUS_LABELS[c.profileStatus] || "New"}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      {statusDropdownId === c.id && (
                        <InlineDropdown
                          value={c.profileStatus}
                          options={PROFILE_STATUSES}
                          labels={PROFILE_STATUS_LABELS}
                          colors={PROFILE_STATUS_COLORS}
                          onSelect={v => {
                            if (v === "blacklisted" && c.profileStatus !== "blacklisted") {
                              setBlacklistTarget({ id: c.id, name: c.fullName });
                              setBlacklistReasonInput("");
                              setStatusDropdownId(null);
                            } else {
                              profileStatusMutation.mutate({ id: c.id, profileStatus: v });
                            }
                          }}
                          anchorRef={{ current: statusBtnRefs.current.get(c.id) || null }}
                          onClose={() => setStatusDropdownId(null)}
                        />
                      )}
                    </td>

                    {/* Hiring Stage - inline dropdown */}
                    <td className="px-3 py-2.5">
                      <button
                        ref={el => { if (el) stageBtnRefs.current.set(c.id, el); }}
                        onClick={() => setStageDropdownId(stageDropdownId === c.id ? null : c.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer hover:opacity-80 transition-opacity ${HIRING_STAGE_COLORS[c.currentStage] || HIRING_STAGE_COLORS.applied}`}
                      >
                        {HIRING_STAGE_LABELS[c.currentStage] || "Applied"}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      {stageDropdownId === c.id && (
                        <InlineDropdown
                          value={c.currentStage}
                          options={HIRING_STAGES}
                          labels={HIRING_STAGE_LABELS}
                          colors={HIRING_STAGE_COLORS}
                          onSelect={v => stageMutation.mutate({ id: c.id, stage: v })}
                          anchorRef={{ current: stageBtnRefs.current.get(c.id) || null }}
                          onClose={() => setStageDropdownId(null)}
                        />
                      )}
                    </td>

                    {/* Skill Based - inline dropdown */}
                    <td className="px-3 py-2.5">
                      <button
                        ref={el => { if (el) skillBasedBtnRefs.current.set(c.id, el); }}
                        onClick={() => setSkillBasedDropdownId(skillBasedDropdownId === c.id ? null : c.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer hover:opacity-80 transition-opacity ${c.skillBased ? SKILL_BASED_COLORS[c.skillBased] || "bg-slate-100 text-slate-600" : "bg-slate-50 text-slate-400 border border-dashed border-slate-300"}`}
                      >
                        {c.skillBased ? (SKILL_BASED_LABELS[c.skillBased] || c.skillBased) : "Assign"}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      {skillBasedDropdownId === c.id && (
                        <PortalDropdown
                          anchorRef={{ current: skillBasedBtnRefs.current.get(c.id) || null }}
                          onClose={() => setSkillBasedDropdownId(null)}
                          align="left"
                          width={170}
                        >
                          {c.skillBased && (
                            <button
                              className="w-full px-3 py-1.5 text-left text-xs hover:bg-slate-50 flex items-center gap-2 text-slate-400 border-b border-slate-100"
                              onClick={() => skillBasedMutation.mutate({ id: c.id, skillBased: null })}
                            >
                              <X className="w-3 h-3" /> Unassign
                            </button>
                          )}
                          {SKILL_BASED_OPTIONS.map(o => (
                            <button
                              key={o}
                              className={`w-full px-3 py-1.5 text-left text-xs hover:bg-slate-50 flex items-center gap-2 ${c.skillBased === o ? "font-semibold text-primary" : ""}`}
                              onClick={() => skillBasedMutation.mutate({ id: c.id, skillBased: o })}
                            >
                              <span className={`w-2 h-2 rounded-full ${SKILL_BASED_COLORS[o]?.split(" ")[0] || "bg-slate-200"}`} />
                              {SKILL_BASED_LABELS[o]}
                              {c.skillBased === o && <Check className="w-3 h-3 ml-auto text-primary" />}
                            </button>
                          ))}
                        </PortalDropdown>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => window.open(`/profile/${c.id}`, "_blank", "noopener")}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        title="Open public profile (no login required)"
                        aria-label="Open public profile"
                        data-testid={`row-profile-${c.id}`}
                      >
                        <UserIcon className="w-4 h-4" />
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => window.open(`/candidate/${c.id}/cv`, "_blank", "noopener")}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        title="View CV (no login required)"
                        aria-label="View CV"
                        data-testid={`row-cv-${c.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {(() => {
                        const items: Array<any> = [];
                        if (Array.isArray(c.portfolios)) {
                          c.portfolios.forEach((p: any) => items.push(p));
                        }
                        if (c.portfolioWebsite) {
                          items.push({ title: "Portfolio Website", description: "Personal portfolio website from candidate profile.", link: c.portfolioWebsite });
                        }
                        if (items.length === 0) return <span className="text-xs text-slate-300">—</span>;
                        return (
                          <button
                            type="button"
                            onClick={() => setPortfolioModal({ id: c.id, name: c.fullName || "Candidate", items })}
                            className="inline-flex items-center justify-center gap-1 px-2 h-8 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-medium"
                            title={`View ${items.length} portfolio item${items.length > 1 ? "s" : ""}`}
                            aria-label="View portfolios"
                            data-testid={`row-portfolio-${c.id}`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> {items.length}
                          </button>
                        );
                      })()}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        onClick={() => {
                          const currentAdmin = (() => { try { return JSON.parse(localStorage.getItem("adminUser") || "{}").fullName || ""; } catch { return ""; } })();
                          const today = new Date().toISOString().slice(0, 10);
                          setCallLogForm({ callDate: today, callTime: "", duration: "", outcome: "answered", notes: "", calledBy: currentAdmin, nextCallDate: "", nextCallNotes: "" });
                          setEditingCallLog(null);
                          setCallLogModal({ id: c.id, name: c.fullName || "Candidate", phone: c.phone || null });
                        }}
                        className={`inline-flex items-center justify-center gap-1 px-2 h-8 rounded-md border text-xs font-medium transition-colors ${(c.callCount || 0) > 0 ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100" : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600"}`}
                        title={`${c.callCount || 0} call log${c.callCount !== 1 ? "s" : ""} — click to manage`}
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {(c.callCount || 0) > 0 && <span className="font-semibold">{c.callCount}</span>}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        ref={el => { if (el) actionBtnRefs.current.set(c.id, el); }}
                        onClick={() => setActionMenuId(actionMenuId === c.id ? null : c.id)}
                        className="p-1 hover:bg-slate-100 rounded"
                      >
                        <MoreHorizontal className="w-4 h-4 text-slate-500" />
                      </button>
                      {actionMenuId === c.id && (
                        <PortalDropdown
                          anchorRef={{ current: actionBtnRefs.current.get(c.id) || null }}
                          onClose={() => setActionMenuId(null)}
                          align="right"
                          width={208}
                        >
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); setLocation(`/candidates/${c.id}`); }}>
                            <Eye className="w-3.5 h-3.5" /> View Full Profile
                          </button>
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); window.open(`/profile/${c.id}`, "_blank"); }}>
                            <ExternalLink className="w-3.5 h-3.5" /> Open Public Profile
                          </button>
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); window.open(`/admin-login?id=${c.id}&name=${encodeURIComponent(c.fullName || "")}`, "_blank"); }}>
                            <LogIn className="w-3.5 h-3.5" /> Login as Candidate
                          </button>
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); setLocation(`/candidates/${c.id}`); }}>
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); setPasswordModal({ id: c.id, name: c.fullName || "" }); setNewPassword(""); setShowPasswordField(false); }}>
                            <KeyRound className="w-3.5 h-3.5" /> Change Password
                          </button>
                          <hr className="my-1" />
                          <button className="w-full px-3 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2" onClick={() => { setActionMenuId(null); setDeleteConfirm(c.id); }}>
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </PortalDropdown>
                      )}
                    </td>
                  </tr>
                    );
                  });
                })()
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t bg-slate-50/50">
            <p className="text-xs text-muted-foreground">Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total}</p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i;
                if (p < 1 || p > totalPages) return null;
                return (
                  <Button key={p} variant={p === page ? "default" : "outline"} size="sm" className="w-8 h-8 p-0" onClick={() => setPage(p)}>
                    {p}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-2">Delete Candidate?</h3>
            <p className="text-sm text-muted-foreground mb-5">This will permanently remove the candidate and all their data. This action cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(deleteConfirm)} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {portfolioModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setPortfolioModal(null)}>
          <div className="bg-white rounded-xl p-6 max-w-lg w-full shadow-xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4 flex-shrink-0">
              <div>
                <h3 className="font-semibold text-lg">Portfolio &amp; Projects ({portfolioModal.items.length})</h3>
                <p className="text-sm text-muted-foreground">Submitted by <span className="font-medium text-slate-700">{portfolioModal.name}</span></p>
              </div>
              <button onClick={() => setPortfolioModal(null)} className="text-slate-400 hover:text-slate-600" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 overflow-y-auto pr-1 flex-1">
              {portfolioModal.items.map((item: any, idx: number) => {
                const rawLink = item.link || item.url || "";
                const href = rawLink ? (/^https?:\/\//i.test(rawLink) ? rawLink : `https://${rawLink}`) : "";
                return (
                  <div key={item.id ?? idx} className="border border-slate-200 rounded-lg p-3 bg-slate-50/40">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-slate-900 truncate">{item.title || "Untitled"}</h4>
                        {(item.type || item.role) && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.type && <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-medium mr-1">{item.type}</span>}
                            {item.role && <span>Role: <span className="font-medium text-slate-700">{item.role}</span></span>}
                          </p>
                        )}
                      </div>
                    </div>
                    {item.description && <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 whitespace-pre-line">{item.description}</p>}
                    {item.tools && <p className="text-[11px] text-slate-500 mt-1.5"><span className="font-medium">Tools:</span> {item.tools}</p>}
                    {href && (
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-700 hover:underline truncate">{rawLink}</a>
                        <Button size="sm" variant="outline" className="h-7 text-xs flex-shrink-0" onClick={() => window.open(href, "_blank", "noopener")}>
                          <ExternalLink className="w-3 h-3 mr-1" /> Open
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2 justify-end mt-4 flex-shrink-0">
              <Button variant="outline" size="sm" onClick={() => setPortfolioModal(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {passwordModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => { setPasswordModal(null); setNewPassword(""); setShowPasswordField(false); }}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-1">Change Password</h3>
            <p className="text-sm text-muted-foreground mb-4">Set a new password for <span className="font-medium text-slate-700">{passwordModal.name}</span></p>
            <form onSubmit={e => { e.preventDefault(); if (newPassword.length >= 6) passwordMutation.mutate({ id: passwordModal.id, password: newPassword }); }}>
              <div className="relative mb-4">
                <Input
                  type={showPasswordField ? "text" : "password"}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="pr-10"
                  autoFocus
                  minLength={6}
                  required
                />
                <button type="button" onClick={() => setShowPasswordField(!showPasswordField)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" tabIndex={-1}>
                  {showPasswordField ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" size="sm" onClick={() => { setPasswordModal(null); setNewPassword(""); setShowPasswordField(false); }}>Cancel</Button>
                <Button type="submit" size="sm" disabled={passwordMutation.isPending || newPassword.length < 6}>
                  {passwordMutation.isPending ? "Saving..." : "Change Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {callLogModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setCallLogModal(null)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-start justify-between px-5 py-4 border-b bg-gradient-to-r from-blue-50 to-slate-50 rounded-t-xl flex-shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <PhoneCall className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{callLogModal.name}</h3>
                    <p className="text-xs text-slate-500">{callLogModal.phone || "No phone number"}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2.5 py-1 rounded-full">
                  {callLogsData?.length || 0} call{callLogsData?.length !== 1 ? "s" : ""} logged
                </span>
                <button onClick={() => setCallLogModal(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Existing logs */}
              <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2 min-h-0">
                {callLogsLoading ? (
                  <div className="flex items-center justify-center py-8 text-slate-400 text-sm">Loading call logs…</div>
                ) : !callLogsData?.length ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <PhoneOff className="w-8 h-8 text-slate-200 mb-2" />
                    <p className="text-sm font-medium text-slate-500">No call logs yet</p>
                    <p className="text-xs text-slate-400">Use the form below to log your first call</p>
                  </div>
                ) : (
                  callLogsData.map((log: any) => {
                    const outcomeConfig: Record<string, { label: string; color: string; Icon: any }> = {
                      answered:           { label: "Answered",          color: "bg-green-100 text-green-700",  Icon: PhoneCall },
                      no_answer:          { label: "No Answer",         color: "bg-slate-100 text-slate-600",  Icon: PhoneMissed },
                      busy:               { label: "Busy",              color: "bg-amber-100 text-amber-700",  Icon: PhoneOff },
                      voicemail:          { label: "Voicemail",         color: "bg-blue-100 text-blue-700",    Icon: PhoneIncoming },
                      callback_scheduled: { label: "Callback Scheduled",color: "bg-purple-100 text-purple-700",Icon: CalendarClock },
                    };
                    const oc = outcomeConfig[log.outcome] || { label: log.outcome || "—", color: "bg-slate-100 text-slate-600", Icon: Phone };
                    const d = new Date(log.callDate);
                    const dateStr = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
                    const timeStr = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
                    return (
                      <div key={log.id} className="border border-slate-100 rounded-lg p-3 bg-slate-50/50 hover:bg-slate-50 transition-colors group">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 flex-1 min-w-0">
                            <div className="mt-0.5">
                              <oc.Icon className="w-4 h-4 text-slate-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${oc.color}`}>{oc.label}</span>
                                {log.duration && (
                                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                                    <Clock className="w-3 h-3" />{log.duration}
                                  </span>
                                )}
                                <span className="text-[11px] text-slate-400">{dateStr} at {timeStr}</span>
                                {log.calledBy && <span className="text-[11px] text-slate-500 font-medium">by {log.calledBy}</span>}
                              </div>
                              {log.notes && <p className="text-xs text-slate-600 whitespace-pre-wrap">{log.notes}</p>}
                              {log.nextCallDate && (
                                <div className="mt-1.5 flex items-center gap-1 text-[11px] text-purple-600">
                                  <CalendarClock className="w-3 h-3" />
                                  <span>Next call: {new Date(log.nextCallDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
                                  {log.nextCallNotes && <span className="text-slate-500">— {log.nextCallNotes}</span>}
                                </div>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => { if (window.confirm("Delete this call log?")) deleteCallLogMutation.mutate(log.id); }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-all flex-shrink-0"
                            title="Delete call log"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add new log form */}
              <div className="border-t px-5 py-4 bg-slate-50/60 flex-shrink-0 rounded-b-xl">
                <p className="text-xs font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Log New Call
                </p>
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    const dateTime = callLogForm.callDate
                      ? (callLogForm.callTime ? `${callLogForm.callDate}T${callLogForm.callTime}:00` : `${callLogForm.callDate}T12:00:00`)
                      : new Date().toISOString();
                    addCallLogMutation.mutate({
                      callDate: dateTime,
                      duration: callLogForm.duration || null,
                      outcome: callLogForm.outcome || null,
                      notes: callLogForm.notes || null,
                      calledBy: callLogForm.calledBy || null,
                      nextCallDate: callLogForm.nextCallDate || null,
                      nextCallNotes: callLogForm.nextCallNotes || null,
                    });
                  }}
                  className="space-y-2.5"
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Date</label>
                      <input type="date" value={callLogForm.callDate} onChange={e => setCallLogForm(f => ({ ...f, callDate: e.target.value }))} className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400" required />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Time</label>
                      <input type="time" value={callLogForm.callTime} onChange={e => setCallLogForm(f => ({ ...f, callTime: e.target.value }))} className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Duration</label>
                      <input type="text" value={callLogForm.duration} onChange={e => setCallLogForm(f => ({ ...f, duration: e.target.value }))} placeholder="e.g. 5 min" className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Outcome</label>
                      <select value={callLogForm.outcome} onChange={e => setCallLogForm(f => ({ ...f, outcome: e.target.value }))} className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400">
                        <option value="answered">Answered</option>
                        <option value="no_answer">No Answer</option>
                        <option value="busy">Busy</option>
                        <option value="voicemail">Voicemail</option>
                        <option value="callback_scheduled">Callback Scheduled</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Called By</label>
                      <input type="text" value={callLogForm.calledBy} onChange={e => setCallLogForm(f => ({ ...f, calledBy: e.target.value }))} placeholder="Admin name" className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Next Call Date (optional)</label>
                      <input type="date" value={callLogForm.nextCallDate} onChange={e => setCallLogForm(f => ({ ...f, nextCallDate: e.target.value }))} className="w-full h-8 border rounded-md px-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block mb-1">Notes</label>
                    <textarea value={callLogForm.notes} onChange={e => setCallLogForm(f => ({ ...f, notes: e.target.value }))} placeholder="Call notes, key points discussed…" rows={2} className="w-full border rounded-md px-2 py-1.5 text-xs bg-white resize-none focus:outline-none focus:ring-1 focus:ring-blue-400" />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" disabled={addCallLogMutation.isPending} className="h-8 text-xs px-4">
                      {addCallLogMutation.isPending ? "Saving…" : <><Plus className="w-3.5 h-3.5 mr-1" />Log Call</>}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {blacklistTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => !profileStatusMutation.isPending && setBlacklistTarget(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-5 py-4 border-b bg-red-50">
              <span className="font-semibold text-red-900">Blacklist {blacklistTarget.name}</span>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-slate-600">Please provide a reason for blacklisting this candidate. It will be visible to admins reviewing the profile.</p>
              <div>
                <label className="text-xs font-medium text-slate-700 mb-1.5 block">Reason <span className="text-red-600">*</span></label>
                <textarea
                  value={blacklistReasonInput}
                  onChange={e => setBlacklistReasonInput(e.target.value)}
                  placeholder="e.g. Misrepresented experience, failed background check…"
                  rows={4}
                  autoFocus
                  className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t bg-slate-50">
              <Button variant="ghost" size="sm" disabled={profileStatusMutation.isPending} onClick={() => setBlacklistTarget(null)}>Cancel</Button>
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={profileStatusMutation.isPending || !blacklistReasonInput.trim()}
                onClick={async () => {
                  try {
                    await profileStatusMutation.mutateAsync({ id: blacklistTarget.id, profileStatus: "blacklisted", blacklistReason: blacklistReasonInput.trim() });
                    setBlacklistTarget(null);
                    setBlacklistReasonInput("");
                  } catch {}
                }}
              >
                {profileStatusMutation.isPending ? "Saving..." : "Blacklist"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
