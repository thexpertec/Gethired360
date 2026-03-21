import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useRoute, Link } from "wouter";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

function useSkillSearch(query: string) {
  return useQuery({
    queryKey: ["skillSearch", query],
    queryFn: async () => {
      const res = await fetch(`/api/skills/search?q=${encodeURIComponent(query)}&limit=12`);
      if (!res.ok) throw new Error("Failed to search skills");
      return res.json() as Promise<{ id: number; name: string; categoryName: string; subcategoryName: string }[]>;
    },
    enabled: query.trim().length >= 1,
    staleTime: 30 * 1000,
  });
}

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const CATEGORIES = ["IT & Software", "Design & Creative", "Marketing", "Sales", "Finance & Accounting", "Human Resources", "Engineering", "Healthcare", "Education", "Data & Analytics", "Operations", "Legal", "Customer Service", "Other"];

export default function EditJob() {
  const [, params] = useRoute("/jobs/:id/edit");
  const jobId = parseInt(params?.id || "0");
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.getJob(jobId),
  });

  const { data: recruiters } = useQuery({
    queryKey: ["recruiters"],
    queryFn: api.getRecruiters,
  });

  const [form, setForm] = useState<any>(null);
  const [skillInput, setSkillInput] = useState("");
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);

  useEffect(() => {
    if (job && !form) {
      setForm({
        title: job.title || "", company: job.company || "", location: job.location || "",
        jobType: job.jobType || "Full-time", workMode: job.workMode || "On-site",
        jobCategory: job.jobCategory || "", numberOfPositions: job.numberOfPositions || 1,
        experienceMin: job.experienceMin || 0, experienceMax: job.experienceMax || 0,
        requiredEducation: job.requiredEducation || "",
        salaryMin: job.salaryMin || 0, salaryMax: job.salaryMax || 0,
        requiredSkills: job.requiredSkills || [],
        description: job.description || "", jobOverview: job.jobOverview || "",
        responsibilities: job.responsibilities || "", requirements: job.requirements || "",
        benefits: job.benefits || "", notes: job.notes || "",
        applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split("T")[0] : "",
        assignedRecruiterId: job.assignedRecruiterId || 0,
      });
    }
  }, [job]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.updateJob(jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast({ title: "Job updated" });
      navigate(`/jobs/${jobId}`);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  if (isLoading || !form) {
    return <div className="p-6"><div className="h-8 bg-muted rounded w-64 animate-pulse" /></div>;
  }

  const set = (key: string, value: any) => setForm((prev: any) => ({ ...prev, [key]: value }));
  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.requiredSkills.includes(skill)) {
      set("requiredSkills", [...form.requiredSkills, skill]);
      setSkillInput("");
    }
  };

  const { data: skillSearchResults = [] } = useSkillSearch(skillInput);
  const filteredSkillSuggestions = skillSearchResults.filter((s: any) => !form?.requiredSkills?.includes(s.name));

  const handleSave = () => {
    if (!form.title.trim()) { toast({ title: "Title is required", variant: "destructive" }); return; }
    updateMutation.mutate({
      ...form,
      salaryMin: form.salaryMin || null,
      salaryMax: form.salaryMax || null,
      assignedRecruiterId: form.assignedRecruiterId || null,
      lastUpdatedById: user?.id,
    });
  };

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href={`/jobs/${jobId}`}><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <h1 className="text-xl font-bold">Edit Job</h1>
      </div>

      <Card><CardContent className="p-5 space-y-4">
        <h2 className="font-semibold text-sm">Basic Info</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5"><Label>Job Title *</Label><Input value={form.title} onChange={e => set("title", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Company</Label><Input value={form.company} onChange={e => set("company", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Location</Label><Input value={form.location} onChange={e => set("location", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Job Type</Label><Select value={form.jobType} onValueChange={v => set("jobType", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{JOB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label>Work Mode</Label><Select value={form.workMode} onValueChange={v => set("workMode", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{WORK_MODES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label>Category</Label><Select value={form.jobCategory} onValueChange={v => set("jobCategory", v)}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label>Positions</Label><Input type="number" min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", parseInt(e.target.value) || 1)} /></div>
        </div>
      </CardContent></Card>

      <Card><CardContent className="p-5 space-y-4">
        <h2 className="font-semibold text-sm">Requirements & Salary</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label>Min Experience</Label><Input type="number" min={0} value={form.experienceMin} onChange={e => set("experienceMin", parseInt(e.target.value) || 0)} /></div>
          <div className="space-y-1.5"><Label>Max Experience</Label><Input type="number" min={0} value={form.experienceMax} onChange={e => set("experienceMax", parseInt(e.target.value) || 0)} /></div>
          <div className="space-y-1.5"><Label>Min Salary (PKR)</Label><Input type="number" min={0} value={form.salaryMin} onChange={e => set("salaryMin", parseInt(e.target.value) || 0)} /></div>
          <div className="space-y-1.5"><Label>Max Salary (PKR)</Label><Input type="number" min={0} value={form.salaryMax} onChange={e => set("salaryMax", parseInt(e.target.value) || 0)} /></div>
        </div>
        <div className="space-y-1.5">
          <Label>Skills</Label>
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={e => { setSkillInput(e.target.value); setShowSkillSuggestions(true); }}
              onFocus={() => setShowSkillSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSkillSuggestions(false), 200)}
              placeholder="Type to search skills..."
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())}
            />
            <Button type="button" variant="outline" onClick={addSkill}>Add</Button>
          </div>
          {showSkillSuggestions && filteredSkillSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-xs text-muted-foreground">Suggestions:</span>
              {filteredSkillSuggestions.slice(0, 8).map((s: any) => (
                <button key={s.id} onMouseDown={() => { set("requiredSkills", [...form.requiredSkills, s.name]); setSkillInput(""); }} className="text-xs px-2 py-0.5 rounded-full border border-dashed border-primary/40 text-primary hover:bg-primary/10 transition-colors" title={`${s.categoryName} > ${s.subcategoryName}`}>
                  + {s.name}
                </button>
              ))}
            </div>
          )}
          {form.requiredSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {form.requiredSkills.map((s: string) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs">
                  {s}<button onClick={() => set("requiredSkills", form.requiredSkills.filter((x: string) => x !== s))} className="hover:text-destructive">&times;</button>
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent></Card>

      <Card><CardContent className="p-5 space-y-4">
        <h2 className="font-semibold text-sm">Description</h2>
        <div className="space-y-1.5"><Label>Overview</Label><Textarea rows={2} value={form.jobOverview} onChange={e => set("jobOverview", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Description</Label><Textarea rows={4} value={form.description} onChange={e => set("description", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Responsibilities</Label><Textarea rows={3} value={form.responsibilities} onChange={e => set("responsibilities", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Requirements</Label><Textarea rows={3} value={form.requirements} onChange={e => set("requirements", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Benefits</Label><Textarea rows={2} value={form.benefits} onChange={e => set("benefits", e.target.value)} /></div>
      </CardContent></Card>

      <Card><CardContent className="p-5 space-y-4">
        <h2 className="font-semibold text-sm">Settings</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label>Deadline</Label><Input type="date" value={form.applicationDeadline} onChange={e => set("applicationDeadline", e.target.value)} /></div>
          <div className="space-y-1.5">
            <Label>Assigned Recruiter</Label>
            <Select value={form.assignedRecruiterId ? String(form.assignedRecruiterId) : "none"} onValueChange={v => set("assignedRecruiterId", v === "none" ? 0 : parseInt(v))}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {(recruiters || []).map((r: any) => <SelectItem key={r.id} value={String(r.id)}>{r.fullName}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5"><Label>Internal Notes</Label><Textarea rows={2} value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      </CardContent></Card>

      <div className="flex justify-end gap-2 pb-8">
        <Link href={`/jobs/${jobId}`}><Button variant="outline">Cancel</Button></Link>
        <Button onClick={handleSave} disabled={updateMutation.isPending}>{updateMutation.isPending ? "Saving..." : "Save Changes"}</Button>
      </div>
    </div>
  );
}
