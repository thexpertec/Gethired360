import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import SkillCategoryPicker from "@/components/SkillCategoryPicker";
import {
  Plus, Search, X, ChevronDown, ChevronRight, ChevronLeft, ChevronLeftIcon, ChevronRightIcon,
  Briefcase, Building2, User, MapPin, GraduationCap, DollarSign, Calendar,
  FileText, AlertCircle, ArrowRight, Trash2, Edit, Eye, MoreVertical,
  Shield, CreditCard, Receipt, ExternalLink, Copy, MessageSquare, Check, Clock,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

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
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const EDUCATION_LEVELS = ["Primary", "Middle", "Matric / SSC", "Intermediate / HSSC", "DAE / Diploma", "Certificate", "Associate Degree", "Bachelor's Degree", "Master's Degree", "MPhil", "PhD", "Post Doctorate"];
const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-slate-100 text-slate-600" },
  { value: "normal", label: "Normal", color: "bg-blue-100 text-blue-700" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-700" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-700" },
];
const STATUSES = [
  { value: "submitted", label: "Submitted", color: "bg-blue-100 text-blue-700" },
  { value: "in_review", label: "In Review", color: "bg-amber-100 text-amber-700" },
  { value: "approved", label: "Approved", color: "bg-emerald-100 text-emerald-700" },
  { value: "converted", label: "Converted", color: "bg-green-100 text-green-800" },
  { value: "rejected", label: "Rejected", color: "bg-red-100 text-red-700" },
  { value: "on_hold", label: "On Hold", color: "bg-slate-100 text-slate-600" },
];
const CHARGES_TYPES = [
  { value: "per_hire", label: "Per Hire" },
  { value: "percentage", label: "% of Annual CTC" },
  { value: "fixed", label: "Fixed Fee" },
  { value: "retainer", label: "Monthly Retainer" },
];
const PAYMENT_STATUSES = [
  { value: "unpaid", label: "Unpaid", color: "bg-red-100 text-red-700" },
  { value: "partial", label: "Partially Paid", color: "bg-amber-100 text-amber-700" },
  { value: "paid", label: "Paid", color: "bg-green-100 text-green-700" },
  { value: "refunded", label: "Refunded", color: "bg-slate-100 text-slate-600" },
  { value: "waived", label: "Waived", color: "bg-purple-100 text-purple-700" },
];

interface FormData {
  employerId: number;
  leadId: number;
  companyName: string;
  companyAddress: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  jobTitle: string;
  department: string;
  jobCategory: string;
  jobSubcategory: string;
  numberOfPositions: number;
  jobType: string;
  workMode: string;
  location: string;
  experienceMin: number;
  experienceMax: number;
  requiredEducation: string;
  requiredDegree: string;
  requiredSkills: string[];
  skillIds: number[];
  preferredCertifications: string[];
  salaryMin: number;
  salaryMax: number;
  salaryNegotiable: boolean;
  joiningDate: string;
  jobDescription: string;
  responsibilities: string;
  additionalRequirements: string;
  benefits: string;
  priority: string;
  termsAndConditions: string;
  selectedPackage: string;
  proposedCharges: number;
  chargesType: string;
  chargesNotes: string;
  agreedPaymentNote: string;
  paymentStatus: string;
  payments: { amount: number; date: string; method: string; reference: string; notes: string; status?: string }[];
  documentIds: number[];
  termsConditionsIds: number[];
  adminNotes: string;
}

const DEFAULT_FORM: FormData = {
  employerId: 0, leadId: 0, companyName: "", companyAddress: "", contactPerson: "", contactEmail: "", contactPhone: "",
  jobTitle: "", department: "", jobCategory: "", jobSubcategory: "",
  numberOfPositions: 1, jobType: "Full-time", workMode: "On-site", location: "",
  experienceMin: 0, experienceMax: 0, requiredEducation: "", requiredDegree: "",
  requiredSkills: [], skillIds: [], preferredCertifications: [],
  salaryMin: 0, salaryMax: 0, salaryNegotiable: false, joiningDate: "",
  jobDescription: "", responsibilities: "", additionalRequirements: "", benefits: "",
  priority: "normal", termsAndConditions: "", selectedPackage: "", proposedCharges: 0, chargesType: "per_hire",
  chargesNotes: "", agreedPaymentNote: "", paymentStatus: "unpaid", payments: [], documentIds: [], termsConditionsIds: [], adminNotes: "",
};

export default function Requirements() {
  const [view, setView] = useState<"list" | "form" | "detail">("list");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormData>(DEFAULT_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["employer", "requirements", "job", "payment_terms", "terms_conditions", "description"])
  );
  const [certInput, setCertInput] = useState("");

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: employersList } = useQuery({
    queryKey: ["employers-list"],
    queryFn: () => api.getEmployersList(),
  });

  const { data: leadsData } = useQuery({
    queryKey: ["leads-list-all"],
    queryFn: () => api.getLeads({ limit: "500" }),
  });

  const { data: allDocuments = [] } = useQuery({
    queryKey: ["documents-list"],
    queryFn: () => api.getDocuments(),
  });

  const { data: allTCTemplates = [] } = useQuery({
    queryKey: ["terms-conditions"],
    queryFn: () => api.getTermsConditions(),
  });

  const { data: requirementsData, isLoading } = useQuery({
    queryKey: ["requirements", search, statusFilter, priorityFilter, page],
    queryFn: () => api.getRequirements({ search, status: statusFilter, priority: priorityFilter, page: String(page), limit: "15" }),
  });

  const { data: detailData } = useQuery({
    queryKey: ["requirement", viewingId],
    queryFn: () => api.getRequirement(viewingId!),
    enabled: !!viewingId && view === "detail",
  });

  const adminUser = (() => {
    try { return JSON.parse(localStorage.getItem("adminUser") || "{}"); } catch { return {}; }
  })();

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createRequirement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      toast({ title: "Requirement created successfully" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateRequirement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      toast({ title: "Requirement updated successfully" });
      resetForm();
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteRequirement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      toast({ title: "Requirement deleted" });
    },
    onError: (e: any) => toast({ title: "Delete failed", description: e.message, variant: "destructive" }),
  });

  const convertMutation = useMutation({
    mutationFn: (id: number) => api.convertRequirement(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      toast({ title: `Converted to Job #${data.job.id}` });
      if (view === "detail") setView("list");
    },
    onError: (e: any) => toast({ title: "Conversion failed", description: e.message, variant: "destructive" }),
  });

  const statusUpdateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateRequirement(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      queryClient.invalidateQueries({ queryKey: ["requirement"] });
      toast({ title: "Status updated" });
    },
    onError: (e: any) => toast({ title: "Status update failed", description: e.message, variant: "destructive" }),
  });

  const resetForm = () => {
    setForm(DEFAULT_FORM);
    setEditingId(null);
    setView("list");
  };

  const openEdit = (req: any) => {
    setForm({
      employerId: req.employerId || 0,
      leadId: req.leadId || 0,
      companyName: req.companyName || "",
      companyAddress: req.companyAddress || "",
      contactPerson: req.contactPerson || "",
      contactEmail: req.contactEmail || "",
      contactPhone: req.contactPhone || "",
      jobTitle: req.jobTitle || "",
      department: req.department || "",
      jobCategory: req.jobCategory || "",
      jobSubcategory: req.jobSubcategory || "",
      numberOfPositions: req.numberOfPositions || 1,
      jobType: req.jobType || "Full-time",
      workMode: req.workMode || "On-site",
      location: req.location || "",
      experienceMin: req.experienceMin || 0,
      experienceMax: req.experienceMax || 0,
      requiredEducation: req.requiredEducation || "",
      requiredDegree: req.requiredDegree || "",
      requiredSkills: req.requiredSkills || [],
      skillIds: req.skillIds || [],
      preferredCertifications: req.preferredCertifications || [],
      salaryMin: req.salaryMin || 0,
      salaryMax: req.salaryMax || 0,
      salaryNegotiable: req.salaryNegotiable || false,
      joiningDate: req.joiningDate || "",
      jobDescription: req.jobDescription || "",
      responsibilities: req.responsibilities || "",
      additionalRequirements: req.additionalRequirements || "",
      benefits: req.benefits || "",
      priority: req.priority || "normal",
      termsAndConditions: req.termsAndConditions || "",
      selectedPackage: req.selectedPackage || "",
      proposedCharges: Number(req.proposedCharges) || 0,
      chargesType: req.chargesType || "per_hire",
      chargesNotes: req.chargesNotes || "",
      agreedPaymentNote: req.agreedPaymentNote || "",
      paymentStatus: req.paymentStatus || "unpaid",
      payments: req.payments || [],
      documentIds: req.documentIds || [],
      termsConditionsIds: req.termsConditionsIds || [],
      adminNotes: req.adminNotes || "",
    });
    setEditingId(req.id);
    setView("form");
  };

  const handleSubmit = () => {
    if (!form.jobTitle.trim() || !form.companyName.trim()) {
      toast({ title: "Job title and company are required", variant: "destructive" });
      return;
    }
    const payload = { ...form, submittedBy: adminUser?.fullName || "" };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => setForm(f => ({ ...f, [key]: value }));

  const toggleSection = (s: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  };

  const tcToPlainText = (html: string): string =>
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<\/li>/gi, "\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<\/h[1-6]>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const rebuildTCText = (selectedIds: number[]) => {
    const selected = (allTCTemplates as any[]).filter((t: any) => selectedIds.includes(t.id) && t.isActive);
    return selected.map((t: any) => `${t.name}\n\n${tcToPlainText(t.content)}`).join("\n\n─────────────────────\n\n");
  };

  const addCert = () => {
    if (certInput.trim() && !form.preferredCertifications.includes(certInput.trim())) {
      set("preferredCertifications", [...form.preferredCertifications, certInput.trim()]);
      setCertInput("");
    }
  };

  const requirements = requirementsData?.requirements || [];
  const total = requirementsData?.total || 0;
  const totalPages = Math.ceil(total / 15);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (view === "detail" && detailData) {
    return <DetailView data={detailData} onBack={() => { setView("list"); setViewingId(null); }} onEdit={() => openEdit(detailData)} onConvert={() => convertMutation.mutate(detailData.id)} onStatusChange={(status: string) => statusUpdateMutation.mutate({ id: detailData.id, status })} isConverting={convertMutation.isPending} />;
  }

  if (view === "form") {
    return (
      <div className="p-6 max-w-[920px] mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={resetForm} className="shrink-0">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{editingId ? "Edit" : "New"} Proposal / Job Requirement</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Fill in each section below — all fields auto-save when you submit.</p>
          </div>
          <Button onClick={handleSubmit} disabled={isSaving} size="lg" className="gap-2 shrink-0">
            {isSaving ? "Saving..." : editingId ? "Update Requirement" : "Submit Requirement"}
          </Button>
        </div>

        {/* ── STEP 1: EMPLOYER DETAILS ── */}
        <SectionCard step={1} title="Employer Details" subtitle="Who is this proposal for?" icon={Building2} sectionKey="employer" expanded={expandedSections.has("employer")} onToggle={toggleSection}>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium">Select Existing Employer</Label>
                <select
                  value={form.employerId || ""}
                  onChange={e => {
                    const id = parseInt(e.target.value) || 0;
                    set("employerId", id);
                    const emp = employersList?.find((emp: any) => emp.id === id);
                    if (emp) {
                      set("companyName", emp.companyName || "");
                      set("contactPerson", emp.employerName || "");
                      set("contactEmail", emp.email || "");
                      set("contactPhone", emp.phone || "");
                    }
                  }}
                  className="w-full border rounded-lg px-4 h-11 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
                >
                  <option value="">— Select employer or enter details below —</option>
                  {employersList?.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>{emp.id} | {emp.companyName} — {emp.employerName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium">Link to a Lead <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <select
                  value={form.leadId || ""}
                  onChange={e => {
                    const id = parseInt(e.target.value) || 0;
                    set("leadId", id);
                    const lead = leadsData?.leads?.find((l: any) => l.id === id);
                    if (lead) {
                      if (!form.companyName && lead.companyName) set("companyName", lead.companyName);
                      if (!form.companyAddress && lead.companyAddress) set("companyAddress", lead.companyAddress);
                      if (!form.contactPerson && lead.name) set("contactPerson", lead.name);
                      if (!form.contactEmail && lead.email) set("contactEmail", lead.email);
                      if (!form.contactPhone && lead.phone) set("contactPhone", lead.phone);
                    }
                  }}
                  className="w-full border rounded-lg px-4 h-11 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
                >
                  <option value="">— Select lead to auto-fill contact info —</option>
                  {leadsData?.leads?.map((lead: any) => (
                    <option key={lead.id} value={lead.id}>GH-Lead-{String(lead.id).padStart(4, "0")} | {lead.name}{lead.companyName ? ` — ${lead.companyName}` : ""}</option>
                  ))}
                </select>
              </div>
            </div>

            <Separator />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company Information</p>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Company Name <span className="text-destructive">*</span></Label>
                <Input className="h-11" value={form.companyName} onChange={e => set("companyName", e.target.value)} placeholder="e.g. TechCorp Pvt. Ltd." />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Contact Person</Label>
                <Input className="h-11" value={form.contactPerson} onChange={e => set("contactPerson", e.target.value)} placeholder="Name of point of contact" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Contact Email</Label>
                <Input className="h-11" type="email" value={form.contactEmail} onChange={e => set("contactEmail", e.target.value)} placeholder="contact@company.com" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Contact Phone</Label>
                <Input className="h-11" value={form.contactPhone} onChange={e => set("contactPhone", e.target.value)} placeholder="+92 300 1234567" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium">Office Address</Label>
                <Textarea value={form.companyAddress} onChange={e => set("companyAddress", e.target.value)} placeholder="Full office address — displayed on the printed proposal" rows={4} />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── STEP 2: CANDIDATE REQUIREMENTS ── */}
        <SectionCard step={2} title="Candidate Requirements" subtitle="What qualifications is the employer looking for?" icon={GraduationCap} sectionKey="requirements" expanded={expandedSections.has("requirements")} onToggle={toggleSection}>
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Experience Min (years)</Label>
                <Input className="h-11" type="number" min={0} value={form.experienceMin || ""} onChange={e => set("experienceMin", parseInt(e.target.value) || 0)} placeholder="e.g. 2" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Experience Max (years)</Label>
                <Input className="h-11" type="number" min={0} value={form.experienceMax || ""} onChange={e => set("experienceMax", parseInt(e.target.value) || 0)} placeholder="e.g. 5" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Minimum Education</Label>
                <Select value={form.requiredEducation} onValueChange={v => set("requiredEducation", v)}>
                  <SelectTrigger className="h-11"><SelectValue placeholder="Select education level" /></SelectTrigger>
                  <SelectContent>{EDUCATION_LEVELS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Specific Degree / Field</Label>
                <Input className="h-11" value={form.requiredDegree} onChange={e => set("requiredDegree", e.target.value)} placeholder="e.g. BS Computer Science" />
              </div>
            </div>

            <Separator />
            <div className="space-y-2">
              <Label className="text-sm font-medium">Required Skills</Label>
              <SkillCategoryPicker
                selectedSkillIds={form.skillIds}
                onChangeIds={ids => set("skillIds", ids)}
                selectedSkills={form.requiredSkills}
                onChange={skills => set("requiredSkills", skills)}
              />
            </div>

            <Separator />
            <div className="space-y-2">
              <Label className="text-sm font-medium">Preferred Certifications</Label>
              <p className="text-xs text-muted-foreground">Type a certification name and press Enter or click Add.</p>
              <div className="flex gap-2">
                <Input className="h-11 flex-1" value={certInput} onChange={e => setCertInput(e.target.value)} placeholder="e.g. PMP, AWS Solutions Architect" onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCert())} />
                <Button type="button" variant="outline" onClick={addCert} className="h-11 px-4">Add</Button>
              </div>
              {form.preferredCertifications.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {form.preferredCertifications.map((c, i) => (
                    <Badge key={i} variant="secondary" className="gap-1.5 pr-1.5 py-1 text-sm">
                      {c}
                      <button type="button" onClick={() => set("preferredCertifications", form.preferredCertifications.filter((_, idx) => idx !== i))} className="hover:text-destructive ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SectionCard>

        {/* ── STEP 3: JOB DETAILS ── */}
        <SectionCard step={3} title="Job Details" subtitle="Position specifics and work arrangement" icon={Briefcase} sectionKey="job" expanded={expandedSections.has("job")} onToggle={toggleSection}>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium">Job Title <span className="text-destructive">*</span></Label>
                <Input className="h-11 text-base" value={form.jobTitle} onChange={e => set("jobTitle", e.target.value)} placeholder="e.g. Senior React Developer" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Department</Label>
                <Input className="h-11" value={form.department} onChange={e => set("department", e.target.value)} placeholder="e.g. Engineering" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Number of Positions</Label>
                <Input className="h-11" type="number" min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", parseInt(e.target.value) || 1)} />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Job Category</Label>
                <Select value={form.jobCategory} onValueChange={v => { set("jobCategory", v); set("jobSubcategory", ""); }}>
                  <SelectTrigger className="h-11"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{Object.keys(CATEGORIES).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {form.jobCategory && CATEGORIES[form.jobCategory]?.length > 1 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Subcategory</Label>
                  <Select value={form.jobSubcategory} onValueChange={v => set("jobSubcategory", v)}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select subcategory" /></SelectTrigger>
                    <SelectContent>{CATEGORIES[form.jobCategory].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Job Type</Label>
                <Select value={form.jobType} onValueChange={v => set("jobType", v)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>{JOB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Work Mode</Label>
                <Select value={form.workMode} onValueChange={v => set("workMode", v)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>{WORK_MODES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {(form.workMode === "On-site" || form.workMode === "Hybrid") && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Job Location</Label>
                  <Input className="h-11" value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. Islamabad, Pakistan" />
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Priority</Label>
                <Select value={form.priority} onValueChange={v => set("priority", v)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>{PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <Separator />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Job Description</p>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Role Overview</Label>
                <Textarea value={form.jobDescription} onChange={e => set("jobDescription", e.target.value)} placeholder="Describe the role and day-to-day responsibilities..." rows={8} />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Key Responsibilities</Label>
                <Textarea value={form.responsibilities} onChange={e => set("responsibilities", e.target.value)} placeholder="List the main duties and responsibilities..." rows={6} />
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Additional Requirements</Label>
                  <Textarea value={form.additionalRequirements} onChange={e => set("additionalRequirements", e.target.value)} placeholder="Any other specific requirements..." rows={5} />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Benefits Offered</Label>
                  <Textarea value={form.benefits} onChange={e => set("benefits", e.target.value)} placeholder="Medical, transport, performance bonuses..." rows={5} />
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── STEP 4: PAYMENT TERMS ── */}
        <SectionCard step={4} title="Payment Terms" subtitle="Salary range, recruitment fee, and payment tracking" icon={CreditCard} sectionKey="payment_terms" expanded={expandedSections.has("payment_terms")} onToggle={toggleSection}>
          <div className="space-y-6">

            {/* A: Candidate Salary */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Candidate Salary</p>
              <div className="grid sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Minimum (PKR)</Label>
                  <Input className="h-11" type="number" min={0} value={form.salaryMin || ""} onChange={e => set("salaryMin", parseInt(e.target.value) || 0)} placeholder="e.g. 100,000" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Maximum (PKR)</Label>
                  <Input className="h-11" type="number" min={0} value={form.salaryMax || ""} onChange={e => set("salaryMax", parseInt(e.target.value) || 0)} placeholder="e.g. 200,000" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Expected Joining Date</Label>
                  <Input className="h-11" type="date" value={form.joiningDate} onChange={e => set("joiningDate", e.target.value)} />
                </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-3">
                <input type="checkbox" checked={form.salaryNegotiable} onChange={e => set("salaryNegotiable", e.target.checked)} id="salaryNeg" className="w-4 h-4 rounded accent-primary" />
                <Label htmlFor="salaryNeg" className="cursor-pointer text-sm font-medium">Salary is negotiable</Label>
                <span className="text-xs text-muted-foreground ml-1">— This will be noted on the proposal</span>
              </div>
            </div>

            <Separator />

            {/* B: Our Recruitment Fee */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Our Recruitment Fee</p>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Hiring Package</Label>
                <Select value={form.selectedPackage || "none"} onValueChange={v => set("selectedPackage", v === "none" ? "" : v)}>
                  <SelectTrigger className="h-11"><SelectValue placeholder="Select a hiring package" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No package — I'll enter charges manually</SelectItem>
                    <SelectItem value="starter">Starter Plan — PKR 10,000 (Fixed fee)</SelectItem>
                    <SelectItem value="professional">Professional Plan — 50% of first month salary</SelectItem>
                    <SelectItem value="premium">Premium Plan — 100% of first month salary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.selectedPackage && form.salaryMin > 0 && form.salaryMax > 0 && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">Estimated Recruitment Fee</p>
                  <p className="text-primary font-bold text-2xl">
                    {form.selectedPackage === "starter" ? "PKR 10,000" :
                     form.selectedPackage === "professional" ? `PKR ${Math.round(form.salaryMin * 0.5).toLocaleString()} – ${Math.round(form.salaryMax * 0.5).toLocaleString()}` :
                     `PKR ${form.salaryMin.toLocaleString()} – ${form.salaryMax.toLocaleString()}`}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {form.selectedPackage === "starter" ? "Fixed price regardless of salary" :
                     form.selectedPackage === "professional" ? "50% of the candidate's final monthly salary" :
                     "100% of the candidate's final monthly salary"}
                  </p>
                </div>
              )}
              <div className="grid sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Charge Type</Label>
                  <Select value={form.chargesType} onValueChange={v => set("chargesType", v)}>
                    <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>{CHARGES_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{form.chargesType === "percentage" ? "Rate (%)" : "Amount (PKR)"}</Label>
                  <Input className="h-11" type="number" min={0} step={form.chargesType === "percentage" ? "0.01" : "1"} value={form.proposedCharges || ""} onChange={e => set("proposedCharges", parseFloat(e.target.value) || 0)} placeholder={form.chargesType === "percentage" ? "e.g. 8.33" : "e.g. 50,000"} />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Payment Notes</Label>
                  <Input className="h-11" value={form.chargesNotes} onChange={e => set("chargesNotes", e.target.value)} placeholder="e.g. Payable on joining" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Agreed Payment Note</Label>
                <p className="text-xs text-muted-foreground">Write a note summarising the agreed payment terms. This will appear on the public proposal and PDF.</p>
                <Textarea
                  rows={4}
                  value={form.agreedPaymentNote}
                  onChange={e => set("agreedPaymentNote", e.target.value)}
                  placeholder="e.g. As per mutual agreement, the recruitment fee of PKR 80,000 (per hire) is payable within 30 days of the candidate joining date. A 90-day replacement guarantee applies."
                  className="text-sm"
                />
              </div>
            </div>

            <Separator />

            {/* C: Payment Received */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Payments Received</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Track actual payments received from the employer</p>
                </div>
                <div className="flex items-center gap-3">
                  <Select value={form.paymentStatus} onValueChange={v => set("paymentStatus", v)}>
                    <SelectTrigger className="h-9 w-40 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>{PAYMENT_STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5" onClick={() => set("payments", [...form.payments, { amount: 0, date: new Date().toISOString().split("T")[0], method: "bank_transfer", reference: "", notes: "", status: "received" }])}>
                    <Plus className="w-3.5 h-3.5" /> Add Payment
                  </Button>
                </div>
              </div>
              {form.payments.length > 0 && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5 flex items-center justify-between">
                  <span className="text-sm text-slate-600">Total Received</span>
                  <span className="text-base font-bold text-primary">PKR {form.payments.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}</span>
                </div>
              )}
              {form.payments.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-xl py-8 text-center">
                  <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No payments recorded yet</p>
                  <p className="text-xs text-slate-300 mt-1">Click "Add Payment" above to log a received payment</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {form.payments.map((p, i) => (
                    <div key={i} className="border rounded-xl p-4 space-y-4 bg-slate-50/60 relative">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Payment #{i + 1}</span>
                        <button type="button" className="text-slate-400 hover:text-red-500 transition-colors" onClick={() => set("payments", form.payments.filter((_, idx) => idx !== i))}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Amount (PKR)</label>
                          <Input className="h-10" type="number" min={0} value={p.amount || ""} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], amount: parseInt(e.target.value) || 0 }; set("payments", u); }} placeholder="e.g. 25,000" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Date Received</label>
                          <Input className="h-10" type="date" value={p.date} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], date: e.target.value }; set("payments", u); }} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Payment Status</label>
                          <select value={p.status || "received"} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], status: e.target.value }; set("payments", u); }} className="w-full border rounded-md px-3 h-10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20">
                            <option value="received">Received</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Payment Method</label>
                          <select value={p.method} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], method: e.target.value }; set("payments", u); }} className="w-full border rounded-md px-3 h-10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20">
                            <option value="bank_transfer">Bank Transfer</option>
                            <option value="cheque">Cheque</option>
                            <option value="cash">Cash</option>
                            <option value="online">Online Payment</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Reference / Receipt No.</label>
                          <Input className="h-10" value={p.reference} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], reference: e.target.value }; set("payments", u); }} placeholder="Transaction or receipt number" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-500 font-medium">Notes</label>
                          <Input className="h-10" value={p.notes} onChange={e => { const u = [...form.payments]; u[i] = { ...u[i], notes: e.target.value }; set("payments", u); }} placeholder="Any notes about this payment" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SectionCard>

        {/* ── STEP 5: TERMS & CONDITIONS ── */}
        <SectionCard step={5} title="Terms & Conditions" subtitle="Select templates and add any additional terms" icon={Shield} sectionKey="terms_conditions" expanded={expandedSections.has("terms_conditions")} onToggle={toggleSection}>
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">T&amp;C Templates</Label>
                {form.termsConditionsIds.length > 0 && (
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">{form.termsConditionsIds.length} selected</span>
                )}
              </div>
              {allTCTemplates.filter((t: any) => t.isActive).length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-xl py-6 text-center">
                  <Shield className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No T&amp;C templates created yet</p>
                  <p className="text-xs text-slate-300 mt-0.5">Go to Settings → T&amp;C Templates to create reusable templates</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto border rounded-xl p-3 bg-slate-50/50">
                  {allTCTemplates.filter((t: any) => t.isActive).map((tc: any) => {
                    const isChecked = form.termsConditionsIds.includes(tc.id);
                    return (
                      <label key={tc.id} className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg transition-colors ${isChecked ? "bg-primary/5 border border-primary/20" : "hover:bg-white border border-transparent"}`}>
                        <input type="checkbox" checked={isChecked} onChange={() => {
                          const newIds = isChecked
                            ? form.termsConditionsIds.filter((id: number) => id !== tc.id)
                            : [...form.termsConditionsIds, tc.id];
                          setForm(f => ({ ...f, termsConditionsIds: newIds, termsAndConditions: rebuildTCText(newIds) }));
                        }} className="mt-0.5 w-4 h-4 rounded accent-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800">{tc.name}</p>
                          {tc.description && <p className="text-xs text-muted-foreground">{tc.description}</p>}
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{tc.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().substring(0, 120)}…</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Additional Terms <span className="text-muted-foreground font-normal">(free text)</span></Label>
              <Textarea value={form.termsAndConditions} onChange={e => set("termsAndConditions", e.target.value)} placeholder="Add any extra terms or conditions specific to this proposal…" rows={9} />
            </div>
            {allDocuments.filter((d: any) => d.isActive).length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Attach Policy Documents</Label>
                    {form.documentIds.length > 0 && (
                      <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">{form.documentIds.length} attached</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">Select documents to include with the printed proposal.</p>
                  <div className="space-y-2 max-h-52 overflow-y-auto border rounded-xl p-3 bg-slate-50/50">
                    {allDocuments.filter((d: any) => d.isActive).map((doc: any) => {
                      const isChecked = form.documentIds.includes(doc.id);
                      return (
                        <label key={doc.id} className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg transition-colors ${isChecked ? "bg-primary/5 border border-primary/20" : "hover:bg-white border border-transparent"}`}>
                          <input type="checkbox" checked={isChecked} onChange={() => {
                            set("documentIds", isChecked ? form.documentIds.filter((id: number) => id !== doc.id) : [...form.documentIds, doc.id]);
                          }} className="mt-0.5 w-4 h-4 rounded accent-primary" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800">{doc.title}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{doc.content.substring(0, 100)}…</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 flex-shrink-0">{doc.category}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </SectionCard>

        {/* ── INTERNAL NOTES ── */}
        <SectionCard title="Admin Notes" subtitle="Internal notes — not visible on the proposal" icon={FileText} sectionKey="description" expanded={expandedSections.has("description")} onToggle={toggleSection}>
          <div className="space-y-2">
            <Textarea value={form.adminNotes} onChange={e => set("adminNotes", e.target.value)} placeholder="Add any internal notes, reminders, or context about this requirement…" rows={6} />
          </div>
        </SectionCard>

        <div className="flex items-center justify-between pt-2 pb-6">
          <Button variant="outline" size="lg" onClick={resetForm}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSaving} size="lg" className="gap-2 min-w-[180px]">
            {isSaving ? "Saving…" : editingId ? "Update Requirement" : "Submit Requirement"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5 max-w-[1400px]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Job Requirements</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Collect and manage employer job requirements</p>
        </div>
        <Button onClick={() => { setForm(DEFAULT_FORM); setEditingId(null); setView("form"); }} className="gap-2">
          <Plus className="w-4 h-4" /> New Requirement
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by title, company, or contact..." className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={v => { setPriorityFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[130px]"><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            {PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase">Job Title</th>
                <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Company</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Positions</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Type</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Priority</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Status</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Date</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="p-12 text-center"><div className="animate-pulse text-sm text-muted-foreground">Loading...</div></td></tr>
              ) : requirements.length === 0 ? (
                <tr><td colSpan={8} className="p-12 text-center text-sm text-muted-foreground">No requirements found. Create one to get started.</td></tr>
              ) : requirements.map((r: any) => (
                <tr key={r.id} className="border-b hover:bg-muted/20 transition-colors cursor-pointer" onClick={() => { setViewingId(r.id); setView("detail"); }}>
                  <td className="p-3">
                    <div>
                      <p className="text-sm font-medium">{r.jobTitle}</p>
                      {r.department && <p className="text-xs text-muted-foreground">{r.department}</p>}
                    </div>
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <p className="text-sm">{r.companyName}</p>
                    {r.contactPerson && <p className="text-xs text-muted-foreground">{r.contactPerson}</p>}
                  </td>
                  <td className="p-3 text-center hidden lg:table-cell"><span className="text-sm">{r.numberOfPositions}</span></td>
                  <td className="p-3 text-center hidden lg:table-cell"><span className="text-xs text-muted-foreground">{r.jobType}</span></td>
                  <td className="p-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${PRIORITIES.find(p => p.value === r.priority)?.color || "bg-slate-100 text-slate-600"}`}>
                      {PRIORITIES.find(p => p.value === r.priority)?.label || r.priority}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUSES.find(s => s.value === r.status)?.color || "bg-slate-100 text-slate-600"}`}>
                      {STATUSES.find(s => s.value === r.status)?.label || r.status}
                    </span>
                  </td>
                  <td className="p-3 text-center hidden md:table-cell"><span className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span></td>
                  <td className="p-3 text-center" onClick={e => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setViewingId(r.id); setView("detail"); }}><Eye className="w-3.5 h-3.5 mr-2" /> View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(r)}><Edit className="w-3.5 h-3.5 mr-2" /> Edit</DropdownMenuItem>
                        {r.status !== "converted" && (
                          <DropdownMenuItem onClick={() => convertMutation.mutate(r.id)}><ArrowRight className="w-3.5 h-3.5 mr-2" /> Convert to Job</DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(r.id)}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Showing {(page - 1) * 15 + 1}-{Math.min(page * 15, total)} of {total}</span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeftIcon className="w-4 h-4" /></Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRightIcon className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailView({ data, onBack, onEdit, onConvert, onStatusChange, isConverting }: {
  data: any; onBack: () => void; onEdit: () => void; onConvert: () => void; onStatusChange: (s: string) => void; isConverting: boolean;
}) {
  const STATUSES_MAP: Record<string, { label: string; color: string }> = {
    submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
    in_review: { label: "In Review", color: "bg-amber-100 text-amber-700" },
    approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700" },
    converted: { label: "Converted", color: "bg-green-100 text-green-800" },
    rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
    on_hold: { label: "On Hold", color: "bg-slate-100 text-slate-600" },
  };
  const PRIORITY_MAP: Record<string, { label: string; color: string }> = {
    low: { label: "Low", color: "bg-slate-100 text-slate-600" },
    normal: { label: "Normal", color: "bg-blue-100 text-blue-700" },
    high: { label: "High", color: "bg-orange-100 text-orange-700" },
    urgent: { label: "Urgent", color: "bg-red-100 text-red-700" },
  };

  const InfoRow = ({ icon: Icon, label, value }: { icon: any; label: string; value: any }) => {
    if (!value) return null;
    return (
      <div className="flex items-start gap-3 py-1.5">
        <Icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        <span className="text-xs text-muted-foreground min-w-[100px]">{label}</span>
        <span className="text-sm">{value}</span>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-[1000px] mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}><ChevronLeft className="w-4 h-4" /></Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-lg font-bold">{data.jobTitle}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUSES_MAP[data.status]?.color || "bg-slate-100"}`}>
              {STATUSES_MAP[data.status]?.label || data.status}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${PRIORITY_MAP[data.priority]?.color || ""}`}>
              {PRIORITY_MAP[data.priority]?.label || data.priority}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{data.companyName} &middot; Req #{data.id}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            const base = window.location.origin.replace(/\/admin\/?.*$/, "");
            navigator.clipboard.writeText(`${base}/proposal/${data.id}`);
            (window as any).__proposalCopied = true;
            alert("Proposal link copied!");
          }} className="gap-1.5"><Copy className="w-3.5 h-3.5" /> Copy Link</Button>
          <Button variant="outline" size="sm" onClick={() => {
            const base = window.location.origin.replace(/\/admin\/?.*$/, "");
            window.open(`${base}/proposal/${data.id}`, "_blank");
          }} className="gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> View Proposal</Button>
          <Button variant="outline" size="sm" onClick={onEdit} className="gap-1.5"><Edit className="w-3.5 h-3.5" /> Edit</Button>
          {data.status !== "converted" && (
            <Button size="sm" onClick={onConvert} disabled={isConverting} className="gap-1.5"><ArrowRight className="w-3.5 h-3.5" /> {isConverting ? "Converting..." : "Convert to Job"}</Button>
          )}
        </div>
      </div>

      {data.convertedJobId && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
          <AlertCircle className="w-4 h-4" />
          Converted to <Link href={`/jobs/${data.convertedJobId}`}><span className="font-medium hover:underline cursor-pointer ml-1">Job #{data.convertedJobId}</span></Link>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {Object.entries(STATUSES_MAP).map(([val, { label }]) => (
          <button
            key={val}
            onClick={() => onStatusChange(val)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
              data.status === val
                ? `${STATUSES_MAP[val].color} border-current shadow-sm`
                : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <JobStageSelector requirementId={data.id} currentStage={data.jobStage || "requirement"} />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardContent className="p-5 space-y-1">
            <h3 className="text-sm font-semibold mb-2">Employer & Contact</h3>
            <InfoRow icon={Building2} label="Company" value={data.companyName} />
            <InfoRow icon={User} label="Contact" value={data.contactPerson} />
            <InfoRow icon={FileText} label="Email" value={data.contactEmail} />
            <InfoRow icon={FileText} label="Phone" value={data.contactPhone} />
            <InfoRow icon={MapPin} label="Address" value={data.companyAddress} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-1">
            <h3 className="text-sm font-semibold mb-2">Job Details</h3>
            <InfoRow icon={Briefcase} label="Type" value={data.jobType} />
            <InfoRow icon={MapPin} label="Work Mode" value={data.workMode} />
            <InfoRow icon={MapPin} label="Location" value={data.location} />
            <InfoRow icon={Briefcase} label="Department" value={data.department} />
            <InfoRow icon={FileText} label="Category" value={data.jobCategory ? `${data.jobCategory}${data.jobSubcategory ? " > " + data.jobSubcategory : ""}` : null} />
            <InfoRow icon={User} label="Positions" value={data.numberOfPositions} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-1">
            <h3 className="text-sm font-semibold mb-2">Requirements</h3>
            <InfoRow icon={GraduationCap} label="Education" value={data.requiredEducation} />
            <InfoRow icon={GraduationCap} label="Degree" value={data.requiredDegree} />
            <InfoRow icon={Briefcase} label="Experience" value={(data.experienceMin || data.experienceMax) ? `${data.experienceMin || 0} - ${data.experienceMax || "?"} years` : null} />
            {data.requiredSkills?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs text-muted-foreground mb-1.5">Required Skills</p>
                <div className="flex flex-wrap gap-1.5">{data.requiredSkills.map((s: string, i: number) => <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>)}</div>
              </div>
            )}
            {data.preferredCertifications?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs text-muted-foreground mb-1.5">Certifications</p>
                <div className="flex flex-wrap gap-1.5">{data.preferredCertifications.map((c: string, i: number) => <Badge key={i} variant="outline" className="text-xs">{c}</Badge>)}</div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-1">
            <h3 className="text-sm font-semibold mb-2">Compensation</h3>
            <InfoRow icon={DollarSign} label="Salary Range" value={(data.salaryMin || data.salaryMax) ? `PKR ${(data.salaryMin || 0).toLocaleString()} - ${(data.salaryMax || 0).toLocaleString()}` : null} />
            <InfoRow icon={DollarSign} label="Negotiable" value={data.salaryNegotiable ? "Yes" : "No"} />
            <InfoRow icon={Calendar} label="Joining Date" value={data.joiningDate} />
          </CardContent>
        </Card>
      </div>

      {(data.termsAndConditions || data.proposedCharges || data.chargesNotes || data.selectedPackage) && (
        <Card>
          <CardContent className="p-5 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Terms & Charges</h3>
            {data.selectedPackage && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Selected Package</p>
                <p className="text-sm font-semibold">
                  {data.selectedPackage === "starter" ? "Starter Hiring Plan — PKR 10,000" :
                   data.selectedPackage === "professional" ? "Professional Hiring Plan — Half Salary" :
                   data.selectedPackage === "premium" ? "Premium Hiring Plan — Full Salary" : data.selectedPackage}
                </p>
                {(data.salaryMin > 0 && data.salaryMax > 0) && data.selectedPackage !== "starter" && (
                  <p className="text-xs text-primary font-semibold mt-1">
                    Est. Fee: PKR {data.selectedPackage === "professional"
                      ? `${Math.round(data.salaryMin * 0.5).toLocaleString()} – ${Math.round(data.salaryMax * 0.5).toLocaleString()}`
                      : `${Number(data.salaryMin).toLocaleString()} – ${Number(data.salaryMax).toLocaleString()}`}
                  </p>
                )}
              </div>
            )}
            {data.termsConditions && data.termsConditions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-1">Attached T&amp;C Templates</p>
                {data.termsConditions.map((tc: any) => (
                  <div key={tc.id} className="bg-slate-50 border rounded-lg p-3">
                    <p className="text-xs font-semibold text-slate-700 mb-1">{tc.name}</p>
                    <div className="prose prose-xs max-w-none text-xs text-slate-600 line-clamp-4" dangerouslySetInnerHTML={{ __html: tc.content }} />
                  </div>
                ))}
              </div>
            )}
            {data.termsAndConditions && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Additional Terms &amp; Conditions</p>
                <p className="text-sm whitespace-pre-wrap">{data.termsAndConditions}</p>
              </div>
            )}
            {(Number(data.proposedCharges) > 0 || data.chargesNotes) && (
              <div className="flex flex-wrap gap-4 pt-1">
                {Number(data.proposedCharges) > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground">Charges</p>
                    <p className="text-sm font-semibold">
                      {data.chargesType === "percentage" ? `${data.proposedCharges}%` : `PKR ${Number(data.proposedCharges)?.toLocaleString()}`}
                      <span className="text-xs text-muted-foreground ml-1">({CHARGES_TYPES.find((t: any) => t.value === data.chargesType)?.label || data.chargesType})</span>
                    </p>
                  </div>
                )}
                {data.chargesNotes && (
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-xs text-muted-foreground">Notes</p>
                    <p className="text-sm">{data.chargesNotes}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className={data.paymentStatus === "paid" ? "border-green-200 bg-green-50/30" : data.paymentStatus === "partial" ? "border-amber-200 bg-amber-50/30" : ""}>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" /> Payment Status</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${PAYMENT_STATUSES.find((s: any) => s.value === data.paymentStatus)?.color || "bg-slate-100 text-slate-600"}`}>
              {PAYMENT_STATUSES.find((s: any) => s.value === data.paymentStatus)?.label || data.paymentStatus || "Unpaid"}
            </span>
          </div>
          {data.payments && data.payments.length > 0 ? (
            <>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Amount</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Method</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Reference</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.payments.map((p: any, i: number) => (
                      <tr key={i}>
                        <td className="px-3 py-2 text-xs">{p.date}</td>
                        <td className="px-3 py-2 text-xs text-right font-medium">PKR {(p.amount || 0).toLocaleString()}</td>
                        <td className="px-3 py-2 text-xs capitalize">{(p.method || "").replace("_", " ")}</td>
                        <td className="px-3 py-2 text-xs text-muted-foreground">{p.reference || "—"}</td>
                        <td className="px-3 py-2 text-xs text-muted-foreground">{p.notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50">
                    <tr>
                      <td className="px-3 py-2 text-xs font-semibold">Total</td>
                      <td className="px-3 py-2 text-xs text-right font-bold">PKR {data.payments.reduce((s: number, p: any) => s + (p.amount || 0), 0).toLocaleString()}</td>
                      <td colSpan={3}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">No payments recorded.</p>
          )}
        </CardContent>
      </Card>

      {(data.jobDescription || data.responsibilities || data.additionalRequirements || data.benefits) && (
        <Card>
          <CardContent className="p-5 space-y-4">
            {data.jobDescription && (<div><h3 className="text-sm font-semibold mb-1">Job Description</h3><p className="text-sm text-muted-foreground whitespace-pre-wrap">{data.jobDescription}</p></div>)}
            {data.responsibilities && (<div><h3 className="text-sm font-semibold mb-1">Responsibilities</h3><p className="text-sm text-muted-foreground whitespace-pre-wrap">{data.responsibilities}</p></div>)}
            {data.additionalRequirements && (<div><h3 className="text-sm font-semibold mb-1">Additional Requirements</h3><p className="text-sm text-muted-foreground whitespace-pre-wrap">{data.additionalRequirements}</p></div>)}
            {data.benefits && (<div><h3 className="text-sm font-semibold mb-1">Benefits</h3><p className="text-sm text-muted-foreground whitespace-pre-wrap">{data.benefits}</p></div>)}
          </CardContent>
        </Card>
      )}

      {data.adminNotes && (
        <Card className="border-amber-200 bg-amber-50/30">
          <CardContent className="p-5">
            <h3 className="text-sm font-semibold mb-1">Admin Notes</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{data.adminNotes}</p>
          </CardContent>
        </Card>
      )}

      <CommentsModeration requirementId={data.id} />

      <div className="text-xs text-muted-foreground flex gap-4">
        <span>Created: {new Date(data.createdAt).toLocaleString()}</span>
        {data.submittedBy && <span>By: {data.submittedBy}</span>}
        <span>Updated: {new Date(data.updatedAt).toLocaleString()}</span>
      </div>
    </div>
  );
}

const JOB_STAGES = [
  { id: "requirement", label: "Requirement Gathering", color: "bg-blue-100 text-blue-700" },
  { id: "sourcing", label: "Candidate Sourcing", color: "bg-indigo-100 text-indigo-700" },
  { id: "screening", label: "Screening", color: "bg-purple-100 text-purple-700" },
  { id: "shortlisted", label: "Shortlisted", color: "bg-cyan-100 text-cyan-700" },
  { id: "interview_scheduled", label: "Interview Scheduled", color: "bg-amber-100 text-amber-700" },
  { id: "interview_completed", label: "Interview Completed", color: "bg-orange-100 text-orange-700" },
  { id: "evaluation", label: "Evaluation", color: "bg-rose-100 text-rose-700" },
  { id: "offered", label: "Offered", color: "bg-emerald-100 text-emerald-700" },
  { id: "hired", label: "Hired", color: "bg-green-100 text-green-700" },
  { id: "closed", label: "Closed", color: "bg-slate-100 text-slate-700" },
];

function JobStageSelector({ requirementId, currentStage }: { requirementId: number; currentStage: string }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateStage = useMutation({
    mutationFn: async (stage: string) => api.updateRequirement(requirementId, { jobStage: stage }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirement", requirementId] });
      queryClient.invalidateQueries({ queryKey: ["requirements"] });
      toast({ title: "Job stage updated" });
    },
  });

  const currentIdx = JOB_STAGES.findIndex(s => s.id === currentStage);

  return (
    <Card>
      <CardContent className="p-5">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" /> Job Stage
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {JOB_STAGES.map((stage, idx) => {
            const isActive = stage.id === currentStage;
            const isPast = currentIdx > idx;
            return (
              <div key={stage.id} className="flex items-center gap-1">
                <button
                  onClick={() => updateStage.mutate(stage.id)}
                  disabled={updateStage.isPending}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    isActive
                      ? `${stage.color} border-current shadow-sm ring-2 ring-primary/20`
                      : isPast
                        ? "bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                        : "bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-600"
                  }`}
                >
                  {isPast && <Check className="w-3 h-3 inline mr-1" />}
                  {stage.label}
                </button>
                {idx < JOB_STAGES.length - 1 && <span className="text-slate-300 text-xs">→</span>}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function CommentsModeration({ requirementId }: { requirementId: number }) {
  const queryClient = useQueryClient();
  const { data: comments = [] } = useQuery({
    queryKey: ["requirement-comments", requirementId],
    queryFn: async () => {
      const res = await api.getRequirementComments(requirementId);
      return res;
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return api.updateCommentStatus(id, status);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requirement-comments", requirementId] }),
  });

  const deleteComment = useMutation({
    mutationFn: async (id: number) => api.deleteComment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requirement-comments", requirementId] }),
  });

  const STATUS_COLORS: Record<string, string> = {
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    spam: "bg-slate-100 text-slate-500",
  };

  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" /> Proposal Comments ({comments.length})
        </h3>
        {comments.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-3">No comments on this proposal yet.</p>
        ) : (
          <div className="space-y-2">
            {comments.map((c: any) => (
              <div key={c.id} className="flex items-start gap-3 border rounded-lg p-3 hover:bg-muted/20 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{c.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[c.status] || ""}`}>{c.status}</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{c.comment}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {c.status !== "approved" && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => updateStatus.mutate({ id: c.id, status: "approved" })} title="Approve">
                      <Check className="w-3.5 h-3.5 text-green-600" />
                    </Button>
                  )}
                  {c.status !== "rejected" && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => updateStatus.mutate({ id: c.id, status: "rejected" })} title="Reject">
                      <X className="w-3.5 h-3.5 text-red-500" />
                    </Button>
                  )}
                  {c.status !== "spam" && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => updateStatus.mutate({ id: c.id, status: "spam" })} title="Mark as spam">
                      <Shield className="w-3.5 h-3.5 text-slate-400" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => deleteComment.mutate(c.id)} title="Delete">
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SectionCard({ step, title, subtitle, icon: Icon, sectionKey, expanded, onToggle, children }: {
  step?: number; title: string; subtitle?: string; icon: any; sectionKey: string; expanded: boolean; onToggle: (s: string) => void; children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden shadow-sm">
      <button
        type="button"
        className="w-full flex items-center gap-4 px-6 py-5 hover:bg-muted/20 transition-colors text-left"
        onClick={() => onToggle(sectionKey)}
      >
        {step != null ? (
          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">
            {step}
          </span>
        ) : (
          <Icon className="w-5 h-5 text-primary flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {step != null && <Icon className="w-4 h-4 text-primary" />}
            <span className="text-sm font-semibold text-slate-800">{title}</span>
          </div>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {expanded
          ? <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          : <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
      </button>
      {expanded && (
        <CardContent className="px-6 pb-7 pt-0">
          <Separator className="mb-6" />
          {children}
        </CardContent>
      )}
    </Card>
  );
}
