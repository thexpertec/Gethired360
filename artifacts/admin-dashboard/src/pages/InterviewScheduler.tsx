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
import { ArrowLeft, Calendar, Save, Send, Search, CheckCircle2 } from "lucide-react";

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
  { value: "scheduled", label: "Scheduled", color: "bg-blue-100 text-blue-700" },
  { value: "confirmed", label: "Confirmed", color: "bg-emerald-100 text-emerald-700" },
  { value: "completed", label: "Completed", color: "bg-violet-100 text-violet-700" },
  { value: "rescheduled", label: "Rescheduled", color: "bg-amber-100 text-amber-700" },
  { value: "no_show", label: "No Show", color: "bg-orange-100 text-orange-700" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-700" },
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

export default function InterviewScheduler() {
  const [, params] = useRoute("/jobs/:id/interview-scheduler");
  const jobId = parseInt(params?.id || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});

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

  const filteredRows = useMemo(() => {
    if (!data?.rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.rows;
    return data.rows.filter(r =>
      (r.candidate.fullName || "").toLowerCase().includes(q) ||
      (r.candidate.email || "").toLowerCase().includes(q)
    );
  }, [data, search]);

  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  }
  if (!data) {
    return <div className="p-6 text-sm text-muted-foreground">Job not found.</div>;
  }

  const initials = (n: string) => (n || "?").trim().split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase();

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

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[1100px]">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Applicant</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Date</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Time</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Interview Link</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Status</th>
                <th className="p-3 text-left text-xs font-semibold uppercase text-muted-foreground">Interviewer</th>
                <th className="p-3 text-right text-xs font-semibold uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No applicants found.</td></tr>
              )}
              {filteredRows.map(row => {
                const d = drafts[row.candidate.id] || emptyDraft();
                const lastSent = row.schedule?.lastEmailSentAt;
                const statusOpt = STATUS_OPTIONS.find(s => s.value === d.status) || STATUS_OPTIONS[0];
                return (
                  <tr key={row.candidate.id} className="border-b last:border-b-0 align-top hover:bg-muted/20" data-testid={`row-applicant-${row.candidate.id}`}>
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
                          <Badge className={`mt-1 text-[10px] ${statusOpt.color} border-0`}>{statusOpt.label}</Badge>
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
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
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
