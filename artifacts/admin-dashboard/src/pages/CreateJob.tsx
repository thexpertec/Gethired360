import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Check } from "lucide-react";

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

const STEPS = ["Basic Info", "Requirements", "Description", "Settings"];
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const CATEGORIES = ["IT & Software", "Design & Creative", "Marketing", "Sales", "Finance & Accounting", "Human Resources", "Engineering", "Healthcare", "Education", "Data & Analytics", "Operations", "Legal", "Customer Service", "Other"];
const EDUCATION_LEVELS = ["Primary", "Middle", "Matric / SSC", "Intermediate / HSSC", "DAE / Diploma", "Certificate", "Associate Degree", "Bachelor's Degree", "Master's Degree", "MPhil", "PhD", "Post Doctorate"];

export default function CreateJob() {
  const [step, setStep] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: recruiters } = useQuery({
    queryKey: ["recruiters"],
    queryFn: api.getRecruiters,
  });

  const [form, setForm] = useState({
    title: "", company: "GetHired360", location: "", jobType: "Full-time", workMode: "On-site",
    jobCategory: "", numberOfPositions: 1, experienceMin: 0, experienceMax: 0,
    requiredEducation: "", salaryMin: 0, salaryMax: 0, salaryNegotiable: false,
    requiredSkills: [] as string[], description: "", jobOverview: "", responsibilities: "",
    requirements: "", benefits: "", notes: "", status: "draft",
    applicationDeadline: "", assignedRecruiterId: 0,
  });
  const [skillInput, setSkillInput] = useState("");
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);

  const set = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createJob(data),
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      toast({ title: "Job created successfully" });
      navigate(`/jobs/${job.id}`);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.requiredSkills.includes(skill)) {
      set("requiredSkills", [...form.requiredSkills, skill]);
      setSkillInput("");
    }
  };

  const removeSkill = (s: string) => set("requiredSkills", form.requiredSkills.filter(x => x !== s));

  const { data: skillSearchResults = [] } = useSkillSearch(skillInput);
  const filteredSkillSuggestions = skillSearchResults.filter(s => !form.requiredSkills.includes(s.name));

  const handleSubmit = (asDraft: boolean) => {
    if (!form.title.trim()) { toast({ title: "Title is required", variant: "destructive" }); return; }
    createMutation.mutate({
      ...form,
      status: asDraft ? "draft" : "open",
      salaryMin: form.salaryMin || null,
      salaryMax: form.salaryMax || null,
      assignedRecruiterId: form.assignedRecruiterId || null,
      createdById: user?.id,
      createdByName: user?.fullName,
    });
  };

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/jobs"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <h1 className="text-xl font-bold">Post New Job</h1>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <button key={s} onClick={() => setStep(i)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${step === i ? "bg-primary text-primary-foreground" : i < step ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
            {i < step ? <Check className="w-3 h-3" /> : <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px]">{i + 1}</span>}
            {s}
          </button>
        ))}
      </div>

      {step === 0 && (
        <Card><CardContent className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Job Title *</Label>
              <Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Senior React Developer" />
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Input value={form.company} onChange={e => set("company", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. Islamabad" />
            </div>
            <div className="space-y-1.5">
              <Label>Job Type</Label>
              <Select value={form.jobType} onValueChange={v => set("jobType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{JOB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Work Mode</Label>
              <Select value={form.workMode} onValueChange={v => set("workMode", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{WORK_MODES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.jobCategory} onValueChange={v => set("jobCategory", v)}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Number of Positions</Label>
              <Input type="number" min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", parseInt(e.target.value) || 1)} />
            </div>
          </div>
          <div className="flex justify-end"><Button onClick={() => setStep(1)}>Next</Button></div>
        </CardContent></Card>
      )}

      {step === 1 && (
        <Card><CardContent className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Min Experience (years)</Label>
              <Input type="number" min={0} value={form.experienceMin} onChange={e => set("experienceMin", parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Max Experience (years)</Label>
              <Input type="number" min={0} value={form.experienceMax} onChange={e => set("experienceMax", parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Required Education</Label>
              <Select value={form.requiredEducation} onValueChange={v => set("requiredEducation", v)}>
                <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                <SelectContent>{EDUCATION_LEVELS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Required Skills</Label>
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
                {filteredSkillSuggestions.slice(0, 8).map(s => (
                  <button key={s.id} onMouseDown={() => { set("requiredSkills", [...form.requiredSkills, s.name]); setSkillInput(""); }} className="text-xs px-2 py-0.5 rounded-full border border-dashed border-primary/40 text-primary hover:bg-primary/10 transition-colors" title={`${s.categoryName} > ${s.subcategoryName}`}>
                    + {s.name}
                  </button>
                ))}
              </div>
            )}
            {form.requiredSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.requiredSkills.map(s => (
                  <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs">
                    {s}<button onClick={() => removeSkill(s)} className="hover:text-destructive">&times;</button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Min Salary (PKR)</Label>
              <Input type="number" min={0} value={form.salaryMin} onChange={e => set("salaryMin", parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Max Salary (PKR)</Label>
              <Input type="number" min={0} value={form.salaryMax} onChange={e => set("salaryMax", parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
            <Button onClick={() => setStep(2)}>Next</Button>
          </div>
        </CardContent></Card>
      )}

      {step === 2 && (
        <Card><CardContent className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label>Job Overview</Label>
            <Textarea rows={2} value={form.jobOverview} onChange={e => set("jobOverview", e.target.value)} placeholder="Brief overview of the role" />
          </div>
          <div className="space-y-1.5">
            <Label>Full Description</Label>
            <Textarea rows={4} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Detailed job description" />
          </div>
          <div className="space-y-1.5">
            <Label>Responsibilities</Label>
            <Textarea rows={3} value={form.responsibilities} onChange={e => set("responsibilities", e.target.value)} placeholder="Key responsibilities" />
          </div>
          <div className="space-y-1.5">
            <Label>Requirements</Label>
            <Textarea rows={3} value={form.requirements} onChange={e => set("requirements", e.target.value)} placeholder="Job requirements" />
          </div>
          <div className="space-y-1.5">
            <Label>Benefits</Label>
            <Textarea rows={2} value={form.benefits} onChange={e => set("benefits", e.target.value)} placeholder="Benefits and perks" />
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={() => setStep(3)}>Next</Button>
          </div>
        </CardContent></Card>
      )}

      {step === 3 && (
        <Card><CardContent className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Application Deadline</Label>
              <Input type="date" value={form.applicationDeadline} onChange={e => set("applicationDeadline", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Assign Recruiter</Label>
              <Select value={form.assignedRecruiterId ? String(form.assignedRecruiterId) : "none"} onValueChange={v => set("assignedRecruiterId", v === "none" ? 0 : parseInt(v))}>
                <SelectTrigger><SelectValue placeholder="Select recruiter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {(recruiters || []).map((r: any) => <SelectItem key={r.id} value={String(r.id)}>{r.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Internal Notes</Label>
            <Textarea rows={2} value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Internal notes (not visible to candidates)" />
          </div>
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleSubmit(true)} disabled={createMutation.isPending}>Save as Draft</Button>
              <Button onClick={() => handleSubmit(false)} disabled={createMutation.isPending}>
                {createMutation.isPending ? "Publishing..." : "Publish Job"}
              </Button>
            </div>
          </div>
        </CardContent></Card>
      )}
    </div>
  );
}
