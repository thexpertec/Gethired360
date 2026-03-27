import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useRoute, Link } from "wouter";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Briefcase, ListChecks, FileText, Settings, Check,
  AlertCircle, Save, Eye, Send, ChevronDown, ChevronUp, X, Plus
} from "lucide-react";
import SkillCategoryPicker from "@/components/SkillCategoryPicker";

const SECTIONS = [
  { id: "basicInfo", label: "Basic Info", icon: Briefcase },
  { id: "requirements", label: "Requirements", icon: ListChecks },
  { id: "description", label: "Description", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type SectionId = typeof SECTIONS[number]["id"];

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const CATEGORIES: Record<string, string[]> = {
  "IT & Software": ["Frontend", "Backend", "Full Stack", "DevOps", "QA", "Mobile", "Data Engineering", "Cybersecurity"],
  "Design & Creative": ["UI/UX", "Graphic Design", "Motion Graphics", "Product Design"],
  "Marketing": ["Digital Marketing", "SEO/SEM", "Content Marketing", "Social Media"],
  "Sales": ["Inside Sales", "Field Sales", "Account Management"],
  "Finance & Accounting": ["Accounting", "Financial Analysis", "Audit"],
  "Human Resources": ["Recruitment", "HR Operations", "Training & Development"],
  "Engineering": ["Mechanical", "Electrical", "Civil", "Chemical"],
  "Healthcare": ["Doctor", "Nurse", "Pharmacy", "Lab Technician"],
  "Education": ["Teaching", "Curriculum", "Administration"],
  "Data & Analytics": ["Data Science", "Business Intelligence", "ML/AI"],
  "Operations": ["Supply Chain", "Logistics", "Project Management"],
  "Legal": ["Corporate Law", "Compliance", "Intellectual Property"],
  "Customer Service": ["Support", "Technical Support", "Customer Success"],
  "Other": ["General"],
};
const EDUCATION_LEVELS = ["Primary", "Middle", "Matric / SSC", "Intermediate / HSSC", "DAE / Diploma", "Certificate", "Associate Degree", "Bachelor's Degree", "Master's Degree", "MPhil", "PhD", "Post Doctorate"];
const JOB_STATUSES = [
  { value: "draft", label: "Draft", desc: "Hidden from candidates" },
  { value: "open", label: "Open", desc: "Visible and accepting applications" },
  { value: "closed", label: "Closed", desc: "No longer accepting applications" },
];
const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public", desc: "Visible to all candidates" },
  { value: "internal", label: "Internal", desc: "Only visible to internal team" },
];

const TITLE_SUGGESTIONS = [
  "Senior React Developer", "Full Stack Engineer", "Product Manager", "UI/UX Designer",
  "Data Scientist", "DevOps Engineer", "Marketing Manager", "Sales Executive",
  "HR Manager", "Business Analyst", "QA Engineer", "Mobile Developer",
  "Project Manager", "Content Writer", "Graphic Designer", "Software Architect",
];


interface JobFormData {
  title: string;
  company: string;
  employerId: number;
  location: string;
  jobType: string;
  workMode: string;
  jobCategory: string;
  jobSubcategory: string;
  numberOfPositions: number;
  salaryMin: number;
  salaryMax: number;
  salaryNegotiable: boolean;
  assignedRecruiterId: number;
  requiredSkills: string[];
  skillIds: number[];
  experienceMin: number;
  experienceMax: number;
  requiredEducation: string;
  requiredDegree: string;
  requiredSubjects: string[];
  requiredCertifications: string[];
  optionalCertifications: string[];
  applicationDeadline: string;
  jobOverview: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  status: string;
  visibility: string;
  department: string;
  joiningDate: string;
  autoCloseOnDeadline: boolean;
  notes: string;
}

const DEFAULT_FORM: JobFormData = {
  title: "", company: "", employerId: 0, location: "", jobType: "Full-time", workMode: "On-site",
  jobCategory: "", jobSubcategory: "", numberOfPositions: 1,
  salaryMin: 0, salaryMax: 0, salaryNegotiable: false, assignedRecruiterId: 0,
  requiredSkills: [], skillIds: [], experienceMin: 0, experienceMax: 0,
  requiredEducation: "", requiredDegree: "", requiredSubjects: [], requiredCertifications: [], optionalCertifications: [],
  applicationDeadline: "",
  jobOverview: "", description: "", responsibilities: "", requirements: "", benefits: "",
  department: "", joiningDate: "",
  status: "draft", visibility: "public", autoCloseOnDeadline: false, notes: "",
};

export default function JobForm() {
  const [, editParams] = useRoute("/jobs/:id/edit");
  const isEdit = !!editParams?.id;
  const jobId = isEdit ? parseInt(editParams.id) : 0;

  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<JobFormData>(DEFAULT_FORM);
  const [activeSection, setActiveSection] = useState<SectionId>("basicInfo");
  const [savedSections, setSavedSections] = useState<Record<SectionId, boolean>>({ basicInfo: false, requirements: false, description: false, settings: false });
  const [savingSection, setSavingSection] = useState<SectionId | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [subjectInput, setSubjectInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [optCertInput, setOptCertInput] = useState("");
  const [showTitleSuggestions, setShowTitleSuggestions] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const sectionRefs = useRef<Record<SectionId, HTMLDivElement | null>>({
    basicInfo: null, requirements: null, description: null, settings: null,
  });
  const navRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.getJob(jobId),
    enabled: isEdit,
  });

  const { data: recruiters } = useQuery({
    queryKey: ["recruiters"],
    queryFn: api.getRecruiters,
  });

  const { data: employersList } = useQuery({
    queryKey: ["employersList"],
    queryFn: api.getEmployersList,
  });

  useEffect(() => {
    if (isEdit && job && !initialized) {
      setForm({
        title: job.title || "", company: job.company || "", employerId: job.employerId || 0, location: job.location || "",
        jobType: job.jobType || "Full-time", workMode: job.workMode || "On-site",
        jobCategory: job.jobCategory || "", jobSubcategory: job.jobSubcategory || "",
        numberOfPositions: job.numberOfPositions || 1,
        salaryMin: job.salaryMin || 0, salaryMax: job.salaryMax || 0,
        salaryNegotiable: job.salaryNegotiable || false,
        assignedRecruiterId: job.assignedRecruiterId || 0,
        requiredSkills: (job.requiredSkills as string[]) || [],
        skillIds: job.jobSkills?.map((s: any) => s.skillId) || [],
        experienceMin: job.experienceMin || 0, experienceMax: job.experienceMax || 0,
        requiredEducation: job.requiredEducation || "", requiredDegree: job.requiredDegree || "",
        requiredSubjects: (job.requiredSubjects as string[]) || [],
        requiredCertifications: (job.requiredCertifications as string[]) || [],
        optionalCertifications: (job.optionalCertifications as string[]) || [],
        applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split("T")[0] : "",
        jobOverview: job.jobOverview || "", description: job.description || "",
        responsibilities: job.responsibilities || "", requirements: job.requirements || "",
        benefits: job.benefits || "",
        status: job.status || "draft", visibility: job.visibility || "public",
        department: job.department || "",
        joiningDate: job.joiningDate ? new Date(job.joiningDate).toISOString().split("T")[0] : "",
        autoCloseOnDeadline: job.autoCloseOnDeadline || false, notes: job.notes || "",
      });
      setSavedSections({ basicInfo: true, requirements: true, description: true, settings: true });
      setInitialized(true);
    }
  }, [job, isEdit, initialized]);

  useEffect(() => {
    const getScrollContainer = () => {
      let el = containerRef.current?.parentElement;
      while (el) {
        const style = getComputedStyle(el);
        if (style.overflowY === "auto" || style.overflowY === "scroll") return el;
        el = el.parentElement;
      }
      return null;
    };

    const scrollContainer = getScrollContainer();
    const target = scrollContainer || window;

    const handleScroll = () => {
      const navHeight = navRef.current?.offsetHeight || 80;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const ref = sectionRefs.current[SECTIONS[i].id];
        if (ref) {
          const rect = ref.getBoundingClientRect();
          if (rect.top <= navHeight + 40) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    target.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => target.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: SectionId) => {
    const el = sectionRefs.current[id];
    if (el) {
      const navHeight = navRef.current?.offsetHeight || 80;
      const rect = el.getBoundingClientRect();
      const getScrollContainer = () => {
        let parent = el.parentElement;
        while (parent) {
          const style = getComputedStyle(parent);
          if (style.overflowY === "auto" || style.overflowY === "scroll") return parent;
          parent = parent.parentElement;
        }
        return null;
      };
      const scrollContainer = getScrollContainer();
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollTop + rect.top - navHeight - 16, behavior: "smooth" });
      } else {
        window.scrollTo({ top: window.scrollY + rect.top - navHeight - 16, behavior: "smooth" });
      }
    }
  };

  useEffect(() => {
    if (!isEdit && !initialized) {
      try {
        const saved = localStorage.getItem("jobFormDraft");
        if (saved) {
          const parsed = JSON.parse(saved);
          setForm(prev => ({ ...prev, ...parsed }));
        }
      } catch {}
      setInitialized(true);
    }
  }, [isEdit, initialized]);

  useEffect(() => {
    if (!isEdit && initialized) {
      localStorage.setItem("jobFormDraft", JSON.stringify(form));
    }
  }, [form, isEdit, initialized]);

  const set = useCallback((key: keyof JobFormData, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  }, [errors]);

  const validateSection = (section: SectionId): boolean => {
    const newErrors: Record<string, string> = {};
    if (section === "basicInfo") {
      if (!form.title.trim()) newErrors.title = "Job title is required";
      if (!form.employerId && !form.company.trim()) newErrors.company = "Company is required";
      if ((form.workMode === "On-site" || form.workMode === "Hybrid") && !form.location.trim()) newErrors.location = "Location is required for On-site/Hybrid";
    }
    if (section === "description") {
      if (!form.jobOverview.trim()) newErrors.jobOverview = "Job overview is required";
    }
    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const getSectionStatus = (section: SectionId): "complete" | "incomplete" | "empty" => {
    if (savedSections[section]) return "complete";
    switch (section) {
      case "basicInfo": return form.title.trim() ? "incomplete" : "empty";
      case "requirements": return form.requiredSkills.length > 0 ? "incomplete" : "empty";
      case "description": return form.jobOverview.trim() || form.description.trim() ? "incomplete" : "empty";
      case "settings": return "empty";
    }
  };

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createJob(data),
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      localStorage.removeItem("jobFormDraft");
      toast({ title: "Job created successfully" });
      navigate(`/jobs/${job.id}`);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.updateJob(jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast({ title: "Job updated successfully" });
      navigate(`/jobs/${jobId}`);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const sectionSaveMutation = useMutation({
    mutationFn: ({ section, data }: { section: string; data: any }) =>
      api.patchJobSection(jobId, section, data),
    onSuccess: (_, vars) => {
      setSavedSections(prev => ({ ...prev, [vars.section]: true }));
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      toast({ title: "Saved successfully", description: `${SECTIONS.find(s => s.id === vars.section)?.label} saved` });
    },
    onError: (err: any) => toast({ title: "Error saving", description: err.message, variant: "destructive" }),
    onSettled: () => setSavingSection(null),
  });

  const handleSaveSection = (section: SectionId) => {
    if (!validateSection(section)) {
      toast({ title: "Please fix errors", description: "Some required fields are missing", variant: "destructive" });
      return;
    }

    if (!isEdit) {
      setSavedSections(prev => ({ ...prev, [section]: true }));
      toast({ title: "Saved successfully", description: `${SECTIONS.find(s => s.id === section)?.label} saved` });
      return;
    }

    setSavingSection(section);
    const sectionData: Record<string, any> = { lastUpdatedById: user?.id };

    switch (section) {
      case "basicInfo":
        Object.assign(sectionData, {
          title: form.title, company: form.company, employerId: form.employerId || null, department: form.department || null, joiningDate: form.joiningDate || null, location: form.location,
          jobType: form.jobType, workMode: form.workMode, jobCategory: form.jobCategory,
          jobSubcategory: form.jobSubcategory, numberOfPositions: form.numberOfPositions,
          salaryMin: form.salaryMin || null, salaryMax: form.salaryMax || null,
          salaryNegotiable: form.salaryNegotiable, assignedRecruiterId: form.assignedRecruiterId || null,
        });
        break;
      case "requirements":
        Object.assign(sectionData, {
          requiredSkills: form.requiredSkills, skillIds: form.skillIds, experienceMin: form.experienceMin || null,
          experienceMax: form.experienceMax || null, requiredEducation: form.requiredEducation || null,
          requiredDegree: form.requiredDegree || null, requiredSubjects: form.requiredSubjects,
          requiredCertifications: form.requiredCertifications, optionalCertifications: form.optionalCertifications,
        });
        break;
      case "description":
        Object.assign(sectionData, {
          jobOverview: form.jobOverview, description: form.description || "",
          responsibilities: form.responsibilities || null, requirements: form.requirements || null,
          benefits: form.benefits || null,
        });
        break;
      case "settings":
        Object.assign(sectionData, {
          applicationDeadline: form.applicationDeadline || null, status: form.status,
          visibility: form.visibility, autoCloseOnDeadline: form.autoCloseOnDeadline,
          notes: form.notes || null,
        });
        break;
    }

    sectionSaveMutation.mutate({ section, data: sectionData });
  };

  const handleGlobalAction = (action: "draft" | "publish") => {
    const hasBasicErrors = !form.title.trim() || !form.company.trim();
    if (hasBasicErrors) {
      toast({ title: "Required fields missing", description: "Please fill in the job title and company", variant: "destructive" });
      scrollToSection("basicInfo");
      return;
    }

    if (isEdit) {
      updateMutation.mutate({
        ...form,
        status: action === "draft" ? "draft" : "open",
        employerId: form.employerId || null,
        department: form.department || null,
        joiningDate: form.joiningDate || null,
        salaryMin: form.salaryMin || null, salaryMax: form.salaryMax || null,
        experienceMin: form.experienceMin || null, experienceMax: form.experienceMax || null,
        assignedRecruiterId: form.assignedRecruiterId || null,
        applicationDeadline: form.applicationDeadline || null,
        requiredEducation: form.requiredEducation || null,
        requiredDegree: form.requiredDegree || null,
        jobOverview: form.jobOverview || null,
        responsibilities: form.responsibilities || null,
        requirements: form.requirements || null,
        benefits: form.benefits || null,
        notes: form.notes || null,
        lastUpdatedById: user?.id,
      });
    } else {
      createMutation.mutate({
        ...form,
        status: action === "draft" ? "draft" : "open",
        employerId: form.employerId || null,
        department: form.department || null,
        joiningDate: form.joiningDate || null,
        skillIds: form.skillIds,
        salaryMin: form.salaryMin || null, salaryMax: form.salaryMax || null,
        assignedRecruiterId: form.assignedRecruiterId || null,
        applicationDeadline: form.applicationDeadline || null,
        createdById: user?.id, createdByName: user?.fullName,
      });
    }
  };

  const addToList = (key: keyof JobFormData, value: string, setter: (v: string) => void) => {
    const trimmed = value.trim();
    if (trimmed && !(form[key] as string[]).includes(trimmed)) {
      set(key, [...(form[key] as string[]), trimmed]);
      setter("");
    }
  };

  const removeFromList = (key: keyof JobFormData, value: string) => {
    set(key, (form[key] as string[]).filter(x => x !== value));
  };

  const filteredTitleSuggestions = TITLE_SUGGESTIONS.filter(t =>
    form.title && t.toLowerCase().includes(form.title.toLowerCase()) && t !== form.title
  );

  if (isEdit && isLoading) {
    return (
      <div className="p-6 max-w-[960px] mx-auto">
        <div className="h-8 bg-muted rounded w-64 animate-pulse mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-40 bg-muted rounded animate-pulse" />)}
        </div>
      </div>
    );
  }

  const FieldError = ({ field }: { field: string }) => errors[field] ? (
    <p className="text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors[field]}</p>
  ) : null;

  const SectionSaveButton = ({ section }: { section: SectionId }) => (
    <Button
      size="sm"
      variant={savedSections[section] ? "outline" : "default"}
      onClick={() => handleSaveSection(section)}
      disabled={savingSection === section}
      className="gap-1.5"
    >
      {savingSection === section ? (
        <><span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> Saving...</>
      ) : savedSections[section] ? (
        <><Check className="w-3.5 h-3.5 text-green-600" /> Saved</>
      ) : (
        <><Save className="w-3.5 h-3.5" /> Save {SECTIONS.find(s => s.id === section)?.label}</>
      )}
    </Button>
  );

  const SectionStatusIcon = ({ section }: { section: SectionId }) => {
    const status = getSectionStatus(section);
    if (status === "complete") return <Check className="w-3.5 h-3.5 text-green-600" />;
    if (status === "incomplete") return <AlertCircle className="w-3.5 h-3.5 text-yellow-500" />;
    return <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40" />;
  };

  return (
    <div ref={containerRef} className="min-h-screen">
      <div ref={navRef} className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
        <div className="max-w-[960px] mx-auto px-6 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Link href={isEdit ? `/jobs/${jobId}` : "/jobs"}>
                <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button>
              </Link>
              <h1 className="text-lg font-bold">{isEdit ? "Edit Job" : "Post New Job"}</h1>
            </div>
            {isEdit && (
              <Badge variant={form.status === "open" ? "default" : form.status === "closed" ? "destructive" : "secondary"}>
                {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 -mx-1 px-1">
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  activeSection === s.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "hover:bg-muted text-muted-foreground"
                }`}
              >
                <SectionStatusIcon section={s.id} />
                <s.icon className="w-3.5 h-3.5" />
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[960px] mx-auto px-6 py-6 space-y-6 pb-32">

        <div ref={el => { sectionRefs.current.basicInfo = el; }} id="section-basicInfo">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold">Basic Information</h2>
                </div>
                <SectionSaveButton section="basicInfo" />
              </div>
              <Separator />

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5 relative">
                  <Label>Job Title <span className="text-destructive">*</span></Label>
                  <Input
                    value={form.title}
                    onChange={e => { set("title", e.target.value); setShowTitleSuggestions(true); }}
                    onFocus={() => setShowTitleSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowTitleSuggestions(false), 200)}
                    placeholder="e.g. Senior React Developer"
                    className={errors.title ? "border-destructive" : ""}
                  />
                  <FieldError field="title" />
                  {showTitleSuggestions && filteredTitleSuggestions.length > 0 && (
                    <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-popover border rounded-md shadow-lg max-h-40 overflow-y-auto">
                      {filteredTitleSuggestions.slice(0, 6).map(t => (
                        <button key={t} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors" onMouseDown={() => { set("title", t); setShowTitleSuggestions(false); }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Company <span className="text-destructive">*</span></Label>
                  <select
                    value={form.employerId || ""}
                    onChange={e => {
                      const empId = parseInt(e.target.value) || 0;
                      const emp = employersList?.find((em: any) => em.id === empId);
                      set("employerId", empId);
                      set("company", emp ? emp.companyName : "");
                    }}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 bg-white ${errors.company ? "border-destructive" : ""}`}
                  >
                    <option value="">Select Employer</option>
                    {employersList?.map((emp: any) => (
                      <option key={emp.id} value={emp.id}>{emp.id} | {emp.companyName}</option>
                    ))}
                  </select>
                  <FieldError field="company" />
                </div>

                <div className="space-y-1.5">
                  <Label>Job Category</Label>
                  <Select value={form.jobCategory} onValueChange={v => { set("jobCategory", v); set("jobSubcategory", ""); }}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>{Object.keys(CATEGORIES).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>

                {form.jobCategory && CATEGORIES[form.jobCategory]?.length > 1 && (
                  <div className="space-y-1.5">
                    <Label>Subcategory</Label>
                    <Select value={form.jobSubcategory} onValueChange={v => set("jobSubcategory", v)}>
                      <SelectTrigger><SelectValue placeholder="Select subcategory" /></SelectTrigger>
                      <SelectContent>{CATEGORIES[form.jobCategory].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label>Number of Positions</Label>
                  <Input type="number" min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", parseInt(e.target.value) || 1)} />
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

                {(form.workMode === "On-site" || form.workMode === "Hybrid") && (
                  <div className="space-y-1.5">
                    <Label>Location <span className="text-destructive">*</span></Label>
                    <Input
                      value={form.location}
                      onChange={e => set("location", e.target.value)}
                      placeholder="e.g. Islamabad"
                      className={errors.location ? "border-destructive" : ""}
                    />
                    <FieldError field="location" />
                  </div>
                )}
              </div>

              <Separator className="my-2" />
              <h3 className="text-sm font-medium text-muted-foreground">Salary</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Min Salary (PKR)</Label>
                  <Input type="number" min={0} value={form.salaryMin || ""} onChange={e => set("salaryMin", parseInt(e.target.value) || 0)} placeholder="e.g. 50000" disabled={form.salaryNegotiable} />
                </div>
                <div className="space-y-1.5">
                  <Label>Max Salary (PKR)</Label>
                  <Input type="number" min={0} value={form.salaryMax || ""} onChange={e => set("salaryMax", parseInt(e.target.value) || 0)} placeholder="e.g. 150000" disabled={form.salaryNegotiable} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.salaryNegotiable} onCheckedChange={v => set("salaryNegotiable", v)} />
                <Label className="text-sm cursor-pointer">Salary is negotiable</Label>
              </div>

              <Separator className="my-2" />
              <div className="space-y-1.5">
                <Label>Assigned Recruiter / HR</Label>
                <Select value={form.assignedRecruiterId ? String(form.assignedRecruiterId) : "none"} onValueChange={v => set("assignedRecruiterId", v === "none" ? 0 : parseInt(v))}>
                  <SelectTrigger><SelectValue placeholder="Select recruiter" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {(recruiters || []).map((r: any) => <SelectItem key={r.id} value={String(r.id)}>{r.fullName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        <div ref={el => { sectionRefs.current.requirements = el; }} id="section-requirements">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold">Requirements</h2>
                </div>
                <SectionSaveButton section="requirements" />
              </div>
              <Separator />

              <h3 className="text-sm font-medium text-muted-foreground">Core Requirements</h3>

              <div className="space-y-1.5">
                <Label>Required Skills</Label>
                <SkillCategoryPicker
                  selectedSkillIds={form.skillIds}
                  onChangeIds={(ids) => set("skillIds", ids)}
                  selectedSkills={form.requiredSkills}
                  onChange={(skills) => set("requiredSkills", skills)}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Min Experience (years)</Label>
                  <Input type="number" min={0} value={form.experienceMin || ""} onChange={e => set("experienceMin", parseInt(e.target.value) || 0)} placeholder="0" />
                </div>
                <div className="space-y-1.5">
                  <Label>Max Experience (years)</Label>
                  <Input type="number" min={0} value={form.experienceMax || ""} onChange={e => set("experienceMax", parseInt(e.target.value) || 0)} placeholder="5" />
                </div>
                <div className="space-y-1.5">
                  <Label>Education Level</Label>
                  <Select value={form.requiredEducation} onValueChange={v => set("requiredEducation", v)}>
                    <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent>{EDUCATION_LEVELS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Relevant Degree</Label>
                  <Input value={form.requiredDegree} onChange={e => set("requiredDegree", e.target.value)} placeholder="e.g. Computer Science" />
                </div>
              </div>

              <Separator className="my-1" />
              <button onClick={() => setShowPreferences(!showPreferences)} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full">
                {showPreferences ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Additional Preferences
              </button>

              {showPreferences && (
                <div className="space-y-4 pl-2 border-l-2 border-muted">
                  <div className="space-y-1.5">
                    <Label>Subjects</Label>
                    <div className="flex gap-2">
                      <Input value={subjectInput} onChange={e => setSubjectInput(e.target.value)} placeholder="Add subject" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addToList("requiredSubjects", subjectInput, setSubjectInput); } }} />
                      <Button type="button" variant="outline" size="sm" onClick={() => addToList("requiredSubjects", subjectInput, setSubjectInput)}><Plus className="w-4 h-4" /></Button>
                    </div>
                    {form.requiredSubjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {form.requiredSubjects.map(s => (
                          <Badge key={s} variant="outline" className="gap-1 pr-1">{s}<button onClick={() => removeFromList("requiredSubjects", s)}><X className="w-3 h-3" /></button></Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Required Certifications</Label>
                    <div className="flex gap-2">
                      <Input value={certInput} onChange={e => setCertInput(e.target.value)} placeholder="Add certification" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addToList("requiredCertifications", certInput, setCertInput); } }} />
                      <Button type="button" variant="outline" size="sm" onClick={() => addToList("requiredCertifications", certInput, setCertInput)}><Plus className="w-4 h-4" /></Button>
                    </div>
                    {form.requiredCertifications.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {form.requiredCertifications.map(s => (
                          <Badge key={s} variant="outline" className="gap-1 pr-1">{s}<button onClick={() => removeFromList("requiredCertifications", s)}><X className="w-3 h-3" /></button></Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Optional Certifications</Label>
                    <div className="flex gap-2">
                      <Input value={optCertInput} onChange={e => setOptCertInput(e.target.value)} placeholder="Add optional cert" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addToList("optionalCertifications", optCertInput, setOptCertInput); } }} />
                      <Button type="button" variant="outline" size="sm" onClick={() => addToList("optionalCertifications", optCertInput, setOptCertInput)}><Plus className="w-4 h-4" /></Button>
                    </div>
                    {form.optionalCertifications.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {form.optionalCertifications.map(s => (
                          <Badge key={s} variant="outline" className="gap-1 pr-1">{s}<button onClick={() => removeFromList("optionalCertifications", s)}><X className="w-3 h-3" /></button></Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div ref={el => { sectionRefs.current.description = el; }} id="section-description">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold">Description</h2>
                </div>
                <SectionSaveButton section="description" />
              </div>
              <Separator />

              <div className="space-y-1.5">
                <Label>Job Overview <span className="text-destructive">*</span></Label>
                <div className={errors.jobOverview ? "[&>div]:border-destructive" : ""}>
                  <RichTextEditor value={form.jobOverview} onChange={v => set("jobOverview", v)} placeholder="Brief summary of the role (2-3 sentences)" minHeight="80px" />
                </div>
                <FieldError field="jobOverview" />
              </div>
              <div className="space-y-1.5">
                <Label>Full Job Description</Label>
                <RichTextEditor value={form.description} onChange={v => set("description", v)} placeholder="Detailed description of the job..." minHeight="160px" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Responsibilities</Label>
                  <RichTextEditor value={form.responsibilities} onChange={v => set("responsibilities", v)} placeholder="Key responsibilities..." minHeight="120px" />
                </div>
                <div className="space-y-1.5">
                  <Label>Requirements</Label>
                  <RichTextEditor value={form.requirements} onChange={v => set("requirements", v)} placeholder="Job requirements..." minHeight="120px" />
                </div>
                <div className="space-y-1.5">
                  <Label>Benefits</Label>
                  <RichTextEditor value={form.benefits} onChange={v => set("benefits", v)} placeholder="Benefits and perks..." minHeight="100px" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div ref={el => { sectionRefs.current.settings = el; }} id="section-settings">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold">Settings</h2>
                </div>
                <SectionSaveButton section="settings" />
              </div>
              <Separator />

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Application Deadline</Label>
                  <Input type="date" value={form.applicationDeadline} onChange={e => set("applicationDeadline", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Job Status</Label>
                  <Select value={form.status} onValueChange={v => set("status", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {JOB_STATUSES.map(s => (
                        <SelectItem key={s.value} value={s.value}>
                          <span>{s.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {JOB_STATUSES.find(s => s.value === form.status)?.desc}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label>Visibility</Label>
                  <Select value={form.visibility} onValueChange={v => set("visibility", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VISIBILITY_OPTIONS.map(v => (
                        <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {VISIBILITY_OPTIONS.find(v => v.value === form.visibility)?.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch checked={form.autoCloseOnDeadline} onCheckedChange={v => set("autoCloseOnDeadline", v)} />
                <Label className="text-sm cursor-pointer">Auto-close when deadline passes</Label>
              </div>

              <div className="space-y-1.5">
                <Label>Internal Notes</Label>
                <RichTextEditor value={form.notes} onChange={v => set("notes", v)} placeholder="Notes visible only to the team (not shown to candidates)" minHeight="80px" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 bg-background/95 backdrop-blur-sm border-t">
        <div className="max-w-[960px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {Object.values(savedSections).filter(Boolean).length}/{SECTIONS.length} sections saved
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => handleGlobalAction("draft")} disabled={createMutation.isPending || updateMutation.isPending || sectionSaveMutation.isPending}>
              <Save className="w-4 h-4 mr-1.5" />
              Save as Draft
            </Button>
            <Button
              onClick={() => handleGlobalAction("publish")}
              disabled={createMutation.isPending || updateMutation.isPending || sectionSaveMutation.isPending}
              className="gap-1.5"
            >
              {createMutation.isPending || updateMutation.isPending || sectionSaveMutation.isPending ? (
                <><span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> Publishing...</>
              ) : (
                <><Send className="w-4 h-4" /> Publish Job</>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
