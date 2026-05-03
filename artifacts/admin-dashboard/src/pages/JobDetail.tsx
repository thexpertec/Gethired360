import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useRoute } from "wouter";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, MapPin, Clock, Users, Briefcase, Calendar, DollarSign,
  GraduationCap, Star, MoreVertical, Copy, Trash2, UserCheck, FileText,
  TrendingUp, Activity, ClipboardList, User as UserIcon, Eye,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const PIPELINE_STAGES = ["applied", "screening", "shortlisted", "interview", "offered", "hired", "rejected"];

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const jobId = parseInt(params?.id || "0");
  const [activeTab, setActiveTab] = useState("overview");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.getJob(jobId),
  });

  const { data: applicantsData } = useQuery({
    queryKey: ["job-applicants", jobId],
    queryFn: () => api.getJobApplicants(jobId),
    enabled: !!jobId,
  });

  const { data: activityData } = useQuery({
    queryKey: ["job-activity", jobId],
    queryFn: () => api.getJobActivity(jobId),
    enabled: activeTab === "activity",
  });

  const { data: evalData } = useQuery({
    queryKey: ["job-evaluations", jobId],
    queryFn: () => api.getJobEvaluations(jobId),
    enabled: !!jobId,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => api.updateJobStatus(jobId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      toast({ title: "Status updated" });
    },
  });

  const appStatusMutation = useMutation({
    mutationFn: ({ appId, status }: { appId: number; status: string }) => api.updateApplicationStatus(appId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-applicants", jobId] });
      toast({ title: "Applicant status updated" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: () => api.duplicateJob(jobId),
    onSuccess: (newJob) => {
      toast({ title: "Job duplicated" });
      navigate(`/jobs/${newJob.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteJob(jobId),
    onSuccess: () => {
      toast({ title: "Job deleted" });
      navigate("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="h-40 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  if (!job) {
    return <div className="p-6 text-center text-muted-foreground">Job not found</div>;
  }

  const applicants = applicantsData?.applicants || [];
  const activity = activityData || [];
  const evalSummary = evalData?.summary || {};

  const RATING_LABELS: Record<string, string> = { poor: "Poor", average: "Average", good: "Good", strong: "Strong", excellent: "Excellent" };
  const RATING_COLORS: Record<string, string> = { poor: "bg-red-100 text-red-700", average: "bg-orange-100 text-orange-700", good: "bg-blue-100 text-blue-700", strong: "bg-emerald-100 text-emerald-700", excellent: "bg-green-100 text-green-800" };
  const DECISION_LABELS: Record<string, string> = { reject: "Reject", hold: "Hold", next_interview: "Next Interview", recommended: "Recommended", hire: "Hire" };
  const DECISION_COLORS: Record<string, string> = { reject: "bg-red-100 text-red-700", hold: "bg-amber-100 text-amber-700", next_interview: "bg-blue-100 text-blue-700", recommended: "bg-emerald-100 text-emerald-700", hire: "bg-green-100 text-green-800" };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "applicants", label: `Applicants (${applicants.length})` },
    { id: "pipeline", label: "Pipeline" },
    { id: "activity", label: "Activity" },
  ];

  const pipelineCounts = PIPELINE_STAGES.reduce((acc, stage) => {
    acc[stage] = applicants.filter((a: any) => a.status === stage).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 space-y-5 max-w-[1400px]">
      <div className="flex items-center gap-3">
        <Link href="/jobs"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold truncate">{job.title}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{job.company} &middot; {job.location}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <a href={`/job/${job.slug || jobId}`} target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="outline" className="gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Public View
            </Button>
          </a>
          <Link href={`/jobs/${jobId}/interview-scheduler`}>
            <Button size="sm" variant="outline" className="gap-1.5" data-testid="button-interview-scheduler">
              <Calendar className="w-3.5 h-3.5" /> Interview Scheduler
            </Button>
          </Link>
          {job.status === "draft" && <Button size="sm" onClick={() => statusMutation.mutate("open")}>Publish</Button>}
          {job.status === "open" && <Button size="sm" variant="outline" onClick={() => statusMutation.mutate("closed")}>Close</Button>}
          {job.status === "closed" && <Button size="sm" variant="outline" onClick={() => statusMutation.mutate("open")}>Reopen</Button>}
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate(`/jobs/${jobId}/edit`)}>Edit Job</DropdownMenuItem>
              <DropdownMenuItem onClick={() => duplicateMutation.mutate()}><Copy className="w-3.5 h-3.5 mr-2" /> Duplicate</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate()}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex gap-1 border-b">
        {tabs.map(tab => (
          <button key={tab.id} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {job.jobOverview && (
              <Card><CardContent className="p-5"><h3 className="text-sm font-semibold mb-2">Overview</h3><div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: job.jobOverview }} /></CardContent></Card>
            )}
            {job.description && (
              <Card><CardContent className="p-5"><h3 className="text-sm font-semibold mb-2">Description</h3><div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: job.description }} /></CardContent></Card>
            )}
            {job.responsibilities && (
              <Card><CardContent className="p-5"><h3 className="text-sm font-semibold mb-2">Responsibilities</h3><div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: job.responsibilities }} /></CardContent></Card>
            )}
            {job.requirements && (
              <Card><CardContent className="p-5"><h3 className="text-sm font-semibold mb-2">Requirements</h3><div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: job.requirements }} /></CardContent></Card>
            )}
            {job.benefits && (
              <Card><CardContent className="p-5"><h3 className="text-sm font-semibold mb-2">Benefits</h3><div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: job.benefits }} /></CardContent></Card>
            )}
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <Card><CardContent className="p-5">
                <h3 className="text-sm font-semibold mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">{job.requiredSkills.map((s: string, i: number) => <Badge key={i} variant="secondary">{s}</Badge>)}</div>
              </CardContent></Card>
            )}
          </div>
          <div className="space-y-5">
            <Card><CardContent className="p-5 space-y-3">
              <h3 className="text-sm font-semibold">Job Details</h3>
              <InfoRow icon={Briefcase} label="Type" value={job.jobType} />
              <InfoRow icon={MapPin} label="Work Mode" value={job.workMode} />
              <InfoRow icon={Users} label="Positions" value={job.numberOfPositions || "1"} />
              {job.jobCategory && <InfoRow icon={FileText} label="Category" value={job.jobCategory} />}
              {job.experienceLevel && <InfoRow icon={TrendingUp} label="Level" value={job.experienceLevel} />}
              {(job.experienceMin || job.experienceMax) && <InfoRow icon={Clock} label="Experience" value={`${job.experienceMin || 0}-${job.experienceMax || "?"} years`} />}
              {job.requiredEducation && <InfoRow icon={GraduationCap} label="Education" value={job.requiredEducation} />}
              {(job.salaryMin || job.salaryMax) && (
                <InfoRow icon={DollarSign} label="Salary" value={`PKR ${(job.salaryMin || 0).toLocaleString()} - ${(job.salaryMax || 0).toLocaleString()}`} />
              )}
              {job.applicationDeadline && <InfoRow icon={Calendar} label="Deadline" value={new Date(job.applicationDeadline).toLocaleDateString()} />}
              {job.assignedRecruiterName && <InfoRow icon={UserCheck} label="Recruiter" value={job.assignedRecruiterName} />}
            </CardContent></Card>
            <Card><CardContent className="p-5">
              <h3 className="text-sm font-semibold mb-3">Applicant Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total</span><span className="font-medium">{applicants.length}</span></div>
                {PIPELINE_STAGES.map(s => pipelineCounts[s] > 0 && (
                  <div key={s} className="flex justify-between text-sm"><span className="text-muted-foreground capitalize">{s}</span><span className="font-medium">{pipelineCounts[s]}</span></div>
                ))}
              </div>
            </CardContent></Card>
          </div>
        </div>
      )}

      {activeTab === "applicants" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase">Candidate</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Match</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Experience</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Education</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Stage</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Applied</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Round</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Rating</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Decision</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Interviewer</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Evaluated</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {applicants.length === 0 ? (
                  <tr><td colSpan={12} className="p-12 text-center text-muted-foreground text-sm">No applicants yet</td></tr>
                ) : applicants.map((a: any) => {
                  const ev = evalSummary[a.candidateId];
                  return (
                  <tr key={a.applicationId} className="border-b hover:bg-muted/20 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs bg-primary/10 text-primary">{a.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <Link href={`/candidates/${a.candidateId}`}><span className="text-sm font-medium hover:text-primary hover:underline cursor-pointer">{a.fullName}</span></Link>
                          <p className="text-xs text-muted-foreground">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center hidden md:table-cell">
                      <span className={`text-sm font-semibold ${a.matchScore >= 70 ? "text-emerald-600" : a.matchScore >= 40 ? "text-amber-600" : "text-red-500"}`}>{a.matchScore}%</span>
                    </td>
                    <td className="p-3 text-center hidden lg:table-cell"><span className="text-sm text-muted-foreground">{a.experienceYears}y</span></td>
                    <td className="p-3 text-center hidden lg:table-cell"><span className="text-xs text-muted-foreground">{a.highestDegree || "—"}</span></td>
                    <td className="p-3 text-center">
                      <Select value={a.status} onValueChange={(v) => appStatusMutation.mutate({ appId: a.applicationId, status: v })}>
                        <SelectTrigger className="w-[120px] h-7 text-xs mx-auto"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {PIPELINE_STAGES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3 text-center hidden md:table-cell"><span className="text-xs text-muted-foreground">{a.applicationDate ? new Date(a.applicationDate).toLocaleDateString() : "—"}</span></td>
                    <td className="p-3 text-center">
                      <span className="text-xs font-medium">{ev ? `R${ev.latestRound}` : "—"}</span>
                    </td>
                    <td className="p-3 text-center">
                      {ev?.overallRating ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${RATING_COLORS[ev.overallRating] || "bg-slate-100 text-slate-600"}`}>
                          {RATING_LABELS[ev.overallRating] || ev.overallRating}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3 text-center">
                      {ev?.finalDecision ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${DECISION_COLORS[ev.finalDecision] || "bg-slate-100 text-slate-600"}`}>
                          {DECISION_LABELS[ev.finalDecision] || ev.finalDecision}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3 text-center hidden lg:table-cell">
                      <span className="text-xs text-muted-foreground">{ev?.interviewerName || "—"}</span>
                    </td>
                    <td className="p-3 text-center hidden lg:table-cell">
                      <span className="text-xs text-muted-foreground">{ev?.lastEvaluatedDate ? new Date(ev.lastEvaluatedDate).toLocaleDateString() : "—"}</span>
                    </td>
                    <td className="p-3 text-center">
                      <div className="grid grid-cols-3 gap-1.5 min-w-[300px]">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1 px-2"
                          onClick={() => {
                            const stored = localStorage.getItem("adminUser");
                            if (!stored) return;
                            try {
                              const token = JSON.parse(stored).token;
                              window.open(`/candidate/${a.candidateId}?adminToken=${encodeURIComponent(token)}`, "_blank", "noopener");
                            } catch {}
                          }}
                          title="Open candidate profile in new tab"
                        >
                          <UserIcon className="w-3 h-3" />
                          Profile
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1 px-2"
                          onClick={() => window.open(`/candidate/${a.candidateId}/cv`, "_blank", "noopener")}
                          title="Preview candidate CV"
                        >
                          <Eye className="w-3 h-3" />
                          CV
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1 px-2"
                          onClick={() => navigate(`/jobs/${jobId}/evaluate/${a.candidateId}`)}
                        >
                          <ClipboardList className="w-3 h-3" />
                          {ev ? "Re-eval" : "Evaluate"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "pipeline" && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {PIPELINE_STAGES.map(stage => {
            const stageApps = applicants.filter((a: any) => a.status === stage);
            const stageColors: Record<string, string> = {
              applied: "border-t-blue-400", screening: "border-t-amber-400", shortlisted: "border-t-emerald-400",
              interview: "border-t-violet-400", offered: "border-t-cyan-400", hired: "border-t-emerald-600", rejected: "border-t-red-400"
            };
            return (
              <Card key={stage} className={`border-t-2 ${stageColors[stage]}`}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider capitalize">{stage}</span>
                    <span className="text-xs bg-muted px-1.5 py-0.5 rounded-full font-medium">{stageApps.length}</span>
                  </div>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {stageApps.map((a: any) => (
                      <div key={a.applicationId} className="p-2.5 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
                        <Link href={`/candidates/${a.candidateId}`}><span className="text-xs font-medium truncate hover:text-primary hover:underline cursor-pointer block">{a.fullName}</span></Link>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[10px] text-muted-foreground">{a.experienceYears}y exp</span>
                          <span className={`text-[10px] font-semibold ${a.matchScore >= 70 ? "text-emerald-600" : a.matchScore >= 40 ? "text-amber-600" : "text-red-500"}`}>{a.matchScore}%</span>
                        </div>
                      </div>
                    ))}
                    {stageApps.length === 0 && <p className="text-[10px] text-muted-foreground text-center py-4">Empty</p>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === "activity" && (
        <Card>
          <CardContent className="p-5">
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No activity recorded yet</p>
            ) : (
              <div className="space-y-4">
                {activity.map((log: any, i: number) => (
                  <div key={log.id || i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <Activity className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{log.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <span className="text-xs text-muted-foreground min-w-[70px]">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    draft: "bg-amber-50 text-amber-700 border-amber-200",
    closed: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
}
