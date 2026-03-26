import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation, Link } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Save, Calendar, User, Briefcase, Star,
  AlertTriangle, CheckCircle, ClipboardList, ChevronDown, ChevronUp,
  Plus, Trash2, FileText,
} from "lucide-react";

const RATINGS = ["poor", "average", "good", "strong", "excellent"];
const RATING_LABELS: Record<string, string> = { poor: "Poor", average: "Average", good: "Good", strong: "Strong", excellent: "Excellent" };
const RATING_COLORS: Record<string, string> = {
  poor: "bg-red-100 text-red-700", average: "bg-orange-100 text-orange-700",
  good: "bg-blue-100 text-blue-700", strong: "bg-emerald-100 text-emerald-700",
  excellent: "bg-green-100 text-green-800",
};
const DECISIONS = ["reject", "hold", "next_interview", "recommended", "hire"];
const DECISION_LABELS: Record<string, string> = { reject: "Reject", hold: "Hold", next_interview: "Next Interview", recommended: "Recommended", hire: "Hire" };
const DECISION_COLORS: Record<string, string> = {
  reject: "bg-red-100 text-red-700 border-red-200", hold: "bg-amber-100 text-amber-700 border-amber-200",
  next_interview: "bg-blue-100 text-blue-700 border-blue-200", recommended: "bg-emerald-100 text-emerald-700 border-emerald-200",
  hire: "bg-green-100 text-green-800 border-green-200",
};
const INTERVIEW_TYPES = ["physical", "online", "phone", "panel", "technical", "hr"];
const RED_FLAG_OPTIONS = [
  "Inconsistent career history",
  "Poor communication skills",
  "Negative attitude toward previous employers",
  "Unrealistic salary expectations",
  "Lack of motivation or enthusiasm",
  "Unable to explain gaps in employment",
  "Dishonesty or exaggeration detected",
  "Poor cultural fit",
  "Overqualified and likely to leave",
  "Unprofessional behavior during interview",
];
const OTHER_EVAL_AREAS = ["Communication Skills", "Problem Solving", "Cultural Fit", "Leadership Potential", "Team Collaboration"];

export default function InterviewEvaluation() {
  const [, params] = useRoute("/jobs/:jobId/evaluate/:candidateId");
  const [, editParams] = useRoute("/jobs/:jobId/evaluate/:candidateId/:evalId");
  const jobId = parseInt(params?.jobId || editParams?.jobId || "0");
  const candidateId = parseInt(params?.candidateId || editParams?.candidateId || "0");
  const evalId = editParams?.evalId ? parseInt(editParams.evalId) : null;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const [interviewDate, setInterviewDate] = useState(new Date().toISOString().split("T")[0]);
  const [interviewRound, setInterviewRound] = useState(1);
  const [interviewType, setInterviewType] = useState("physical");
  const [interviewerName, setInterviewerName] = useState("");
  const [generalNotes, setGeneralNotes] = useState("");

  const [insights, setInsights] = useState({
    currentJobStatus: "", lastDrawnSalary: "", salaryExpectation: "",
    whenCanJoin: "", areasOfStrength: "", areasOfImprovement: "",
  });

  const [skillsEval, setSkillsEval] = useState<{ skill: string; rating: string; remarks: string }[]>([]);
  const [candidateSkillsEval, setCandidateSkillsEval] = useState<{ skill: string; category: string; proficiency: string; yearsExp: string; rating: string; remarks: string }[]>([]);
  const [otherEval, setOtherEval] = useState<{ area: string; rating: string; remarks: string }[]>(
    OTHER_EVAL_AREAS.map(a => ({ area: a, rating: "", remarks: "" }))
  );
  const [redFlags, setRedFlags] = useState<string[]>([]);
  const [redFlagOther, setRedFlagOther] = useState("");
  const [overallRating, setOverallRating] = useState("");
  const [finalDecision, setFinalDecision] = useState("");

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    details: true, insights: true, skills: true, candidateSkills: true, other: true, flags: true, final: true,
  });
  const toggleSection = (key: string) => setExpandedSections(p => ({ ...p, [key]: !p[key] }));

  const adminUser = (() => {
    try { return JSON.parse(localStorage.getItem("adminUser") || "{}"); } catch { return {}; }
  })();

  const { data: job } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.getJob(jobId),
    enabled: !!jobId,
  });

  const { data: candidate } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: () => api.getCandidate(candidateId),
    enabled: !!candidateId,
  });

  const { data: prefill } = useQuery({
    queryKey: ["eval-prefill", candidateId],
    queryFn: () => api.getCandidateEvalPrefill(candidateId),
    enabled: !!candidateId && !evalId,
  });

  const { data: existingEval } = useQuery({
    queryKey: ["evaluation", evalId],
    queryFn: () => api.getEvaluation(evalId!),
    enabled: !!evalId,
  });

  const { data: prevEvals } = useQuery({
    queryKey: ["candidate-job-evals", candidateId, jobId],
    queryFn: () => api.getCandidateJobEvaluations(candidateId, jobId),
    enabled: !!candidateId && !!jobId,
  });

  useEffect(() => {
    if (prefill && !evalId) {
      setInsights({
        currentJobStatus: prefill.currentJobStatus || "",
        lastDrawnSalary: prefill.lastDrawnSalary || "",
        salaryExpectation: prefill.salaryExpectation || "",
        whenCanJoin: prefill.whenCanJoin || "",
        areasOfStrength: prefill.areasOfStrength || "",
        areasOfImprovement: prefill.areasOfImprovement || "",
      });
      if (!interviewerName && adminUser?.fullName) {
        setInterviewerName(adminUser.fullName);
      }
    }
  }, [prefill, evalId]);

  useEffect(() => {
    if (job && !evalId) {
      const reqSkills = (job.requiredSkills as string[]) || [];
      if (reqSkills.length > 0) {
        setSkillsEval(reqSkills.map((s: string) => ({ skill: s, rating: "", remarks: "" })));
      } else {
        const candidateSkills = candidate?.skills || [];
        if (candidateSkills.length > 0) {
          setSkillsEval(candidateSkills.map((s: any) => ({ skill: s.skillName, rating: "", remarks: "" })));
        }
      }
    }
  }, [job, candidate, evalId]);

  useEffect(() => {
    if (candidate && !evalId) {
      const skills = candidate?.skills || [];
      if (skills.length > 0) {
        setCandidateSkillsEval(skills.map((s: any) => ({
          skill: s.skillName || "",
          category: s.skillCategory || "",
          proficiency: s.proficiencyLevel || "",
          yearsExp: s.yearsOfExperience || "",
          rating: "",
          remarks: "",
        })));
      }
    }
  }, [candidate, evalId]);

  useEffect(() => {
    if (!evalId && prevEvals?.evaluations?.length) {
      setInterviewRound(prevEvals.evaluations.length + 1);
    }
  }, [prevEvals, evalId]);

  useEffect(() => {
    if (existingEval && evalId) {
      setInterviewDate(existingEval.interviewDate || "");
      setInterviewRound(existingEval.interviewRound || 1);
      setInterviewType(existingEval.interviewType || "physical");
      setInterviewerName(existingEval.interviewerName || "");
      setGeneralNotes(existingEval.generalNotes || "");
      setInsights(existingEval.profileInsights as any || {});
      setSkillsEval(existingEval.skillsEvaluation as any || []);
      setCandidateSkillsEval(existingEval.candidateSkillsEvaluation as any || []);
      setOtherEval(existingEval.otherEvaluation as any || OTHER_EVAL_AREAS.map(a => ({ area: a, rating: "", remarks: "" })));
      setRedFlags(existingEval.redFlags as any || []);
      setRedFlagOther(existingEval.redFlagOther || "");
      setOverallRating(existingEval.overallRating || "");
      setFinalDecision(existingEval.finalDecision || "");
    }
  }, [existingEval, evalId]);

  const handleSave = async () => {
    if (!interviewerName.trim()) {
      toast({ title: "Interviewer name is required", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const data = {
        candidateId, jobId, interviewDate, interviewRound, interviewType,
        interviewerName, generalNotes, profileInsights: insights,
        skillsEvaluation: skillsEval, candidateSkillsEvaluation: candidateSkillsEval,
        otherEvaluation: otherEval,
        redFlags, redFlagOther: redFlagOther || null,
        overallRating: overallRating || null, finalDecision: finalDecision || null,
      };

      if (evalId) {
        await api.updateEvaluation(evalId, data);
        toast({ title: "Evaluation updated successfully" });
      } else {
        await api.createEvaluation(data);
        toast({ title: "Evaluation saved successfully" });
      }
      queryClient.invalidateQueries({ queryKey: ["job-applicants", jobId] });
      queryClient.invalidateQueries({ queryKey: ["job-evaluations", jobId] });
      navigate(`/jobs/${jobId}`);
    } catch (err) {
      toast({ title: "Failed to save evaluation", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateSkillRating = (idx: number, field: string, value: string) => {
    setSkillsEval(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };
  const addSkillRow = () => setSkillsEval(prev => [...prev, { skill: "", rating: "", remarks: "" }]);
  const removeSkillRow = (idx: number) => setSkillsEval(prev => prev.filter((_, i) => i !== idx));

  const updateCandidateSkillRating = (idx: number, field: string, value: string) => {
    setCandidateSkillsEval(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };

  const updateOtherRating = (idx: number, field: string, value: string) => {
    setOtherEval(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };
  const addOtherRow = () => setOtherEval(prev => [...prev, { area: "", rating: "", remarks: "" }]);
  const removeOtherRow = (idx: number) => setOtherEval(prev => prev.filter((_, i) => i !== idx));

  const toggleRedFlag = (flag: string) => {
    setRedFlags(prev => prev.includes(flag) ? prev.filter(f => f !== flag) : [...prev, flag]);
  };

  const SectionHeader = ({ icon: Icon, title, sectionKey, badge }: { icon: any; title: string; sectionKey: string; badge?: string }) => (
    <button
      className="w-full flex items-center gap-3 py-3 text-left"
      onClick={() => toggleSection(sectionKey)}
    >
      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <h3 className="text-sm font-semibold flex-1">{title}</h3>
      {badge && <Badge variant="secondary" className="text-[10px]">{badge}</Badge>}
      {expandedSections[sectionKey] ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
    </button>
  );

  const prevRounds = prevEvals?.evaluations || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link href={`/jobs/${jobId}`}><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold">{evalId ? "Edit" : "New"} Interview Evaluation</h1>
          <p className="text-xs text-muted-foreground">
            <Link href={`/candidates/${candidateId}`}><span className="hover:text-primary hover:underline cursor-pointer">{candidate?.profile?.fullName || candidate?.fullName || "Candidate"}</span></Link> &middot; <Link href={`/jobs/${jobId}`}><span className="hover:text-primary hover:underline cursor-pointer">{job?.title || "Job"}</span></Link> &middot; {job?.company || ""} &middot; Round {interviewRound}
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : evalId ? "Update Evaluation" : "Save Evaluation"}
        </Button>
      </div>

      {prevRounds.length > 0 && !evalId && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Previous Evaluations ({prevRounds.length})
            </h3>
            <div className="space-y-2">
              {prevRounds.map((ev: any) => (
                <div key={ev.id} className="flex items-center gap-3 text-sm bg-white rounded-lg p-2.5 border border-blue-100">
                  <Badge variant="outline" className="text-xs">Round {ev.interviewRound}</Badge>
                  <span className="text-muted-foreground">{ev.interviewerName}</span>
                  <span className="text-muted-foreground">{new Date(ev.interviewDate).toLocaleDateString()}</span>
                  {ev.overallRating && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${RATING_COLORS[ev.overallRating] || ""}`}>
                      {RATING_LABELS[ev.overallRating] || ev.overallRating}
                    </span>
                  )}
                  {ev.finalDecision && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${DECISION_COLORS[ev.finalDecision] || ""}`}>
                      {DECISION_LABELS[ev.finalDecision] || ev.finalDecision}
                    </span>
                  )}
                  <Link href={`/jobs/${jobId}/evaluate/${candidateId}/${ev.id}`}>
                    <Button variant="ghost" size="sm" className="h-6 text-xs ml-auto">View/Edit</Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="px-5 pb-4 pt-0">
          <SectionHeader icon={Calendar} title="Interview Details" sectionKey="details" />
          {expandedSections.details && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Interview Date *</label>
                  <Input type="date" value={interviewDate} onChange={e => setInterviewDate(e.target.value)} className="h-9 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Interview Round</label>
                  <Input type="number" min={1} value={interviewRound} onChange={e => setInterviewRound(parseInt(e.target.value) || 1)} className="h-9 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Interview Type</label>
                  <select value={interviewType} onChange={e => setInterviewType(e.target.value)} className="w-full h-9 text-sm border rounded-md px-2 bg-white capitalize">
                    {INTERVIEW_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Interviewer Name *</label>
                  <Input value={interviewerName} onChange={e => setInterviewerName(e.target.value)} placeholder="Enter name" className="h-9 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">General Notes</label>
                <textarea
                  value={generalNotes}
                  onChange={e => setGeneralNotes(e.target.value)}
                  placeholder="Overall impressions, key discussion points..."
                  className="w-full border rounded-md px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="px-5 pb-4 pt-0">
          <SectionHeader icon={User} title="Candidate Profile Insights" sectionKey="insights" badge="Prefilled from profile" />
          {expandedSections.insights && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Current Job Status</label>
                  <Input value={insights.currentJobStatus} onChange={e => setInsights(p => ({ ...p, currentJobStatus: e.target.value }))} className="h-9 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Last Drawn Salary</label>
                  <Input value={insights.lastDrawnSalary} onChange={e => setInsights(p => ({ ...p, lastDrawnSalary: e.target.value }))} className="h-9 text-sm" placeholder="e.g. PKR 150,000" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Salary Expectation</label>
                  <Input value={insights.salaryExpectation} onChange={e => setInsights(p => ({ ...p, salaryExpectation: e.target.value }))} className="h-9 text-sm" placeholder="e.g. PKR 200,000" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">When Can Join</label>
                  <Input value={insights.whenCanJoin} onChange={e => setInsights(p => ({ ...p, whenCanJoin: e.target.value }))} className="h-9 text-sm" placeholder="e.g. Immediately" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Areas of Strength</label>
                  <textarea
                    value={insights.areasOfStrength}
                    onChange={e => setInsights(p => ({ ...p, areasOfStrength: e.target.value }))}
                    placeholder="Candidate's key strengths..."
                    className="w-full border rounded-md px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Areas of Improvement</label>
                  <textarea
                    value={insights.areasOfImprovement}
                    onChange={e => setInsights(p => ({ ...p, areasOfImprovement: e.target.value }))}
                    placeholder="Areas where candidate can improve..."
                    className="w-full border rounded-md px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="px-5 pb-4 pt-0">
          <SectionHeader icon={Star} title="Skills Evaluation" sectionKey="skills" badge={`${skillsEval.length} skills`} />
          {expandedSections.skills && (
            <>
              {skillsEval.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No skills to evaluate. Add skills below.</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[35%]">Skill</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[25%]">Rating</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">Remarks</th>
                        <th className="px-3 py-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {skillsEval.map((s, i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2">
                            <input
                              value={s.skill}
                              onChange={e => updateSkillRating(i, "skill", e.target.value)}
                              className="w-full h-8 text-sm font-medium border rounded-md px-2 bg-white focus:outline-none focus:ring-1 focus:ring-primary/20"
                              placeholder="Skill name"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={s.rating}
                              onChange={e => updateSkillRating(i, "rating", e.target.value)}
                              className={`h-8 text-xs border rounded-md px-2 w-full ${s.rating ? RATING_COLORS[s.rating] : "bg-white"}`}
                            >
                              <option value="">Select</option>
                              {RATINGS.map(r => <option key={r} value={r}>{RATING_LABELS[r]}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              value={s.remarks}
                              onChange={e => updateSkillRating(i, "remarks", e.target.value)}
                              placeholder="Optional remarks"
                              className="w-full h-8 text-xs border rounded-md px-2 bg-white focus:outline-none focus:ring-1 focus:ring-primary/20"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <button onClick={() => removeSkillRow(i)} className="text-slate-400 hover:text-red-500 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Button variant="outline" size="sm" className="mt-3 gap-1.5" onClick={addSkillRow}>
                <Plus className="w-3.5 h-3.5" /> Add Skill
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {candidateSkillsEval.length > 0 && (
        <Card>
          <CardContent className="px-5 pb-4 pt-0">
            <SectionHeader icon={User} title="Candidate Profile Skills" sectionKey="candidateSkills" badge={`${candidateSkillsEval.length} skills`} />
            {expandedSections.candidateSkills && (
              <>
                <p className="text-xs text-muted-foreground mb-3">Skills from the candidate's profile. Evaluate each skill based on the interview.</p>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[22%]">Skill</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[15%]">Category</th>
                        <th className="px-3 py-2 text-center text-xs font-semibold text-slate-500 w-[13%]">Claimed Level</th>
                        <th className="px-3 py-2 text-center text-xs font-semibold text-slate-500 w-[8%]">Exp</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[18%]">Your Rating</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {candidateSkillsEval.map((s, i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2">
                            <span className="text-sm font-medium">{s.skill}</span>
                          </td>
                          <td className="px-3 py-2">
                            <span className="text-xs text-muted-foreground">{s.category || "—"}</span>
                          </td>
                          <td className="px-3 py-2 text-center">
                            {s.proficiency ? (
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                s.proficiency.toLowerCase() === "expert" ? "bg-emerald-100 text-emerald-700" :
                                s.proficiency.toLowerCase() === "advanced" ? "bg-blue-100 text-blue-700" :
                                s.proficiency.toLowerCase() === "intermediate" ? "bg-amber-100 text-amber-700" :
                                "bg-slate-100 text-slate-600"
                              }`}>
                                {s.proficiency}
                              </span>
                            ) : <span className="text-xs text-muted-foreground">—</span>}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span className="text-xs text-muted-foreground">{s.yearsExp ? `${s.yearsExp}y` : "—"}</span>
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={s.rating}
                              onChange={e => updateCandidateSkillRating(i, "rating", e.target.value)}
                              className={`h-8 text-xs border rounded-md px-2 w-full ${s.rating ? RATING_COLORS[s.rating] : "bg-white"}`}
                            >
                              <option value="">Select</option>
                              {RATINGS.map(r => <option key={r} value={r}>{RATING_LABELS[r]}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              value={s.remarks}
                              onChange={e => updateCandidateSkillRating(i, "remarks", e.target.value)}
                              placeholder="Optional remarks"
                              className="w-full h-8 text-xs border rounded-md px-2 bg-white focus:outline-none focus:ring-1 focus:ring-primary/20"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="px-5 pb-4 pt-0">
          <SectionHeader icon={ClipboardList} title="Other Evaluation" sectionKey="other" badge={`${otherEval.length} criteria`} />
          {expandedSections.other && (
            <>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[35%]">Evaluation Area</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 w-[25%]">Rating</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">Remarks</th>
                      <th className="px-3 py-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {otherEval.map((s, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="px-3 py-2">
                          <input
                            value={s.area}
                            onChange={e => updateOtherRating(i, "area", e.target.value)}
                            className="w-full h-8 text-sm font-medium border rounded-md px-2 bg-white focus:outline-none focus:ring-1 focus:ring-primary/20"
                            placeholder="Criteria name"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={s.rating}
                            onChange={e => updateOtherRating(i, "rating", e.target.value)}
                            className={`h-8 text-xs border rounded-md px-2 w-full ${s.rating ? RATING_COLORS[s.rating] : "bg-white"}`}
                          >
                            <option value="">Select</option>
                            {RATINGS.map(r => <option key={r} value={r}>{RATING_LABELS[r]}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={s.remarks}
                            onChange={e => updateOtherRating(i, "remarks", e.target.value)}
                            placeholder="Optional remarks"
                            className="w-full h-8 text-xs border rounded-md px-2 bg-white focus:outline-none focus:ring-1 focus:ring-primary/20"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <button onClick={() => removeOtherRow(i)} className="text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button variant="outline" size="sm" className="mt-3 gap-1.5" onClick={addOtherRow}>
                <Plus className="w-3.5 h-3.5" /> Add Criteria
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="px-5 pb-4 pt-0">
          <SectionHeader icon={AlertTriangle} title="Red Flags" sectionKey="flags" badge={redFlags.length > 0 ? `${redFlags.length} flagged` : undefined} />
          {expandedSections.flags && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {RED_FLAG_OPTIONS.map(flag => (
                  <button
                    key={flag}
                    onClick={() => toggleRedFlag(flag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      redFlags.includes(flag)
                        ? "bg-red-100 text-red-700 border-red-300 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-red-200 hover:text-red-600"
                    }`}
                  >
                    {redFlags.includes(flag) && <span className="mr-1">✓</span>}
                    {flag}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Other Red Flags</label>
                <textarea
                  value={redFlagOther}
                  onChange={e => setRedFlagOther(e.target.value)}
                  placeholder="Any additional concerns not listed above..."
                  className="w-full border rounded-md px-3 py-2 text-sm resize-none h-16 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-2 border-primary/20">
        <CardContent className="px-5 pb-5 pt-0">
          <SectionHeader icon={CheckCircle} title="Final Evaluation" sectionKey="final" />
          {expandedSections.final && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-2 block">Overall Rating</label>
                <div className="flex flex-wrap gap-2">
                  {RATINGS.map(r => (
                    <button
                      key={r}
                      onClick={() => setOverallRating(r)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold border-2 transition-all ${
                        overallRating === r
                          ? `${RATING_COLORS[r]} border-current ring-2 ring-offset-1 ring-current/20 scale-105`
                          : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {RATING_LABELS[r]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-2 block">Final Decision</label>
                <div className="flex flex-wrap gap-2">
                  {DECISIONS.map(d => (
                    <button
                      key={d}
                      onClick={() => setFinalDecision(d)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold border-2 transition-all ${
                        finalDecision === d
                          ? `${DECISION_COLORS[d]} ring-2 ring-offset-1 ring-current/20 scale-105`
                          : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {DECISION_LABELS[d]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between py-4">
        <Link href={`/jobs/${jobId}`}>
          <Button variant="outline" size="sm">Cancel</Button>
        </Link>
        <Button onClick={handleSave} disabled={saving} size="sm" className="gap-2">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : evalId ? "Update Evaluation" : "Save Evaluation"}
        </Button>
      </div>
    </div>
  );
}
