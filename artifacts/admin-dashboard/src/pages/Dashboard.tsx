import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase, Users, FileText, CheckCircle, TrendingUp, AlertTriangle,
  Target, Activity, UserPlus, Building2, ArrowRight, BarChart3,
  ClipboardList, Award, Clock,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend, ComposedChart, Area,
} from "recharts";

/* ── Colour palette ─────────────────────────────────────────────────── */
const LEAD_STATUS_COLORS: Record<string, string> = {
  New: "#3b82f6", Contacted: "#f59e0b", Qualified: "#8b5cf6",
  Proposal: "#6366f1", Negotiation: "#f97316", Won: "#16a34a", Lost: "#ef4444",
};
const PKG_COLORS = ["#64748b", "#16a34a", "#f59e0b"];
const ENTITY_ICONS: Record<string, { icon: any; color: string }> = {
  job: { icon: Briefcase, color: "text-blue-500 bg-blue-50" },
  candidate: { icon: Users, color: "text-green-500 bg-green-50" },
  application: { icon: FileText, color: "text-violet-500 bg-violet-50" },
  employer: { icon: Building2, color: "text-amber-500 bg-amber-50" },
  lead: { icon: Target, color: "text-rose-500 bg-rose-50" },
};

/* ── KPI stat card ──────────────────────────────────────────────────── */
function KpiCard({
  title, value, sub, icon: Icon, accent, href,
}: { title: string; value: string | number; sub?: string; icon: any; accent: string; href?: string }) {
  const accentMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
    slate: "bg-slate-100 text-slate-500",
    cyan: "bg-cyan-50 text-cyan-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };
  const inner = (
    <Card className="hover:shadow-md transition-shadow cursor-default">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ml-3 ${accentMap[accent] || accentMap.slate}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

/* ── Section header ─────────────────────────────────────────────────── */
function SectionTitle({ icon: Icon, title, action }: { icon: any; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/* ── Custom tooltip ─────────────────────────────────────────────────── */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          <span className="text-slate-600">{p.name}:</span>
          <span className="font-bold text-slate-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Skeleton loader ────────────────────────────────────────────────── */
const LG_COLS: Record<number, string> = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6", 7: "lg:grid-cols-7", 8: "lg:grid-cols-8" };

function SkeletonGrid({ n }: { n: number }) {
  return (
    <div className={`grid grid-cols-2 ${LG_COLS[n] ?? "lg:grid-cols-4"} gap-4`}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
══════════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: api.getDashboardSummary,
    refetchInterval: 60_000,
  });

  const { data: recentJobsData } = useQuery({
    queryKey: ["recent-jobs"],
    queryFn: () => api.getJobs({ limit: "5", sortBy: "createdAt", sortOrder: "desc" }),
  });

  const s = summary || {} as any;
  const topJobs: any[] = s.topJobs || [];
  const leadPipeline: any[] = s.leadPipelineChart || [];
  const packageChart: any[] = (s.packageChart || []).filter((p: any) => p.value > 0);
  const monthlyApps: any[] = s.monthlyAppsTrend || [];
  const monthlyCands: any[] = s.monthlyCandidatesTrend || [];
  const leadSources: any[] = s.leadsBySource || [];
  const recentActivity: any[] = s.recentActivity || [];
  const recentJobs = recentJobsData?.jobs || [];

  /* merge monthly trends into one dataset */
  const trendData = monthlyApps.map((m, i) => ({
    month: m.month,
    Applications: m.applications,
    Hired: m.hired,
    Candidates: monthlyCands[i]?.candidates ?? 0,
  }));

  const recruitmentFunnel = [
    { stage: "Applications", value: s.totalApplications ?? 0, fill: "#3b82f6" },
    { stage: "Shortlisted", value: s.totalShortlisted ?? 0, fill: "#8b5cf6" },
    { stage: "Hired", value: s.totalHired ?? 0, fill: "#16a34a" },
  ];

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="p-5 space-y-6 max-w-[1440px]">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/reports/interviews">
            <Button variant="outline" size="sm" className="gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> Reports
            </Button>
          </Link>
          <Link href="/jobs/new">
            <Button size="sm" className="gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Post Job
            </Button>
          </Link>
        </div>
      </div>

      {/* ── KPI Row 1 ───────────────────────────────────────────────── */}
      {isLoading ? <SkeletonGrid n={4} /> : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard href="/candidates" title="Total Candidates" value={(s.totalCandidates ?? 0).toLocaleString()} sub={`+${s.candidatesThisMonth ?? 0} this month · +${s.candidatesThisWeek ?? 0} this week`} icon={Users} accent="blue" />
          <KpiCard href="/leads" title="Total Leads" value={(s.totalLeads ?? 0).toLocaleString()} sub={`${s.leadsWon ?? 0} won · ${s.leadsThisMonth ?? 0} new this month`} icon={Target} accent="green" />
          <KpiCard title="Applications" value={(s.totalApplications ?? 0).toLocaleString()} sub={`${s.totalShortlisted ?? 0} shortlisted · ${s.totalHired ?? 0} hired`} icon={FileText} accent="violet" />
          <KpiCard title="Hire Rate" value={`${s.hireRate ?? 0}%`} sub={`${s.totalHired ?? 0} of ${s.totalApplications ?? 0} applicants hired`} icon={Award} accent="amber" />
        </div>
      )}

      {/* ── KPI Row 2 ───────────────────────────────────────────────── */}
      {isLoading ? <SkeletonGrid n={4} /> : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard href="/jobs" title="Open Jobs" value={s.openJobs ?? 0} sub={`${s.closingSoon ?? 0} closing soon · ${s.draftJobs ?? 0} draft`} icon={Briefcase} accent="cyan" />
          <KpiCard title="Shortlisted" value={s.totalShortlisted ?? 0} sub="In interview pipeline" icon={UserPlus} accent="indigo" />
          <KpiCard title="Lead Conversion" value={`${s.leadConversionRate ?? 0}%`} sub={`${s.leadsWon ?? 0} won of ${s.totalLeads ?? 0} leads`} icon={TrendingUp} accent="green" />
          <KpiCard href="/requirements" title="Proposals" value={s.totalRequirements ?? 0} sub={`${s.requirementsConverted ?? 0} converted`} icon={ClipboardList} accent="amber" />
        </div>
      )}

      {/* ── Charts Row 1: Trend + Funnel ────────────────────────────── */}
      <div className="grid lg:grid-cols-5 gap-5">

        {/* Monthly Trend (3/5) */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2 pt-4 px-5">
            <SectionTitle icon={TrendingUp} title="6-Month Activity Trend"
              action={<span className="text-xs text-muted-foreground">Applications · Hired · New Candidates</span>}
            />
          </CardHeader>
          <CardContent className="px-3 pb-4">
            {isLoading ? (
              <div className="h-52 bg-muted animate-pulse rounded-lg" />
            ) : trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <ComposedChart data={trendData} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                  <Bar dataKey="Applications" fill="#3b82f6" radius={[3, 3, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="Hired" fill="#16a34a" radius={[3, 3, 0, 0]} maxBarSize={28} />
                  <Line type="monotone" dataKey="Candidates" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
            )}
          </CardContent>
        </Card>

        {/* Recruitment Funnel (2/5) */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-5">
            <SectionTitle icon={Activity} title="Recruitment Funnel" />
          </CardHeader>
          <CardContent className="px-3 pb-4">
            {isLoading ? (
              <div className="h-52 bg-muted animate-pulse rounded-lg" />
            ) : (
              <div className="space-y-3 pt-2">
                {recruitmentFunnel.map((f, i) => {
                  const pct = recruitmentFunnel[0].value > 0 ? Math.round((f.value / recruitmentFunnel[0].value) * 100) : 0;
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{f.stage}</span>
                        <span className="font-bold text-slate-900">{f.value.toLocaleString()}</span>
                      </div>
                      <div className="h-7 rounded-lg bg-slate-100 overflow-hidden relative">
                        <div
                          className="h-full rounded-lg transition-all duration-500 flex items-center pl-3"
                          style={{ width: `${Math.max(pct, 4)}%`, background: f.fill }}
                        >
                          {pct > 15 && <span className="text-white text-xs font-bold">{pct}%</span>}
                        </div>
                        {pct <= 15 && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">{pct}%</span>}
                      </div>
                    </div>
                  );
                })}
                <div className="pt-3 border-t mt-4 grid grid-cols-3 gap-2 text-center">
                  {recruitmentFunnel.map(f => (
                    <div key={f.stage} className="space-y-0.5">
                      <p className="text-lg font-bold" style={{ color: f.fill }}>{f.value}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{f.stage}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Charts Row 2: Lead Pipeline + Package Prefs ──────────────── */}
      <div className="grid lg:grid-cols-5 gap-5">

        {/* Lead Pipeline (3/5) */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2 pt-4 px-5">
            <SectionTitle icon={Target} title="Lead Pipeline"
              action={<Link href="/leads"><span className="text-xs text-primary hover:underline cursor-pointer flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></span></Link>}
            />
          </CardHeader>
          <CardContent className="px-3 pb-4">
            {isLoading ? (
              <div className="h-48 bg-muted animate-pulse rounded-lg" />
            ) : leadPipeline.some(l => l.count > 0) ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={leadPipeline} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="status" type="category" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Leads" radius={[0, 4, 4, 0]} maxBarSize={20}>
                    {leadPipeline.map((entry, i) => (
                      <Cell key={i} fill={LEAD_STATUS_COLORS[entry.status] || "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">No lead data yet</div>
            )}
          </CardContent>
        </Card>

        {/* Package Preferences + Lead Sources (2/5) */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <Card className="flex-1">
            <CardHeader className="pb-2 pt-4 px-5">
              <SectionTitle icon={Award} title="Package Preferences" />
            </CardHeader>
            <CardContent className="px-3 pb-4">
              {isLoading ? (
                <div className="h-36 bg-muted animate-pulse rounded-lg" />
              ) : packageChart.length > 0 ? (
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={packageChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={55} innerRadius={28} paddingAngle={3}>
                      {packageChart.map((entry, i) => (
                        <Cell key={i} fill={PKG_COLORS[i % PKG_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any, n: any) => [v, n]} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-36 flex flex-col items-center justify-center gap-1">
                  <Award className="w-8 h-8 text-muted-foreground/30" />
                  <p className="text-xs text-muted-foreground">No package selected yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {leadSources.length > 0 && (
            <Card className="flex-1">
              <CardHeader className="pb-2 pt-4 px-5">
                <SectionTitle icon={BarChart3} title="Lead Sources" />
              </CardHeader>
              <CardContent className="px-3 pb-4 space-y-2">
                {leadSources.slice(0, 4).map((src, i) => {
                  const pct = leadSources[0]?.count > 0 ? Math.round((src.count / leadSources[0].count) * 100) : 0;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 w-20 truncate shrink-0">{src.source}</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-primary/70 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-bold text-slate-700 w-5 text-right">{src.count}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* ── Bottom Row: Top Jobs + Recent Activity ───────────────────── */}
      <div className="grid lg:grid-cols-5 gap-5">

        {/* Top Jobs by Applications (3/5) */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2 pt-4 px-5">
            <SectionTitle icon={Briefcase} title="Top Jobs by Applications"
              action={<Link href="/jobs"><span className="text-xs text-primary hover:underline cursor-pointer flex items-center gap-1">All jobs <ArrowRight className="w-3 h-3" /></span></Link>}
            />
          </CardHeader>
          <CardContent className="px-5 pb-4">
            {isLoading ? (
              <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-muted animate-pulse rounded" />)}</div>
            ) : topJobs.length > 0 ? (
              <div className="space-y-1">
                {topJobs.map((job: any, i: number) => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors group">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold flex items-center justify-center shrink-0">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate group-hover:text-primary transition-colors">{job.title}</p>
                        <p className="text-xs text-muted-foreground">{job.company}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold text-slate-700">{job.applications} apps</span>
                        <JobStatusBadge status={job.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Briefcase className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No job applications yet</p>
                <Link href="/jobs/new">
                  <Button variant="outline" size="sm" className="mt-3">Post your first job</Button>
                </Link>
              </div>
            )}

            {/* Recent jobs (if no top jobs from applications) */}
            {topJobs.length === 0 && recentJobs.length > 0 && (
              <div className="space-y-1 mt-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent Jobs</p>
                {recentJobs.map((job: any) => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <div className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{job.title}</p>
                        <p className="text-xs text-muted-foreground">{job.company} · {job.location}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground">{job.applicantsCount} apps</span>
                        <JobStatusBadge status={job.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity (2/5) */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-5">
            <SectionTitle icon={Activity} title="Recent Activity" />
          </CardHeader>
          <CardContent className="px-5 pb-4">
            {isLoading ? (
              <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-0 divide-y divide-slate-100">
                {recentActivity.map((a: any) => {
                  const ent = ENTITY_ICONS[a.entityType] || ENTITY_ICONS.application;
                  const EntIcon = ent.icon;
                  return (
                    <div key={a.id} className="flex items-start gap-3 py-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${ent.color}`}>
                        <EntIcon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 leading-snug line-clamp-2">{a.description}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {a.performedByName && (
                            <span className="text-[10px] font-medium text-primary">{a.performedByName}</span>
                          )}
                          {a.performedByName && <span className="text-[10px] text-muted-foreground">·</span>}
                          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" /> {timeAgo(a.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Activity className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}

function JobStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    draft: "bg-amber-50 text-amber-700 border-amber-200",
    closed: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
}
