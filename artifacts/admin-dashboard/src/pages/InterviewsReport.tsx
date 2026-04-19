import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Users, CheckCircle2, XCircle, Clock, Star, Download, RotateCcw, Filter, ExternalLink } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  PieChart, Pie, Legend, LineChart, Line,
} from "recharts";

const RATING_LABELS: Record<string, string> = { poor: "Poor", average: "Average", good: "Good", strong: "Strong", excellent: "Excellent" };
const RATING_COLORS: Record<string, string> = { poor: "bg-red-100 text-red-700", average: "bg-orange-100 text-orange-700", good: "bg-blue-100 text-blue-700", strong: "bg-emerald-100 text-emerald-700", excellent: "bg-green-100 text-green-800" };
const DECISION_LABELS: Record<string, string> = { reject: "Reject", hold: "Hold", next_interview: "Next Interview", recommended: "Recommended", hire: "Hire" };
const DECISION_COLORS: Record<string, string> = { reject: "bg-red-100 text-red-700", hold: "bg-amber-100 text-amber-700", next_interview: "bg-blue-100 text-blue-700", recommended: "bg-emerald-100 text-emerald-700", hire: "bg-green-100 text-green-800" };

const RATING_CHART_COLORS: Record<string, string> = { excellent: "#16a34a", strong: "#10b981", good: "#3b82f6", average: "#f59e0b", poor: "#ef4444" };
const DECISION_CHART_COLORS: Record<string, string> = { hire: "#15803d", recommended: "#10b981", next_interview: "#3b82f6", hold: "#f59e0b", reject: "#ef4444" };

type Filters = {
  jobId: string;
  decision: string;
  rating: string;
  interviewType: string;
  interviewer: string;
  fromDate: string;
  toDate: string;
};

const EMPTY_FILTERS: Filters = { jobId: "all", decision: "all", rating: "all", interviewType: "all", interviewer: "", fromDate: "", toDate: "" };

export default function InterviewsReport() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [jobs, setJobs] = useState<{ id: number; title: string; company: string }[]>([]);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async (f: Filters) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (f.jobId && f.jobId !== "all") params.jobId = f.jobId;
      if (f.decision && f.decision !== "all") params.decision = f.decision;
      if (f.rating && f.rating !== "all") params.rating = f.rating;
      if (f.interviewType && f.interviewType !== "all") params.interviewType = f.interviewType;
      if (f.interviewer.trim()) params.interviewer = f.interviewer.trim();
      if (f.fromDate) params.fromDate = f.fromDate;
      if (f.toDate) params.toDate = f.toDate;
      const res = await api.getInterviewsReport(params);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getJobsList().then((res: any) => setJobs(res.jobs || res || [])).catch(() => {});
    fetchReport(EMPTY_FILTERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onApply = () => fetchReport(filters);
  const onReset = () => { setFilters(EMPTY_FILTERS); fetchReport(EMPTY_FILTERS); };

  const exportCsv = () => {
    if (!data?.evaluations?.length) return;
    const headers = ["Date", "Candidate", "Email", "Job", "Company", "Round", "Type", "Interviewer", "Rating", "Decision"];
    const rows = data.evaluations.map((e: any) => [
      e.interviewDate, e.candidateName, e.candidateEmail, e.jobTitle, e.jobCompany,
      e.interviewRound, e.interviewType, e.interviewerName,
      e.overallRating ? RATING_LABELS[e.overallRating] || e.overallRating : "",
      e.finalDecision ? DECISION_LABELS[e.finalDecision] || e.finalDecision : "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `interview-report-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const ratingChartData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.charts.ratingCounts).map(([k, v]) => ({ name: RATING_LABELS[k] || k, value: v as number, key: k }));
  }, [data]);

  const decisionChartData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.charts.decisionCounts)
      .map(([k, v]) => ({ name: DECISION_LABELS[k] || k, value: v as number, key: k }))
      .filter(d => d.value > 0);
  }, [data]);

  const stats = data?.stats || { totalEvaluations: 0, uniqueCandidates: 0, decisionsMade: 0, pending: 0, hireRate: 0, rejectRate: 0, avgRating: 0, avgRatingLabel: "—" };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600" /> Interview Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">Analyze interview outcomes, decisions, and ratings across jobs and interviewers.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={!data?.evaluations?.length}>
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-slate-700">
          <Filter className="w-4 h-4" /> Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Job</label>
            <Select value={filters.jobId} onValueChange={(v) => setFilters({ ...filters, jobId: v })}>
              <SelectTrigger><SelectValue placeholder="All jobs" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All jobs</SelectItem>
                {jobs.map(j => (<SelectItem key={j.id} value={String(j.id)}>{j.title}{j.company ? ` — ${j.company}` : ""}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Decision</label>
            <Select value={filters.decision} onValueChange={(v) => setFilters({ ...filters, decision: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All decisions</SelectItem>
                {Object.entries(DECISION_LABELS).map(([k, l]) => (<SelectItem key={k} value={k}>{l}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Rating</label>
            <Select value={filters.rating} onValueChange={(v) => setFilters({ ...filters, rating: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All ratings</SelectItem>
                {Object.entries(RATING_LABELS).map(([k, l]) => (<SelectItem key={k} value={k}>{l}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Interview Type</label>
            <Select value={filters.interviewType} onValueChange={(v) => setFilters({ ...filters, interviewType: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="physical">Physical</SelectItem>
                <SelectItem value="virtual">Virtual</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Interviewer (search)</label>
            <Input placeholder="Name contains…" value={filters.interviewer} onChange={(e) => setFilters({ ...filters, interviewer: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">From Date</label>
            <Input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">To Date</label>
            <Input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={onApply} className="flex-1 bg-emerald-600 hover:bg-emerald-700">Apply</Button>
            <Button variant="outline" onClick={onReset}><RotateCcw className="w-4 h-4" /></Button>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard icon={<BarChart3 className="w-5 h-5 text-emerald-600" />} label="Total Interviews" value={stats.totalEvaluations} />
        <KpiCard icon={<Users className="w-5 h-5 text-blue-600" />} label="Unique Candidates" value={stats.uniqueCandidates} />
        <KpiCard icon={<CheckCircle2 className="w-5 h-5 text-green-600" />} label="Hire / Recommend Rate" value={`${stats.hireRate}%`} />
        <KpiCard icon={<XCircle className="w-5 h-5 text-red-600" />} label="Reject Rate" value={`${stats.rejectRate}%`} />
        <KpiCard icon={<Clock className="w-5 h-5 text-amber-600" />} label="Pending Decision" value={stats.pending} />
        <KpiCard icon={<Star className="w-5 h-5 text-yellow-500" />} label="Avg Rating" value={`${stats.avgRating || "—"}`} sub={stats.avgRatingLabel} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Decision Breakdown</h3>
          {decisionChartData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={decisionChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e: any) => `${e.name}: ${e.value}`}>
                  {decisionChartData.map((d, i) => <Cell key={i} fill={DECISION_CHART_COLORS[d.key] || "#94a3b8"} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Rating Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ratingChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {ratingChartData.map((d, i) => <Cell key={i} fill={RATING_CHART_COLORS[d.key] || "#94a3b8"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Top Jobs by Interviews</h3>
          {!data?.charts?.topJobs?.length ? <EmptyChart /> : (
            <ResponsiveContainer width="100%" height={Math.max(220, data.charts.topJobs.length * 30)}>
              <BarChart data={data.charts.topJobs} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="jobTitle" width={140} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="hired" stackId="a" fill="#10b981" name="Hired" />
                <Bar dataKey="rejected" stackId="a" fill="#ef4444" name="Rejected" />
                <Bar dataKey="total" fill="#3b82f6" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Interviews Over Time (Monthly)</h3>
          {!data?.charts?.monthlyTrend?.length ? <EmptyChart /> : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data.charts.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} name="Total" />
                <Line type="monotone" dataKey="hired" stroke="#10b981" strokeWidth={2} name="Hired" />
                <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} name="Rejected" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Top Interviewers */}
      {data?.charts?.topInterviewers?.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Interviewer Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-3 py-2 text-left">Interviewer</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2 text-right">Hired</th>
                  <th className="px-3 py-2 text-right">Rejected</th>
                  <th className="px-3 py-2 text-right">Hire Rate</th>
                </tr>
              </thead>
              <tbody>
                {data.charts.topInterviewers.map((i: any) => {
                  const decided = i.hired + i.rejected;
                  const rate = decided > 0 ? Math.round((i.hired / decided) * 100) : 0;
                  return (
                    <tr key={i.name} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-medium text-slate-800">{i.name}</td>
                      <td className="px-3 py-2 text-right">{i.total}</td>
                      <td className="px-3 py-2 text-right text-green-700">{i.hired}</td>
                      <td className="px-3 py-2 text-right text-red-700">{i.rejected}</td>
                      <td className="px-3 py-2 text-right">{rate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Detail Table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Interview Records ({data?.evaluations?.length || 0})</h3>
        </div>
        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">Loading…</div>
        ) : !data?.evaluations?.length ? (
          <div className="p-10 text-center text-slate-500 text-sm">No interviews match the current filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Candidate</th>
                  <th className="px-3 py-2 text-left">Job</th>
                  <th className="px-3 py-2 text-center">Round</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Interviewer</th>
                  <th className="px-3 py-2 text-left">Rating</th>
                  <th className="px-3 py-2 text-left">Decision</th>
                  <th className="px-3 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.evaluations.map((ev: any) => (
                  <tr key={ev.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 whitespace-nowrap text-slate-600">{ev.interviewDate}</td>
                    <td className="px-3 py-2">
                      <Link href={`/candidates/${ev.candidateId}`} className="font-medium text-emerald-700 hover:underline">{ev.candidateName || `#${ev.candidateId}`}</Link>
                      <div className="text-xs text-slate-500">{ev.candidateEmail}</div>
                    </td>
                    <td className="px-3 py-2">
                      <Link href={`/jobs/${ev.jobId}`} className="font-medium text-slate-800 hover:underline">{ev.jobTitle || `#${ev.jobId}`}</Link>
                      <div className="text-xs text-slate-500">{ev.jobCompany}</div>
                    </td>
                    <td className="px-3 py-2 text-center">R{ev.interviewRound}</td>
                    <td className="px-3 py-2 capitalize text-slate-600">{ev.interviewType}</td>
                    <td className="px-3 py-2 text-slate-700">{ev.interviewerName}</td>
                    <td className="px-3 py-2">
                      {ev.overallRating ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${RATING_COLORS[ev.overallRating] || "bg-slate-100 text-slate-600"}`}>
                          {RATING_LABELS[ev.overallRating] || ev.overallRating}
                        </span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-3 py-2">
                      {ev.finalDecision ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${DECISION_COLORS[ev.finalDecision] || "bg-slate-100 text-slate-600"}`}>
                          {DECISION_LABELS[ev.finalDecision] || ev.finalDecision}
                        </span>
                      ) : <span className="text-slate-400">Pending</span>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <Link href={`/jobs/${ev.jobId}/evaluate/${ev.candidateId}/${ev.id}`}>
                        <Button variant="ghost" size="sm" className="h-7 px-2"><ExternalLink className="w-3.5 h-3.5" /></Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function KpiCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: any; sub?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">{icon}<span>{label}</span></div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
    </Card>
  );
}

function EmptyChart() {
  return <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">No data</div>;
}
