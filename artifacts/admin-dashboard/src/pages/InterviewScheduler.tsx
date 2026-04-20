import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, Save, Send, Search, CheckCircle2, ArrowUpDown, ArrowUp, ArrowDown, X, Filter, Clock, AlertCircle } from "lucide-react";

type Interviewer = { id: number; fullName: string; email: string };
type Schedule = {
  id: number;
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
  date: string;
  time: string;
  link: string;
  status: string;
  interviewerId: string;
  notes: string;
};

function emptyDraft(): Draft {
  return { date: "", time: "", link: "", status: "scheduled", interviewerId: "", notes: "" };
}

function fromSchedule(s: Schedule | null): Draft {
  if (!s) return emptyDraft();
  return {
    date: s.interviewDate || "",
    time: s.interviewTime || "",
    link: s.interviewLink || "",
    status: s.status || "scheduled",
    interviewerId: s.interviewerId ? String(s.interviewerId) : "",
    notes: s.notes || "",
  };
}

function todayStr() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, "0"); const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function daysBetween(a: string, b: string) {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.round((da - db) / 86400000);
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

export default function InterviewScheduler() {
  const [, params] = useRoute("/jobs/:id/interview-scheduler");
  const jobId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});

  // Filters & sorting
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

  useEffect(() => {
    if (data?.rows) {
      setDrafts(prev => {
        const next: Record<number, Draft> = { ...prev };
        for (const r of data.rows) {
          if (!next[r.candidate.id]) next[r.candidate.id] = fromSchedule(r.schedule);
        }
        return next;
      });
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (vars: { row: Row; sendEmail: boolean }) => {
      const d = drafts[vars.row.candidate.id] || emptyDraft();
      return api.saveInterviewSchedule({
        jobId,
        candidateId: vars.row.candidate.id,
        applicationId: vars.row.applicationId,
        interviewDate: d.date || null,
        interviewTime: d.time || null,
        interviewLink: d.link || null,
        status: d.status,
        interviewerId: d.interviewerId ? parseInt(d.interviewerId) : null,
        notes: d.notes || null,
        sendEmail: vars.sendEmail,
      });
    },
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: ["interview-schedules", jobId] });
      if (vars.sendEmail) {
        toast({
          title: res?.emailSent ? "Saved & emailed" : "Saved (email not sent)",
          description: res?.emailSent
            ? `Interview details emailed to ${vars.row.candidate.email}`
            : "SMTP is not configured or email failed. Schedule was saved.",
          variant: res?.emailSent ? "default" : "destructive",
        });
      } else {
        toast({ title: "Schedule saved" });
      }
    },
    onError: (e: any) => {
      toast({ title: "Save failed", description: e?.message || "Please try again", variant: "destructive" });
    },
  });

  const update = (candidateId: number, patch: Partial<Draft>) => {
    setDrafts(prev => ({ ...prev, [candidateId]: { ...(prev[candidateId] || emptyDraft()), ...patch } }));
  };

  // Bucket counts based on current draft state (so newly entered dates immediately appear)
  const bucketCounts = useMemo(() => {
    const counts: Record<Bucket, number> = { today: 0, tomorrow: 0, thisWeek: 0, upcoming: 0, past: 0, unscheduled: 0 };
    if (!data?.rows) return counts;
    for (const r of data.rows) {
      const d = drafts[r.candidate.id] || fromSchedule(r.schedule);
      counts[bucketFor(d.date)]++;
    }
    return counts;
  }, [data, drafts]);

  const filteredRows = useMemo(() => {
    if (!data?.rows) return [];
    const q = search.trim().toLowerCase();
    let rows = data.rows.filter(r => {
      const d = drafts[r.candidate.id] || fromSchedule(r.schedule);
      if (q) {
        const m = (r.candidate.fullName || "").toLowerCase().includes(q) ||
                  (r.candidate.email || "").toLowerCase().includes(q);
        if (!m) return false;
      }
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (bucketFilter !== "all" && bucketFor(d.date) !== bucketFilter) return false;
      if (interviewerFilter !== "all") {
        if (interviewerFilter === "__none__") { if (d.interviewerId) return false; }
        else if (d.interviewerId !== interviewerFilter) return false;
      }
      if (fromDate && (!d.date || d.date < fromDate)) return false;
      if (toDate && (!d.date || d.date > toDate)) return false;
      return true;
    });

    rows = rows.slice().sort((a, b) => {
      const da = drafts[a.candidate.id] || fromSchedule(a.schedule);
      const db_ = drafts[b.candidate.id] || fromSchedule(b.schedule);
      let cmp = 0;
      if (sortKey === "date") {
        const ka = `${da.date || "9999-99-99"} ${da.time || "99:99"}`;
        const kb = `${db_.date || "9999-99-99"} ${db_.time || "99:99"}`;
        cmp = ka < kb ? -1 : ka > kb ? 1 : 0;
      } else if (sortKey === "name") {
        cmp = (a.candidate.fullName || "").localeCompare(b.candidate.fullName || "");
      } else if (sortKey === "status") {
        cmp = (da.status || "").localeCompare(db_.status || "");
      } else if (sortKey === "interviewer") {
        const ai = data.interviewers.find(i => String(i.id) === da.interviewerId)?.fullName || "zzz";
        const bi = data.interviewers.find(i => String(i.id) === db_.interviewerId)?.fullName || "zzz";
        cmp = ai.localeCompare(bi);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [data, drafts, search, statusFilter, bucketFilter, interviewerFilter, fromDate, toDate, sortKey, sortDir]);

  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  }
  if (!data) {
    return <div className="p-6 text-sm text-muted-foreground">Job not found.</div>;
  }

  const initials = (n: string) => (n || "?").trim().split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase();

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(k); setSortDir(k === "name" || k === "status" || k === "interviewer" ? "asc" : "asc"); }
  };
  const SortIcon = ({ k }: { k: SortKey }) => sortKey !== k
    ? <ArrowUpDown className="h-3 w-3 opacity-40 inline ml-1" />
    : sortDir === "asc" ? <ArrowUp className="h-3 w-3 inline ml-1" /> : <ArrowDown className="h-3 w-3 inline ml-1" />;

  const filtersActive = statusFilter !== "all" || bucketFilter !== "all" || interviewerFilter !== "all" || !!fromDate || !!toDate || !!search;

  const resetFilters = () => {
    setStatusFilter("all"); setBucketFilter("all"); setInterviewerFilter("all");
    setFromDate(""); setToDate(""); setSearch("");
  };

  const QUICK_BUCKETS: Bucket[] = ["today", "tomorrow", "thisWeek", "upcoming", "past", "unscheduled"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/jobs/${jobId}`}>
            <Button variant="ghost" size="sm" className="gap-1" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold flex items-center gap-2 truncate">
              <Calendar className="h-5 w-5 text-emerald-600" /> Interview Scheduler
            </h1>
            <p className="text-sm text-muted-foreground truncate">
              {data.job.title}{data.job.companyName ? ` · ${data.job.companyName}` : ""} · {data.rows.length} applicant{data.rows.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search applicants…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
      </div>

      {/* Quick bucket filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setBucketFilter("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${bucketFilter === "all" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
          data-testid="bucket-all"
        >
          All <span className="opacity-70 ml-1">{data.rows.length}</span>
        </button>
        {QUICK_BUCKETS.map(b => {
          const meta = BUCKET_META[b]; const count = bucketCounts[b]; const active = bucketFilter === b;
          const Icon = meta.icon;
          return (
            <button
              key={b}
              onClick={() => setBucketFilter(active ? "all" : b)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${active ? `${meta.chipBg} ${meta.chipText} border-current` : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
              data-testid={`bucket-${b}`}
            >
              {Icon && <Icon className="h-3 w-3" />}
              {meta.label} <span className="opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <Card>
        <CardContent className="p-3 flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Filter className="h-3.5 w-3.5" /> Filters
          </div>
          <div>
            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-8 text-xs" data-testid="filter-status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUS_OPTIONS.map(s => (<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>))}
              </SelectContent>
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
          <div>
            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">From date</label>
            <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="h-8 w-36 text-xs" data-testid="filter-from" />
          </div>
          <div>
            <label className="block text-[10px] font-medium uppercase text-slate-500 mb-1">To date</label>
            <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="h-8 w-36 text-xs" data-testid="filter-to" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-slate-500">Showing {filteredRows.length} of {data.rows.length}</span>
            {filtersActive && (
              <Button size="sm" variant="ghost" className="h-8 gap-1 text-xs" onClick={resetFilters} data-testid="filter-reset">
                <X className="h-3.5 w-3.5" /> Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[1200px]">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground cursor-pointer select-none" onClick={() => toggleSort("name")} data-testid="sort-name">
                  Applicant <SortIcon k="name" />
                </th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground cursor-pointer select-none" onClick={() => toggleSort("date")} data-testid="sort-date">
                  Date <SortIcon k="date" />
                </th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Time</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">When</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Interview Link</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground cursor-pointer select-none" onClick={() => toggleSort("status")} data-testid="sort-status">
                  Status <SortIcon k="status" />
                </th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground cursor-pointer select-none" onClick={() => toggleSort("interviewer")} data-testid="sort-interviewer">
                  Interviewer <SortIcon k="interviewer" />
                </th>
                <th className="p-3 text-right text-xs font-semibold uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No applicants match the current filters.</td></tr>
              )}
              {filteredRows.map(row => {
                const d = drafts[row.candidate.id] || emptyDraft();
                const lastSent = row.schedule?.lastEmailSentAt;
                const statusOpt = STATUS_OPTIONS.find(s => s.value === d.status) || STATUS_OPTIONS[0];
                const bucket = bucketFor(d.date);
                const bMeta = BUCKET_META[bucket];
                const BIcon = bMeta.icon;
                return (
                  <tr key={row.candidate.id} className={`border-b last:border-b-0 align-top hover:bg-muted/20 border-l-4 ${bMeta.rowBorder}`} data-testid={`row-applicant-${row.candidate.id}`}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {initials(row.candidate.fullName)}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/candidates/${row.candidate.id}`}>
                            <a className="font-medium text-foreground hover:text-emerald-600 truncate block" data-testid={`link-candidate-${row.candidate.id}`}>
                              {row.candidate.fullName || "Unknown"}
                            </a>
                          </Link>
                          <div className="text-xs text-muted-foreground truncate">{row.candidate.email}</div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${statusOpt.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusOpt.dot}`} />
                              {statusOpt.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <Input
                        type="date"
                        value={d.date}
                        onChange={e => update(row.candidate.id, { date: e.target.value })}
                        className="w-40"
                        data-testid={`input-date-${row.candidate.id}`}
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        type="time"
                        value={d.time}
                        onChange={e => update(row.candidate.id, { time: e.target.value })}
                        className="w-28"
                        data-testid={`input-time-${row.candidate.id}`}
                      />
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold ${bMeta.chipBg} ${bMeta.chipText}`} data-testid={`when-${row.candidate.id}`}>
                        {BIcon && <BIcon className="h-3 w-3" />}
                        {bMeta.label}
                      </span>
                    </td>
                    <td className="p-3">
                      <Input
                        type="url"
                        placeholder="https://meet.google.com/…"
                        value={d.link}
                        onChange={e => update(row.candidate.id, { link: e.target.value })}
                        className="w-60"
                        data-testid={`input-link-${row.candidate.id}`}
                      />
                    </td>
                    <td className="p-3">
                      <Select value={d.status} onValueChange={v => update(row.candidate.id, { status: v })}>
                        <SelectTrigger className="w-36" data-testid={`select-status-${row.candidate.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map(s => (
                            <SelectItem key={s.value} value={s.value}>
                              <span className="inline-flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                                {s.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3">
                      <Select
                        value={d.interviewerId || "__none__"}
                        onValueChange={v => update(row.candidate.id, { interviewerId: v === "__none__" ? "" : v })}
                      >
                        <SelectTrigger className="w-44" data-testid={`select-interviewer-${row.candidate.id}`}>
                          <SelectValue placeholder="Select…" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">Unassigned</SelectItem>
                          {data.interviewers.map(u => (
                            <SelectItem key={u.id} value={String(u.id)}>{u.fullName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          disabled={saveMutation.isPending}
                          onClick={() => saveMutation.mutate({ row, sendEmail: false })}
                          data-testid={`button-save-${row.candidate.id}`}
                        >
                          <Save className="h-3.5 w-3.5" /> Save
                        </Button>
                        <Button
                          size="sm"
                          className="gap-1 bg-emerald-600 hover:bg-emerald-700"
                          disabled={saveMutation.isPending || !d.date || !d.time}
                          onClick={() => saveMutation.mutate({ row, sendEmail: true })}
                          data-testid={`button-send-${row.candidate.id}`}
                          title={!d.date || !d.time ? "Set date and time first" : "Save & send email to candidate"}
                        >
                          <Send className="h-3.5 w-3.5" /> Save & Email
                        </Button>
                      </div>
                      {lastSent && (
                        <div className="text-[11px] text-emerald-600 mt-1 flex items-center justify-end gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Emailed {new Date(lastSent).toLocaleString()}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
