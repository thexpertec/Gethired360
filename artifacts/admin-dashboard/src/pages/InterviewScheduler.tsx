import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Calendar, Save, Send, Search, CheckCircle2, ArrowUpDown, ArrowUp, ArrowDown,
  X, Filter, Clock, AlertCircle, Plus, Trash2, ChevronDown, ChevronRight, ExternalLink, Video,
  Phone, Eye, FileText,
} from "lucide-react";

type Interviewer = { id: number; fullName: string; email: string };
type Schedule = {
  id: number;
  roundNumber: number;
  roundLabel: string | null;
  interviewDate: string | null;
  interviewTime: string | null;
  interviewLink: string | null;
  status: string;
  interviewerId: number | null;
  interviewerName: string | null;
  notes: string | null;
  lastEmailSentAt: string | null;
};
type Row = {
  applicationId: number;
  applicationStatus: string;
  candidate: { id: number; fullName: string; email: string; phone: string | null; avatar: string | null };
  rounds: Schedule[];
  schedule: Schedule | null;
};

const STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled", color: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  { value: "confirmed", label: "Confirmed", color: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  { value: "completed", label: "Completed", color: "bg-violet-100 text-violet-700", dot: "bg-violet-500" },
  { value: "rescheduled", label: "Rescheduled", color: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  { value: "no_show", label: "No Show", color: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-700", dot: "bg-red-500" },
];

type Draft = {
  id?: number;
  roundNumber: number;
  roundLabel: string;
  date: string;
  time: string;
  link: string;
  status: string;
  interviewerId: string;
  notes: string;
  lastEmailSentAt: string | null;
  _new?: boolean;
};

function emptyDraft(roundNumber = 1): Draft {
  return { roundNumber, roundLabel: "", date: "", time: "", link: "", status: "scheduled", interviewerId: "", notes: "", lastEmailSentAt: null, _new: true };
}

function fromSchedule(s: Schedule): Draft {
  return {
    id: s.id,
    roundNumber: s.roundNumber || 1,
    roundLabel: s.roundLabel || "",
    date: s.interviewDate || "",
    time: s.interviewTime || "",
    link: s.interviewLink || "",
    status: s.status || "scheduled",
    interviewerId: s.interviewerId ? String(s.interviewerId) : "",
    notes: s.notes || "",
    lastEmailSentAt: s.lastEmailSentAt,
  };
}

function todayStr() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, "0"); const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
function daysBetween(a: string, b: string) {
  return Math.round((new Date(a + "T00:00:00").getTime() - new Date(b + "T00:00:00").getTime()) / 86400000);
}

type Bucket = "today" | "tomorrow" | "thisWeek" | "upcoming" | "past" | "unscheduled";
function bucketFor(date: string): Bucket {
  if (!date) return "unscheduled";
  const diff = daysBetween(date, todayStr());
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff > 1 && diff <= 7) return "thisWeek";
  if (diff > 7) return "upcoming";
  return "past";
}

const BUCKET_META: Record<Bucket, { label: string; rowBorder: string; chipBg: string; chipText: string; icon?: any }> = {
  today: { label: "Today", rowBorder: "border-l-rose-500", chipBg: "bg-rose-100", chipText: "text-rose-700", icon: AlertCircle },
  tomorrow: { label: "Tomorrow", rowBorder: "border-l-amber-500", chipBg: "bg-amber-100", chipText: "text-amber-700", icon: Clock },
  thisWeek: { label: "This week", rowBorder: "border-l-yellow-400", chipBg: "bg-yellow-100", chipText: "text-yellow-700" },
  upcoming: { label: "Upcoming", rowBorder: "border-l-emerald-400", chipBg: "bg-emerald-100", chipText: "text-emerald-700" },
  past: { label: "Past", rowBorder: "border-l-slate-300", chipBg: "bg-slate-100", chipText: "text-slate-600" },
  unscheduled: { label: "Unscheduled", rowBorder: "border-l-transparent", chipBg: "bg-slate-100", chipText: "text-slate-500" },
};

type SortKey = "date" | "name" | "status" | "interviewer";

function isValidUrl(u: string) {
  if (!u) return false;
  const trimmed = u.trim();
  if (/\s/.test(trimmed)) return false;
  try {
    const x = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    return !!x.host && x.host.includes(".");
  } catch { return false; }
}
function joinHref(u: string) { return u.startsWith("http") ? u : `https://${u}`; }

export default function InterviewScheduler() {
  const [, params] = useRoute("/jobs/:id/interview-scheduler");
  const jobId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  // drafts: Map<candidateId, Draft[]> — one draft per round (existing or new)
  const [drafts, setDrafts] = useState<Record<number, Draft[]>>({});
  // expanded: Set<candidateId> of expanded candidates (collapsed by default if rounds <= 1)
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bucketFilter, setBucketFilter] = useState<"all" | Bucket>("all");
  const [interviewerFilter, setInterviewerFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const { data, isLoading } = useQuery<{ job: { id: number; title: string; companyName: string }; rows: Row[]; interviewers: Interviewer[] }>({
    queryKey: ["interview-schedules", jobId],
    queryFn: () => api.getJobInterviewSchedules(jobId),
    enabled: !!jobId,
  });

  // Sync server data into drafts; preserve unsaved new rounds (those without an id)
  useEffect(() => {
    if (!data?.rows) return;
    setDrafts(prev => {
      const next: Record<number, Draft[]> = {};
      for (const r of data.rows) {
        const serverDrafts = r.rounds.length > 0 ? r.rounds.map(fromSchedule) : [emptyDraft(1)];
        const prevList = prev[r.candidate.id] || [];
        const unsavedNew = prevList.filter(d => d._new && !d.id);
        // Replace existing rounds from server, append any unsaved new drafts
        next[r.candidate.id] = [...serverDrafts, ...unsavedNew];
      }
      return next;
    });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (vars: { row: Row; draft: Draft; sendEmail: boolean }) => api.saveInterviewSchedule({
      id: vars.draft.id,
      jobId,
      candidateId: vars.row.candidate.id,
      applicationId: vars.row.applicationId,
      roundNumber: vars.draft.roundNumber,
      roundLabel: vars.draft.roundLabel || null,
      interviewDate: vars.draft.date || null,
      interviewTime: vars.draft.time || null,
      interviewLink: vars.draft.link || null,
      status: vars.draft.status,
      interviewerId: vars.draft.interviewerId ? parseInt(vars.draft.interviewerId) : null,
      notes: vars.draft.notes || null,
      sendEmail: vars.sendEmail,
    }),
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: ["interview-schedules", jobId] });
      if (vars.sendEmail) {
        toast({
          title: res?.emailSent ? "Saved & emailed" : "Saved (email not sent)",
          description: res?.emailSent ? `Interview details emailed to ${vars.row.candidate.email}` : "SMTP not configured or email failed.",
          variant: res?.emailSent ? "default" : "destructive",
        });
      } else {
        toast({ title: `Round ${vars.draft.roundNumber} saved` });
      }
    },
    onError: (e: any) => toast({ title: "Save failed", description: e?.message || "Please try again", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteInterviewSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interview-schedules", jobId] });
      toast({ title: "Round deleted" });
    },
    onError: (e: any) => toast({ title: "Delete failed", description: e?.message || "Please try again", variant: "destructive" }),
  });

  const updateDraft = (candidateId: number, idx: number, patch: Partial<Draft>) => {
    setDrafts(prev => {
      const list = (prev[candidateId] || []).slice();
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, [candidateId]: list };
    });
  };

  const addRound = (candidateId: number) => {
    setDrafts(prev => {
      const list = prev[candidateId] || [];
      const next = list.length === 0 ? 1 : Math.max(...list.map(d => d.roundNumber || 1)) + 1;
      return { ...prev, [candidateId]: [...list, emptyDraft(next)] };
    });
    setExpanded(prev => ({ ...prev, [candidateId]: true }));
  };

  const removeUnsavedDraft = (candidateId: number, idx: number) => {
    setDrafts(prev => {
      const list = (prev[candidateId] || []).slice();
      list.splice(idx, 1);
      if (list.length === 0) list.push(emptyDraft(1));
      return { ...prev, [candidateId]: list };
    });
  };

  const toggleExpand = (candidateId: number) => setExpanded(prev => ({ ...prev, [candidateId]: !prev[candidateId] }));

  // Determine the "primary" round for filtering/sorting: the first upcoming non-past, else the latest by round
  const primaryDraftFor = (candidateId: number, drafts: Draft[]): Draft => {
    if (!drafts || drafts.length === 0) return emptyDraft(1);
    const today = todayStr();
    const upcoming = drafts.filter(d => d.date && d.date >= today).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    if (upcoming.length > 0) return upcoming[0];
    return drafts.slice().sort((a, b) => (b.roundNumber || 0) - (a.roundNumber || 0))[0];
  };

  const bucketCounts = useMemo(() => {
    const counts: Record<Bucket, number> = { today: 0, tomorrow: 0, thisWeek: 0, upcoming: 0, past: 0, unscheduled: 0 };
    if (!data?.rows) return counts;
    for (const r of data.rows) {
      const list = drafts[r.candidate.id] || [];
      const p = primaryDraftFor(r.candidate.id, list);
      counts[bucketFor(p.date)]++;
    }
    return counts;
  }, [data, drafts]);

  const filteredRows = useMemo(() => {
    if (!data?.rows) return [];
    const q = search.trim().toLowerCase();
    let rows = data.rows.filter(r => {
      const list = drafts[r.candidate.id] || [];
      const p = primaryDraftFor(r.candidate.id, list);
      if (q && !((r.candidate.fullName || "").toLowerCase().includes(q) || (r.candidate.email || "").toLowerCase().includes(q))) return false;
      if (statusFilter !== "all" && !list.some(d => d.status === statusFilter)) return false;
      if (bucketFilter !== "all" && bucketFor(p.date) !== bucketFilter) return false;
      if (interviewerFilter !== "all") {
        const has = interviewerFilter === "__none__"
          ? list.some(d => !d.interviewerId)
          : list.some(d => d.interviewerId === interviewerFilter);
        if (!has) return false;
      }
      if (fromDate && !list.some(d => d.date && d.date >= fromDate)) return false;
      if (toDate && !list.some(d => d.date && d.date <= toDate)) return false;
      return true;
    });

    rows = rows.slice().sort((a, b) => {
      const pa = primaryDraftFor(a.candidate.id, drafts[a.candidate.id] || []);
      const pb = primaryDraftFor(b.candidate.id, drafts[b.candidate.id] || []);
      let cmp = 0;
      if (sortKey === "date") {
        const ka = `${pa.date || "9999-99-99"} ${pa.time || "99:99"}`;
        const kb = `${pb.date || "9999-99-99"} ${pb.time || "99:99"}`;
        cmp = ka < kb ? -1 : ka > kb ? 1 : 0;
      } else if (sortKey === "name") cmp = (a.candidate.fullName || "").localeCompare(b.candidate.fullName || "");
      else if (sortKey === "status") cmp = (pa.status || "").localeCompare(pb.status || "");
      else if (sortKey === "interviewer") {
        const ai = data.interviewers.find(i => String(i.id) === pa.interviewerId)?.fullName || "zzz";
        const bi = data.interviewers.find(i => String(i.id) === pb.interviewerId)?.fullName || "zzz";
        cmp = ai.localeCompare(bi);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return rows;
  }, [data, drafts, search, statusFilter, bucketFilter, interviewerFilter, fromDate, toDate, sortKey, sortDir]);

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  if (!data) return <div className="p-6 text-sm text-muted-foreground">Job not found.</div>;

  const initials = (n: string) => (n || "?").trim().split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase();
  const toggleSort = (k: SortKey) => { if (sortKey === k) setSortDir(d => d === "asc" ? "desc" : "asc"); else setSortKey(k); };
  const SortIcon = ({ k }: { k: SortKey }) => sortKey !== k
    ? <ArrowUpDown className="h-3 w-3 opacity-40 inline ml-1" />
    : sortDir === "asc" ? <ArrowUp className="h-3 w-3 inline ml-1" /> : <ArrowDown className="h-3 w-3 inline ml-1" />;
  const filtersActive = statusFilter !== "all" || bucketFilter !== "all" || interviewerFilter !== "all" || !!fromDate || !!toDate || !!search;
  const resetFilters = () => { setStatusFilter("all"); setBucketFilter("all"); setInterviewerFilter("all"); setFromDate(""); setToDate(""); setSearch(""); };
  const QUICK_BUCKETS: Bucket[] = ["today", "tomorrow", "thisWeek", "upcoming", "past", "unscheduled"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/jobs/${jobId}`}>
            <Button variant="ghost" size="sm" className="gap-1" data-testid="button-back"><ArrowLeft className="h-4 w-4" /> Back</Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold flex items-center gap-2 truncate">
              <Calendar className="h-5 w-5 text-emerald-600" /> Interview Scheduler
            </h1>
            <p className="text-sm text-muted-foreground truncate">
              {data.job.title}{data.job.companyName ? ` · ${data.job.companyName}` : ""} · {data.rows.length} applicant{data.rows.length === 1 ? "" : "s"} · supports multi-round
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search applicants…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" data-testid="input-search" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setBucketFilter("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${bucketFilter === "all" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
          data-testid="bucket-all">All <span className="opacity-70 ml-1">{data.rows.length}</span></button>
        {QUICK_BUCKETS.map(b => {
          const meta = BUCKET_META[b]; const count = bucketCounts[b]; const active = bucketFilter === b; const Icon = meta.icon;
          return (
            <button key={b} onClick={() => setBucketFilter(active ? "all" : b)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${active ? `${meta.chipBg} ${meta.chipText} border-current` : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
              data-testid={`bucket-${b}`}>
              {Icon && <Icon className="h-3 w-3" />}{meta.label} <span className="opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-3 flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><Filter className="h-3.5 w-3.5" /> Filters</div>
          <div>
            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-8 text-xs" data-testid="filter-status"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All statuses</SelectItem>{STATUS_OPTIONS.map(s => (<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>))}</SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Interviewer</label>
            <Select value={interviewerFilter} onValueChange={setInterviewerFilter}>
              <SelectTrigger className="w-44 h-8 text-xs" data-testid="filter-interviewer"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All interviewers</SelectItem>
                <SelectItem value="__none__">Unassigned</SelectItem>
                {data.interviewers.map(i => (<SelectItem key={i.id} value={String(i.id)}>{i.fullName}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div><label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">From date</label>
            <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="h-8 w-36 text-xs" data-testid="filter-from" /></div>
          <div><label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">To date</label>
            <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="h-8 w-36 text-xs" data-testid="filter-to" /></div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-slate-500">Showing {filteredRows.length} of {data.rows.length}</span>
            {filtersActive && (<Button size="sm" variant="ghost" className="h-8 gap-1 text-xs" onClick={resetFilters} data-testid="filter-reset"><X className="h-3.5 w-3.5" /> Reset</Button>)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-3 flex flex-wrap items-center gap-2 text-xs border-t bg-muted/20">
          <span className="font-semibold text-slate-600 mr-1">Sort by:</span>
          {(["date","name","status","interviewer"] as SortKey[]).map(k => (
            <button key={k} onClick={() => toggleSort(k)} data-testid={`sort-${k}`}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${sortKey === k ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
              {k === "date" ? "Date" : k === "name" ? "Name" : k === "status" ? "Status" : "Interviewer"}
              <SortIcon k={k} />
            </button>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-2">
        {filteredRows.length === 0 && (
          <Card><CardContent className="p-8 text-center text-muted-foreground text-sm">No applicants match the current filters.</CardContent></Card>
        )}
        {filteredRows.map((row, rowIdx) => {
          const list = drafts[row.candidate.id] || [emptyDraft(1)];
          const realRoundCount = list.filter(d => d.id).length;
          const primary = primaryDraftFor(row.candidate.id, list);
          const primaryStatus = STATUS_OPTIONS.find(s => s.value === primary.status) || STATUS_OPTIONS[0];
          const primaryBucket = bucketFor(primary.date); const pMeta = BUCKET_META[primaryBucket]; const PIcon = pMeta.icon;
          const isExpanded = expanded[row.candidate.id] ?? false;
          const interviewerName = primary.interviewerId ? data.interviewers.find(u => String(u.id) === primary.interviewerId)?.fullName : null;
          const primaryLinkValid = isValidUrl(primary.link);
          const isUnscheduled = !primary.date;
          const dateLabel = isUnscheduled ? "" : new Date(primary.date + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
          const timeLabel = primary.time ? primary.time : "";

          return (
            <Card key={row.candidate.id} className={`border-l-4 ${pMeta.rowBorder} overflow-hidden`} data-testid={`card-applicant-${row.candidate.id}`}>
              {/* Compact summary header */}
              <div
                role="button" tabIndex={0}
                onClick={() => toggleExpand(row.candidate.id)}
                onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleExpand(row.candidate.id); } }}
                className="w-full flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors text-left cursor-pointer select-none"
                data-testid={`toggle-${row.candidate.id}`}
              >
                <div className="text-xs font-semibold text-slate-400 w-6 text-center flex-shrink-0 tabular-nums">{rowIdx + 1}</div>
                <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold flex-shrink-0">{initials(row.candidate.fullName)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/candidates/${row.candidate.id}`}>
                      <a onClick={e => e.stopPropagation()} className="font-semibold text-foreground hover:text-emerald-600 truncate" data-testid={`link-candidate-${row.candidate.id}`}>{row.candidate.fullName || "Unknown"}</a>
                    </Link>
                    <span className="inline-flex items-center text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-full" title="Candidate ID">#{row.candidate.id}</span>
                    {realRoundCount > 1 ? (
                      <span className="inline-flex items-center text-[10px] font-semibold text-violet-700 bg-violet-100 px-1.5 py-0.5 rounded-full">{realRoundCount} rounds</span>
                    ) : (
                      <span className="inline-flex items-center justify-center h-5 min-w-[24px] px-1.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">R{primary.roundNumber}</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground truncate flex items-center gap-2 flex-wrap">
                    <span className="truncate">{row.candidate.email}</span>
                    {row.candidate.phone && (
                      <span className="inline-flex items-center gap-1 text-slate-500"><Phone className="h-3 w-3" /> {row.candidate.phone}</span>
                    )}
                  </div>
                </div>
                <div className="hidden sm:flex flex-col items-end text-right text-xs gap-1 flex-shrink-0">
                  {isUnscheduled ? (
                    <div className="text-slate-400 font-medium italic">Not scheduled</div>
                  ) : (
                    <div className="text-foreground font-medium">{dateLabel}{timeLabel && <span className="text-muted-foreground"> · {timeLabel}</span>}</div>
                  )}
                  <div className="flex items-center gap-1.5">
                    {!isUnscheduled && <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${pMeta.chipBg} ${pMeta.chipText}`}>{PIcon && <PIcon className="h-2.5 w-2.5" />}{pMeta.label}</span>}
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${primaryStatus.color}`}><span className={`w-1.5 h-1.5 rounded-full ${primaryStatus.dot}`} />{primaryStatus.label}</span>
                  </div>
                </div>
                {interviewerName && <div className="hidden md:block text-xs text-slate-600 max-w-[110px] truncate flex-shrink-0">👤 {interviewerName}</div>}
                <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
                  <a href={`/profile/${row.candidate.id}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    className="inline-flex items-center justify-center h-8 w-8 rounded-md text-slate-500 hover:text-emerald-600 hover:bg-emerald-50"
                    title="View public profile" data-testid={`profile-${row.candidate.id}`}>
                    <Eye className="h-4 w-4" />
                  </a>
                  <a href={`/candidate/${row.candidate.id}/cv`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    className="inline-flex items-center justify-center h-8 w-8 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                    title="View CV" data-testid={`cv-${row.candidate.id}`}>
                    <FileText className="h-4 w-4" />
                  </a>
                </div>
                {primaryLinkValid && (
                  <a href={joinHref(primary.link)} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap flex-shrink-0"
                    data-testid={`join-summary-${row.candidate.id}`}>
                    <Video className="h-3 w-3" /> Join
                  </a>
                )}
                <div className="text-slate-400 flex-shrink-0">{isExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}</div>
              </div>

              {/* Expanded per-round editor */}
              {isExpanded && (
                <div className="border-t bg-slate-50/50 divide-y divide-slate-200">
                  {list.map((d, idx) => {
                    const statusOpt = STATUS_OPTIONS.find(s => s.value === d.status) || STATUS_OPTIONS[0];
                    const bucket = bucketFor(d.date); const bMeta = BUCKET_META[bucket]; const BIcon = bMeta.icon;
                    const linkValid = isValidUrl(d.link);
                    const canSave = !!d.date && !!d.time;
                    return (
                      <div key={`${row.candidate.id}-${d.id || `new-${idx}`}`} className="p-3 sm:p-4 space-y-3" data-testid={`row-applicant-${row.candidate.id}-round-${d.roundNumber}`}>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center justify-center h-6 min-w-[32px] px-2 rounded-md bg-slate-900 text-white text-xs font-bold">R{d.roundNumber}</span>
                            <Input
                              placeholder="Round label (e.g. Tech screen)"
                              value={d.roundLabel}
                              onChange={e => updateDraft(row.candidate.id, idx, { roundLabel: e.target.value })}
                              className="h-8 w-44 text-xs"
                              data-testid={`input-label-${row.candidate.id}-${idx}`}
                            />
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${bMeta.chipBg} ${bMeta.chipText}`}>{BIcon && <BIcon className="h-3 w-3" />}{bMeta.label}</span>
                          </div>
                          {d.id ? (
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600 hover:bg-red-50" disabled={deleteMutation.isPending} onClick={() => { if (confirm(`Delete Round ${d.roundNumber}?`)) deleteMutation.mutate(d.id!); }} data-testid={`button-delete-${row.candidate.id}-${idx}`} title="Delete round">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : list.length > 1 ? (
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-slate-500 hover:bg-slate-100" onClick={() => removeUnsavedDraft(row.candidate.id, idx)} title="Discard new round">
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          ) : null}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          <div>
                            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Date</label>
                            <Input type="date" value={d.date} onChange={e => updateDraft(row.candidate.id, idx, { date: e.target.value })} className="h-8 text-xs" data-testid={`input-date-${row.candidate.id}-${idx}`} />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Time</label>
                            <Input type="time" value={d.time} onChange={e => updateDraft(row.candidate.id, idx, { time: e.target.value })} className="h-8 text-xs" data-testid={`input-time-${row.candidate.id}-${idx}`} />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Status</label>
                            <Select value={d.status} onValueChange={v => updateDraft(row.candidate.id, idx, { status: v })}>
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-status-${row.candidate.id}-${idx}`}>
                                <SelectValue>
                                  <span className="inline-flex items-center gap-2"><span className={`w-1.5 h-1.5 rounded-full ${statusOpt.dot}`} />{statusOpt.label}</span>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {STATUS_OPTIONS.map(s => (<SelectItem key={s.value} value={s.value}><span className="inline-flex items-center gap-2"><span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}</span></SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Interviewer</label>
                            <Select value={d.interviewerId || "__none__"} onValueChange={v => updateDraft(row.candidate.id, idx, { interviewerId: v === "__none__" ? "" : v })}>
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-interviewer-${row.candidate.id}-${idx}`}><SelectValue placeholder="Select…" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__none__">Unassigned</SelectItem>
                                {data.interviewers.map(u => (<SelectItem key={u.id} value={String(u.id)}>{u.fullName}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Meeting link</label>
                          <div className="flex items-center gap-1.5">
                            <Input type="url" placeholder="https://meet.google.com/…" value={d.link} onChange={e => updateDraft(row.candidate.id, idx, { link: e.target.value })} className="h-8 text-xs flex-1" data-testid={`input-link-${row.candidate.id}-${idx}`} />
                            {linkValid && (
                              <a href={joinHref(d.link)} target="_blank" rel="noopener noreferrer" data-testid={`join-${row.candidate.id}-${idx}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap">
                                <Video className="h-3 w-3" /> Join <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                          {d.lastEmailSentAt ? (
                            <div className="text-[11px] text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Emailed {new Date(d.lastEmailSentAt).toLocaleString()}
                            </div>
                          ) : <div />}
                          <div className="flex items-center gap-1.5">
                            <Button size="sm" variant="outline" className="gap-1 h-8" disabled={saveMutation.isPending} onClick={() => saveMutation.mutate({ row, draft: d, sendEmail: false })} data-testid={`button-save-${row.candidate.id}-${idx}`}>
                              <Save className="h-3.5 w-3.5" /> Save
                            </Button>
                            <Button size="sm" className="gap-1 h-8 bg-emerald-600 hover:bg-emerald-700" disabled={saveMutation.isPending || !canSave} onClick={() => saveMutation.mutate({ row, draft: d, sendEmail: true })} data-testid={`button-send-${row.candidate.id}-${idx}`} title={!canSave ? "Set date and time first" : "Save & email candidate"}>
                              <Send className="h-3.5 w-3.5" /> Save & Email
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="p-3 bg-white">
                    <Button size="sm" variant="outline" className="h-8 gap-1 text-xs border-dashed w-full sm:w-auto" onClick={() => addRound(row.candidate.id)} data-testid={`button-add-round-${row.candidate.id}`}>
                      <Plus className="h-3.5 w-3.5" /> Add round
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
