import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  TrendingUp, Users, Trophy, Star, Target, Download, RotateCcw, Filter,
  ExternalLink, Award, AlertTriangle, Info, CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  PieChart, Pie, Legend, LabelList,
} from "recharts";

const TIER_COLORS: Record<string, string> = {
  strong_hire: "#15803d",
  hire: "#10b981",
  hold: "#f59e0b",
  reject: "#ef4444",
  insufficient: "#94a3b8",
};
const TIER_BADGE: Record<string, string> = {
  strong_hire: "bg-green-100 text-green-800 border border-green-200",
  hire: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  hold: "bg-amber-100 text-amber-700 border border-amber-200",
  reject: "bg-red-100 text-red-700 border border-red-200",
  insufficient: "bg-slate-100 text-slate-600 border border-slate-200",
};

type Filters = { jobId: string; fromDate: string; toDate: string; minScore: string };
const EMPTY: Filters = { jobId: "all", fromDate: "", toDate: "", minScore: "0" };

export default function HiringReport() {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [jobs, setJobs] = useState<{ id: number; title: string; company?: string }[]>([]);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async (f: Filters) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (f.jobId && f.jobId !== "all") params.jobId = f.jobId;
      if (f.fromDate) params.fromDate = f.fromDate;
      if (f.toDate) params.toDate = f.toDate;
      if (f.minScore && parseInt(f.minScore) > 0) params.minScore = f.minScore;
      const res = await api.getHiringReport(params);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getJobsList().then((res: any) => setJobs(res.jobs || res || [])).catch(() => {});
    fetchData(EMPTY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onApply = () => fetchData(filters);
  const onReset = () => { setFilters(EMPTY); fetchData(EMPTY); };

  const exportCsv = () => {
    if (!data?.candidates?.length) return;
    const headers = ["Rank", "Candidate", "Email", "Job", "Company", "Rounds", "Job Skills %", "Profile Skills %", "Soft Skills %", "Red Flags", "Composite", "Tier", "Latest Decision", "Suggestion"];
    const rows = data.candidates.map((c: any, i: number) => [
      i + 1, c.candidateName, c.candidateEmail, c.jobTitle, c.jobCompany, c.roundCount,
      c.jobSkillsScore, c.profileSkillsScore, c.softSkillsScore, c.redFlagCount,
      c.composite, c.tierLabel, c.latestDecision || "", c.suggestion,
    ]);
    const csv = [headers, ...rows].map((r: any[]) => r.map((v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `hiring-report-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const tierChartData = useMemo(() => {
    if (!data) return [];
    return [
      { key: "strong_hire", name: "Strong Hire", value: data.tierCounts.strong_hire || 0 },
      { key: "hire", name: "Hire", value: data.tierCounts.hire || 0 },
      { key: "hold", name: "Hold / Next", value: data.tierCounts.hold || 0 },
      { key: "reject", name: "Not Recommended", value: data.tierCounts.reject || 0 },
      { key: "insufficient", name: "Insufficient Data", value: data.tierCounts.insufficient || 0 },
    ].filter(d => d.value > 0);
  }, [data]);

  const top10 = useMemo(() => (data?.candidates || []).slice(0, 10).map((c: any) => ({
    name: (c.candidateName || "").length > 18 ? c.candidateName.slice(0, 16) + "…" : c.candidateName,
    fullName: c.candidateName,
    score: c.composite,
    tier: c.tier,
  })), [data]);

  const stats = data?.stats || { total: 0, avgScore: 0, strongHires: 0, hires: 0, holds: 0, rejects: 0, decisionsMade: 0, pending: 0, alignmentRate: 0, topCandidate: null };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-600" /> Hiring Report
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Composite hire score per candidate with tier suggestions to help you decide whom to hire.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={!data?.candidates?.length} data-testid="button-export">
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      {/* Formula explainer */}
      <Card className="p-4 bg-slate-50/60 border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-800">How the score is calculated: </span>
            ratings (Poor 1 → Excellent 5) are converted to %, then averaged within each section.
            Composite = <span className="font-mono">Job Skills × 50% + Profile Skills × 20% + Soft Skills × 30%</span>
            (weights are redistributed proportionally if a section has no rated items),
            minus a red-flag penalty (5 pts each, capped at 25). Multi-round candidates use the average across rounds.
            Tiers: <span className="font-semibold text-green-700">≥80 Strong Hire</span> ·
            <span className="font-semibold text-emerald-700"> 65–79 Hire</span> ·
            <span className="font-semibold text-amber-700"> 50–64 Hold</span> ·
            <span className="font-semibold text-red-700"> &lt;50 Not Recommended</span>.
          </div>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-slate-700">
          <Filter className="w-4 h-4" /> Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Job</label>
            <Select value={filters.jobId} onValueChange={(v) => setFilters({ ...filters, jobId: v })}>
              <SelectTrigger data-testid="select-job"><SelectValue placeholder="All jobs" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All jobs</SelectItem>
                {jobs.map(j => (<SelectItem key={j.id} value={String(j.id)}>{j.title}{j.company ? ` — ${j.company}` : ""}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">From Date</label>
            <Input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">To Date</label>
            <Input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">Min Score</label>
            <Input type="number" min={0} max={100} value={filters.minScore} onChange={(e) => setFilters({ ...filters, minScore: e.target.value })} />
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={onApply} className="flex-1 bg-emerald-600 hover:bg-emerald-700" data-testid="button-apply">Apply</Button>
            <Button variant="outline" onClick={onReset}><RotateCcw className="w-4 h-4" /></Button>
          </div>
        </div>
      </Card>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Kpi icon={<Users className="w-5 h-5 text-slate-600" />} label="Candidates Evaluated" value={stats.total} />
        <Kpi icon={<Star className="w-5 h-5 text-yellow-500" />} label="Avg Composite" value={`${stats.avgScore}%`} />
        <Kpi icon={<Award className="w-5 h-5 text-green-700" />} label="Strong Hires" value={stats.strongHires} />
        <Kpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} label="Hires" value={stats.hires} />
        <Kpi icon={<AlertTriangle className="w-5 h-5 text-red-600" />} label="Not Recommended" value={stats.rejects} />
        <Kpi icon={<Target className="w-5 h-5 text-blue-600" />} label="Decision Alignment" value={`${stats.alignmentRate}%`} sub={`${stats.decisionsMade} decided`} />
      </div>

      {/* Top candidate spotlight */}
      {stats.topCandidate && (
        <Card className="p-5 bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center text-lg font-bold flex-shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="text-xs text-emerald-700 uppercase tracking-wide font-semibold">Top Recommendation</div>
              <Link href={`/candidates/${stats.topCandidate.candidateId}`}>
                <a className="text-lg font-bold text-slate-900 hover:text-emerald-700">{stats.topCandidate.candidateName}</a>
              </Link>
              <div className="text-sm text-slate-600">
                {stats.topCandidate.jobTitle} · Score{" "}
                <span className="font-bold text-emerald-700">{stats.topCandidate.composite}%</span> ·
                <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${TIER_BADGE[stats.topCandidate.tier]}`}>{stats.topCandidate.tierLabel}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">{stats.topCandidate.suggestion}</div>
            </div>
            <Link href={`/jobs/${stats.topCandidate.jobId}/evaluate/${stats.topCandidate.candidateId}/${stats.topCandidate.latestEvalId}`}>
              <Button size="sm" variant="outline">View Evaluation <ExternalLink className="w-3.5 h-3.5 ml-1" /></Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Tier Breakdown</h3>
          {tierChartData.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={tierChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e: any) => `${e.name}: ${e.value}`}>
                  {tierChartData.map((d, i) => <Cell key={i} fill={TIER_COLORS[d.key]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Score Distribution</h3>
          {!data?.scoreBuckets?.length ? <Empty /> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={data.scoreBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.scoreBuckets.map((b: any, i: number) => {
                    const c = b.min >= 80 ? TIER_COLORS.strong_hire : b.min >= 65 ? TIER_COLORS.hire : b.min >= 50 ? TIER_COLORS.hold : TIER_COLORS.reject;
                    return <Cell key={i} fill={c} />;
                  })}
                  <LabelList dataKey="count" position="top" style={{ fontSize: 11, fill: "#475569" }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Top 10 Candidates by Composite Score</h3>
          {top10.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={Math.max(240, top10.length * 32)}>
              <BarChart data={top10} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => `${v}%`} labelFormatter={(_, p: any) => p?.[0]?.payload?.fullName || ""} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {top10.map((d: any, i: number) => <Cell key={i} fill={TIER_COLORS[d.tier]} />)}
                  <LabelList dataKey="score" position="right" formatter={(v: any) => `${v}%`} style={{ fontSize: 11, fill: "#0f172a" }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Per-job table */}
      {data?.topJobs?.length > 0 && filters.jobId === "all" && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Hiring Quality by Job</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-3 py-2 text-left">Job</th>
                  <th className="px-3 py-2 text-right">Candidates</th>
                  <th className="px-3 py-2 text-right">Avg Score</th>
                  <th className="px-3 py-2 text-right">Hire-tier</th>
                </tr>
              </thead>
              <tbody>
                {data.topJobs.map((j: any) => (
                  <tr key={j.jobId} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2"><Link href={`/jobs/${j.jobId}`} className="font-medium text-slate-800 hover:underline">{j.jobTitle}</Link></td>
                    <td className="px-3 py-2 text-right">{j.total}</td>
                    <td className="px-3 py-2 text-right font-semibold">{j.avg}%</td>
                    <td className="px-3 py-2 text-right text-emerald-700">{j.strongHires}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Ranked candidate table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Ranked Candidates ({data?.candidates?.length || 0})</h3>
        </div>
        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">Loading…</div>
        ) : !data?.candidates?.length ? (
          <div className="p-10 text-center text-slate-500 text-sm">No evaluated candidates match the current filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[1100px]">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-3 py-2 text-left w-12">#</th>
                  <th className="px-3 py-2 text-left">Candidate</th>
                  <th className="px-3 py-2 text-left">Job</th>
                  <th className="px-3 py-2 text-center">Rounds</th>
                  <th className="px-3 py-2 text-right">Job Skills</th>
                  <th className="px-3 py-2 text-right">Profile</th>
                  <th className="px-3 py-2 text-right">Soft</th>
                  <th className="px-3 py-2 text-center">Flags</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-left">Tier &amp; Suggestion</th>
                  <th className="px-3 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.candidates.map((c: any, i: number) => (
                  <tr key={c.candidateId + "_" + c.jobId} className="border-t border-slate-100 hover:bg-slate-50 align-top" data-testid={`row-candidate-${c.candidateId}`}>
                    <td className="px-3 py-3 font-bold text-slate-500">{i + 1}</td>
                    <td className="px-3 py-3">
                      <Link href={`/candidates/${c.candidateId}`} className="font-medium text-emerald-700 hover:underline">{c.candidateName}</Link>
                      <div className="text-xs text-slate-500">{c.candidateEmail}</div>
                    </td>
                    <td className="px-3 py-3">
                      <Link href={`/jobs/${c.jobId}`} className="font-medium text-slate-800 hover:underline">{c.jobTitle}</Link>
                      <div className="text-xs text-slate-500">{c.jobCompany}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{c.roundCount}</td>
                    <td className="px-3 py-3 text-right"><ScoreCell value={c.jobSkillsScore} weight={0.5} /></td>
                    <td className="px-3 py-3 text-right"><ScoreCell value={c.profileSkillsScore} weight={0.2} /></td>
                    <td className="px-3 py-3 text-right"><ScoreCell value={c.softSkillsScore} weight={0.3} /></td>
                    <td className="px-3 py-3 text-center">
                      {c.redFlagCount > 0 ? (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">{c.redFlagCount}</Badge>
                      ) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.composite}%`, backgroundColor: c.tierColor }} />
                        </div>
                        <span className="font-bold text-slate-900 text-base w-10 text-right">{c.insufficientData ? "—" : c.composite}</span>
                      </div>
                      {!c.insufficientData && (
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono whitespace-nowrap">
                          {compositeFormula(c)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 max-w-[300px]">
                      <span className={`inline-block mb-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${TIER_BADGE[c.tier]}`}>{c.tierLabel}</span>
                      <div className="text-xs text-slate-600 leading-snug">{c.suggestion}</div>
                      {c.latestDecision && !c.decisionMatchesModel && (
                        <div className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Differs from interviewer's call ({c.latestDecision.replace("_", " ")})
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Link href={`/jobs/${c.jobId}/evaluate/${c.candidateId}/${c.latestEvalId}`}>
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

function Kpi({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: any; sub?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">{icon}<span>{label}</span></div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
    </Card>
  );
}

function ScoreCell({ value, weight }: { value: number | null | undefined; weight?: number }) {
  if (value == null) {
    return (
      <div>
        <span className="text-slate-300">—</span>
        {weight != null && <div className="text-[10px] text-slate-300 mt-0.5 font-mono">not rated</div>}
      </div>
    );
  }
  const color = value >= 80 ? "text-green-700" : value >= 65 ? "text-emerald-600" : value >= 50 ? "text-amber-600" : value === 0 ? "text-slate-300" : "text-red-600";
  const avg = (value / 20).toFixed(2);
  return (
    <div>
      <span className={`font-semibold ${color}`}>{value > 0 ? `${value}%` : "—"}</span>
      {weight != null && (
        <div className="text-[10px] text-slate-400 mt-0.5 font-mono whitespace-nowrap">
          {avg} × 20 = {value}
        </div>
      )}
    </div>
  );
}

// Renders the composite formula: e.g. "65×0.5 + 58×0.2 + 68×0.3 = 64"
function compositeFormula(c: any): string {
  const parts: string[] = [];
  if (c.jobSkillsScore != null) parts.push(`${c.jobSkillsScore}×0.5`);
  if (c.profileSkillsScore != null) parts.push(`${c.profileSkillsScore}×0.2`);
  if (c.softSkillsScore != null) parts.push(`${c.softSkillsScore}×0.3`);
  let formula = parts.join(" + ");
  if (c.redFlagCount > 0) {
    const penalty = Math.min(c.redFlagCount * 5, 25);
    formula += ` − ${penalty}`;
  }
  return `${formula} = ${c.composite}`;
}

function Empty() {
  return <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">No data</div>;
}
