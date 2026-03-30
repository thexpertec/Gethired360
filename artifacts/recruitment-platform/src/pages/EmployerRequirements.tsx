import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, ArrowLeft, Briefcase, MapPin, Users, GraduationCap,
  FileText, Loader2, CheckCircle, Plus, X, ChevronDown, ChevronRight,
  DollarSign, Eye, Pencil, Clock, Search, Award,
} from "lucide-react";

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

const STATUSES: Record<string, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  in_review: { label: "In Review", color: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700" },
  converted: { label: "Converted to Job", color: "bg-green-100 text-green-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
  on_hold: { label: "On Hold", color: "bg-slate-100 text-slate-600" },
};

const DEFAULT_FORM = {
  companyName: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
  jobTitle: "",
  department: "",
  jobCategory: "",
  jobSubcategory: "",
  numberOfPositions: 1,
  jobType: "Full-time",
  workMode: "On-site",
  location: "",
  experienceMin: 0,
  experienceMax: 0,
  requiredEducation: "",
  requiredDegree: "",
  requiredSkills: [] as string[],
  skillIds: [] as number[],
  preferredCertifications: [] as string[],
  salaryMin: 0,
  salaryMax: 0,
  salaryNegotiable: false,
  joiningDate: "",
  jobDescription: "",
  responsibilities: "",
  additionalRequirements: "",
  benefits: "",
};

export default function EmployerRequirements() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [view, setView] = useState<"list" | "form" | "detail">("list");
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [employer, setEmployer] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewingReq, setViewingReq] = useState<any>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [skillsTree, setSkillsTree] = useState<any[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["employer", "job", "requirements", "compensation", "description"])
  );

  const base = (import.meta.env.BASE_URL?.replace(/\/$/, "") || "");

  useEffect(() => {
    const storedId = localStorage.getItem("employerId");
    if (!storedId || storedId !== id) {
      navigate("/employer-login");
      return;
    }
    fetchEmployer();
    fetchRequirements();
    fetchSkillsTree();
  }, [id]);

  const fetchEmployer = async () => {
    try {
      const res = await fetch(`${base}/api/employers/me/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setEmployer(data);
    } catch {}
  };

  const fetchRequirements = async () => {
    setListLoading(true);
    try {
      const res = await fetch(`${base}/api/employers/requirements/${id}`);
      if (res.ok) setRequirements(await res.json());
    } catch {}
    setListLoading(false);
  };

  const fetchSkillsTree = async () => {
    try {
      const res = await fetch(`${base}/api/employers/proposal/skills/all`);
      if (res.ok) setSkillsTree(await res.json());
    } catch {}
  };

  const set = <K extends keyof typeof DEFAULT_FORM>(key: K, value: (typeof DEFAULT_FORM)[K]) =>
    setForm(f => ({ ...f, [key]: value }));

  const toggleSection = (s: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm({
      ...DEFAULT_FORM,
      companyName: employer?.companyName || "",
      contactPerson: employer?.employerName || "",
      contactEmail: employer?.email || "",
      contactPhone: employer?.phone || "",
    });
    setView("form");
  };

  const openEdit = (req: any) => {
    setEditingId(req.id);
    setForm({
      companyName: req.companyName || "",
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
    });
    setView("form");
  };

  const handleSubmit = async () => {
    if (!form.jobTitle.trim()) {
      toast({ title: "Job title is required", variant: "destructive" });
      return;
    }
    if (!form.companyName.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const url = editingId
        ? `${base}/api/employers/proposal/${editingId}`
        : `${base}/api/employers/requirements`;
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          employerId: id,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({ title: editingId ? "Update failed" : "Submission failed", description: err.error || "Something went wrong.", variant: "destructive" });
        return;
      }

      toast({ title: editingId ? "Requirement updated successfully!" : "Requirements submitted successfully!" });
      setView("list");
      setEditingId(null);
      fetchRequirements();
    } catch {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.requiredSkills.includes(s)) {
      set("requiredSkills", [...form.requiredSkills, s]);
      setSkillInput("");
    }
  };

  const addCert = () => {
    const c = certInput.trim();
    if (c && !form.preferredCertifications.includes(c)) {
      set("preferredCertifications", [...form.preferredCertifications, c]);
      setCertInput("");
    }
  };

  const Header = () => (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
          <Building2 className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-slate-900">GetHired360</span>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">Employer</span>
        </Link>
        <Link href={`/employer/${id}`} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>
      </div>
    </header>
  );

  if (view === "detail" && viewingReq) {
    const r = viewingReq;
    const st = STATUSES[r.status] || { label: r.status, color: "bg-slate-100 text-slate-600" };
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <Header />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => { setView("list"); setViewingReq(null); }} className="p-2 hover:bg-slate-100 rounded-lg">
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-extrabold text-slate-900">{r.jobTitle}</h1>
              <p className="text-slate-500 text-sm">{r.companyName} {r.department ? `· ${r.department}` : ""}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${st.color}`}>{st.label}</span>
            {r.status !== "converted" && (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => openEdit(r)}>
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Button>
            )}
          </div>

          <div className="space-y-6">
            <DetailSection title="Contact Information" icon={Building2}>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailField label="Company" value={r.companyName} />
                <DetailField label="Contact Person" value={r.contactPerson} />
                <DetailField label="Email" value={r.contactEmail} />
                <DetailField label="Phone" value={r.contactPhone} />
              </div>
            </DetailSection>

            <DetailSection title="Job Details" icon={Briefcase}>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailField label="Job Title" value={r.jobTitle} />
                <DetailField label="Department" value={r.department} />
                {r.jobCategory && <DetailField label="Category" value={`${r.jobCategory}${r.jobSubcategory ? ` → ${r.jobSubcategory}` : ""}`} />}
                <DetailField label="Positions" value={r.numberOfPositions} />
                <DetailField label="Job Type" value={r.jobType} />
                <DetailField label="Work Mode" value={r.workMode} />
                {r.location && <DetailField label="Location" value={r.location} />}
              </div>
            </DetailSection>

            <DetailSection title="Requirements" icon={GraduationCap}>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailField label="Experience" value={r.experienceMin || r.experienceMax ? `${r.experienceMin || 0}–${r.experienceMax || "Any"} years` : null} />
                <DetailField label="Education" value={r.requiredEducation} />
                <DetailField label="Degree" value={r.requiredDegree} />
              </div>
              {r.requiredSkills?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-slate-500 font-medium mb-2">Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">{r.requiredSkills.map((s: string, i: number) => <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{s}</span>)}</div>
                </div>
              )}
              {r.preferredCertifications?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-slate-500 font-medium mb-2">Preferred Certifications</p>
                  <div className="flex flex-wrap gap-1.5">{r.preferredCertifications.map((c: string, i: number) => <span key={i} className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">{c}</span>)}</div>
                </div>
              )}
            </DetailSection>

            <DetailSection title="Compensation & Timeline" icon={DollarSign}>
              <div className="grid sm:grid-cols-2 gap-4">
                <DetailField label="Salary Range" value={r.salaryMin || r.salaryMax ? `PKR ${(r.salaryMin || 0).toLocaleString()} – ${(r.salaryMax || 0).toLocaleString()}` : null} />
                <DetailField label="Negotiable" value={r.salaryNegotiable ? "Yes" : "No"} />
                <DetailField label="Expected Joining" value={r.joiningDate ? new Date(r.joiningDate).toLocaleDateString() : null} />
              </div>
            </DetailSection>

            {(r.jobDescription || r.responsibilities || r.additionalRequirements || r.benefits) && (
              <DetailSection title="Description & Details" icon={FileText}>
                {r.jobDescription && <DetailTextBlock label="Job Description" value={r.jobDescription} />}
                {r.responsibilities && <DetailTextBlock label="Responsibilities" value={r.responsibilities} />}
                {r.additionalRequirements && <DetailTextBlock label="Additional Requirements" value={r.additionalRequirements} />}
                {r.benefits && <DetailTextBlock label="Benefits" value={r.benefits} />}
              </DetailSection>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (view === "form") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <Header />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => { setView("list"); setEditingId(null); }} className="p-2 hover:bg-slate-100 rounded-lg">
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingId ? "Edit Requirement" : "Submit New Requirement"}
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                {editingId ? "Update your hiring requirement details" : "Tell us what you're looking for and we'll find the perfect candidates."}
              </p>
            </div>
            <Button onClick={handleSubmit} disabled={loading} className="gap-2 bg-blue-600 hover:bg-blue-700 rounded-xl px-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Saving..." : editingId ? "Update Requirement" : "Submit Requirement"}
            </Button>
          </div>

          <div className="space-y-4">
            <SectionCard title="Contact Information" icon={Building2} sectionKey="employer" expanded={expandedSections.has("employer")} onToggle={toggleSection}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Company Name <span className="text-red-500">*</span></label>
                  <Input value={form.companyName} onChange={e => set("companyName", e.target.value)} className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Contact Person</label>
                  <Input value={form.contactPerson} onChange={e => set("contactPerson", e.target.value)} className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Email</label>
                  <Input type="email" value={form.contactEmail} onChange={e => set("contactEmail", e.target.value)} className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Phone</label>
                  <Input type="tel" value={form.contactPhone} onChange={e => set("contactPhone", e.target.value)} className="bg-slate-50" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Job Details" icon={Briefcase} sectionKey="job" expanded={expandedSections.has("job")} onToggle={toggleSection}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Job Title <span className="text-red-500">*</span></label>
                  <Input value={form.jobTitle} onChange={e => set("jobTitle", e.target.value)} placeholder="e.g. Senior React Developer" className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Department</label>
                  <Input value={form.department} onChange={e => set("department", e.target.value)} placeholder="e.g. Engineering" className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Number of Positions</label>
                  <Input type="number" min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", parseInt(e.target.value) || 1)} className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Job Category</label>
                  <div className="relative">
                    <select
                      value={form.jobCategory}
                      onChange={e => { set("jobCategory", e.target.value); set("jobSubcategory", ""); }}
                      className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none"
                    >
                      <option value="">Select category</option>
                      {Object.keys(CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                {form.jobCategory && CATEGORIES[form.jobCategory]?.length > 1 && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Subcategory</label>
                    <div className="relative">
                      <select
                        value={form.jobSubcategory}
                        onChange={e => set("jobSubcategory", e.target.value)}
                        className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none"
                      >
                        <option value="">Select subcategory</option>
                        {CATEGORIES[form.jobCategory].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Job Type</label>
                  <div className="relative">
                    <select value={form.jobType} onChange={e => set("jobType", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                      {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Work Mode</label>
                  <div className="relative">
                    <select value={form.workMode} onChange={e => set("workMode", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                      {WORK_MODES.map(m => <option key={m}>{m}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                {(form.workMode === "On-site" || form.workMode === "Hybrid") && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm font-medium text-slate-700">Location</label>
                    <Input value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. Islamabad, Pakistan" className="bg-slate-50" />
                  </div>
                )}
              </div>
            </SectionCard>

            <SectionCard title="Requirements" icon={GraduationCap} sectionKey="requirements" expanded={expandedSections.has("requirements")} onToggle={toggleSection}>
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Experience Min (years)</label>
                    <Input type="number" min={0} value={form.experienceMin || ""} onChange={e => set("experienceMin", parseInt(e.target.value) || 0)} placeholder="0" className="bg-slate-50" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Experience Max (years)</label>
                    <Input type="number" min={0} value={form.experienceMax || ""} onChange={e => set("experienceMax", parseInt(e.target.value) || 0)} placeholder="0" className="bg-slate-50" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Required Education</label>
                    <div className="relative">
                      <select value={form.requiredEducation} onChange={e => set("requiredEducation", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                        <option value="">Select education level</option>
                        {EDUCATION_LEVELS.map(l => <option key={l}>{l}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Required Degree</label>
                    <Input value={form.requiredDegree} onChange={e => set("requiredDegree", e.target.value)} placeholder="e.g. BS Computer Science" className="bg-slate-50" />
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Required Skills</label>
                  {skillsTree.length > 0 ? (
                    <SkillTreePicker
                      tree={skillsTree}
                      selectedIds={form.skillIds}
                      selectedNames={form.requiredSkills}
                      onChangeIds={ids => set("skillIds", ids)}
                      onChangeNames={names => set("requiredSkills", names)}
                    />
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        placeholder="Type a skill and press Add"
                        className="bg-slate-50"
                        onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                      />
                      <Button type="button" variant="outline" onClick={addSkill} className="shrink-0">
                        <Plus className="w-4 h-4 mr-1" /> Add
                      </Button>
                    </div>
                  )}
                  {form.requiredSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {form.requiredSkills.map((skill, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                          {skill}
                          <button type="button" onClick={() => {
                            set("requiredSkills", form.requiredSkills.filter((_, idx) => idx !== i));
                          }} className="hover:text-red-600">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <hr className="border-slate-200" />

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Preferred Certifications</label>
                  <div className="flex gap-2">
                    <Input
                      value={certInput}
                      onChange={e => setCertInput(e.target.value)}
                      placeholder="Add certification"
                      className="bg-slate-50 flex-1"
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCert(); } }}
                    />
                    <Button type="button" variant="outline" onClick={addCert} className="shrink-0">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {form.preferredCertifications.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {form.preferredCertifications.map((c, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                          {c}
                          <button type="button" onClick={() => set("preferredCertifications", form.preferredCertifications.filter((_, idx) => idx !== i))} className="hover:text-red-600">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Compensation & Timeline" icon={DollarSign} sectionKey="compensation" expanded={expandedSections.has("compensation")} onToggle={toggleSection}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Salary Min (PKR)</label>
                  <Input type="number" min={0} value={form.salaryMin || ""} onChange={e => set("salaryMin", parseInt(e.target.value) || 0)} placeholder="e.g. 100000" className="bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Salary Max (PKR)</label>
                  <Input type="number" min={0} value={form.salaryMax || ""} onChange={e => set("salaryMax", parseInt(e.target.value) || 0)} placeholder="e.g. 200000" className="bg-slate-50" />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <input type="checkbox" id="salaryNeg" checked={form.salaryNegotiable} onChange={e => set("salaryNegotiable", e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-blue-600" />
                  <label htmlFor="salaryNeg" className="text-sm font-medium text-slate-700 cursor-pointer">Salary Negotiable</label>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Expected Joining Date</label>
                  <Input type="date" value={form.joiningDate} onChange={e => set("joiningDate", e.target.value)} className="bg-slate-50" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Description & Details" icon={FileText} sectionKey="description" expanded={expandedSections.has("description")} onToggle={toggleSection}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Job Description</label>
                  <textarea value={form.jobDescription} onChange={e => set("jobDescription", e.target.value)} rows={4} placeholder="Describe the role, day-to-day responsibilities..." className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Key Responsibilities</label>
                  <textarea value={form.responsibilities} onChange={e => set("responsibilities", e.target.value)} rows={3} placeholder="List the main responsibilities for this role..." className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Additional Requirements</label>
                  <textarea value={form.additionalRequirements} onChange={e => set("additionalRequirements", e.target.value)} rows={2} placeholder="Any other requirements or preferences..." className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Benefits & Perks</label>
                  <textarea value={form.benefits} onChange={e => set("benefits", e.target.value)} rows={2} placeholder="e.g. Health insurance, annual bonus, remote work days..." className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y" />
                </div>
              </div>
            </SectionCard>

            <div className="flex items-center justify-between py-4 pb-12">
              <Button variant="outline" className="rounded-xl" onClick={() => { setView("list"); setEditingId(null); }}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={loading} className="gap-2 bg-blue-600 hover:bg-blue-700 rounded-xl px-8">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? "Saving..." : editingId ? "Update Requirement" : "Submit Requirement"}
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Header />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Job Requirements</h1>
            <p className="text-slate-500 mt-1">Manage your hiring requirements</p>
          </div>
          <Button onClick={openNewForm} className="gap-2 bg-blue-600 hover:bg-blue-700 rounded-xl px-5">
            <Plus className="w-4 h-4" /> New Requirement
          </Button>
        </div>

        {listLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-white rounded-2xl border animate-pulse" />)}
          </div>
        ) : requirements.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">No requirements yet</h3>
            <p className="text-sm text-slate-500 mb-6">Submit your first hiring requirement and we'll start finding candidates.</p>
            <Button onClick={openNewForm} className="gap-2 bg-blue-600 hover:bg-blue-700 rounded-xl px-6">
              <Plus className="w-4 h-4" /> Submit Your First Requirement
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b">
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Job Title</th>
                  <th className="text-center px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider hidden sm:table-cell">Positions</th>
                  <th className="text-center px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider hidden md:table-cell">Type</th>
                  <th className="text-center px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-center px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider hidden md:table-cell">Submitted</th>
                  <th className="text-center px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requirements.map((r: any) => {
                  const st = STATUSES[r.status] || { label: r.status, color: "bg-slate-100 text-slate-600" };
                  return (
                    <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{r.jobTitle}</p>
                        {r.department && <p className="text-xs text-slate-400 mt-0.5">{r.department}</p>}
                        {r.jobCategory && <p className="text-xs text-slate-400">{r.jobCategory}{r.jobSubcategory ? ` · ${r.jobSubcategory}` : ""}</p>}
                      </td>
                      <td className="px-4 py-3.5 text-center text-slate-600 hidden sm:table-cell">{r.numberOfPositions}</td>
                      <td className="px-4 py-3.5 text-center text-slate-500 text-xs hidden md:table-cell">{r.jobType}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs text-slate-400 hidden md:table-cell">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => { setViewingReq(r); setView("detail"); }} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors" title="View">
                            <Eye className="w-4 h-4" />
                          </button>
                          {r.status !== "converted" && (
                            <button onClick={() => openEdit(r)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

function SectionCard({ title, icon: Icon, sectionKey, expanded, onToggle, children }: {
  title: string; icon: any; sectionKey: string; expanded: boolean; onToggle: (s: string) => void; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center gap-3 px-6 py-4 hover:bg-slate-50/50 transition-colors text-left"
        onClick={() => onToggle(sectionKey)}
      >
        {expanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        <Icon className="w-5 h-5 text-blue-600" />
        <span className="text-sm font-bold text-slate-900 flex-1">{title}</span>
      </button>
      {expanded && <div className="px-6 pb-6 pt-0">{children}</div>}
    </div>
  );
}

function DetailSection({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
        <Icon className="w-5 h-5 text-blue-600" /> {title}
      </h3>
      {children}
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: any }) {
  if (!value && value !== 0) return null;
  return (
    <div>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-sm text-slate-700 mt-0.5">{value}</p>
    </div>
  );
}

function DetailTextBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-4 last:mb-0">
      <p className="text-xs text-slate-400 font-medium mb-1">{label}</p>
      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{value}</p>
    </div>
  );
}

function SkillTreePicker({ tree, selectedIds, selectedNames, onChangeIds, onChangeNames }: {
  tree: any[]; selectedIds: number[]; selectedNames: string[];
  onChangeIds: (ids: number[]) => void; onChangeNames: (names: string[]) => void;
}) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [expandedSub, setExpandedSub] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const allSkills = tree.flatMap(cat =>
    cat.subcategories.flatMap((sub: any) => sub.skills.map((s: any) => ({ ...s, cat: cat.name, sub: sub.name })))
  );

  const filtered = search.trim()
    ? allSkills.filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  const toggle = (skill: { id: number; name: string }) => {
    if (selectedIds.includes(skill.id)) {
      onChangeIds(selectedIds.filter(id => id !== skill.id));
      onChangeNames(selectedNames.filter(n => n !== skill.name));
    } else {
      onChangeIds([...selectedIds, skill.id]);
      onChangeNames([...selectedNames, skill.name]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..." className="pl-9 bg-slate-50" />
      </div>

      {search.trim() && filtered.length > 0 && (
        <div className="border rounded-lg max-h-40 overflow-y-auto bg-white">
          {filtered.slice(0, 20).map(s => (
            <button key={s.id} type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-blue-50 flex items-center gap-2 ${selectedIds.includes(s.id) ? "bg-blue-50 text-blue-700" : ""}`} onClick={() => { toggle(s); setSearch(""); }}>
              <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${selectedIds.includes(s.id) ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300"}`}>
                {selectedIds.includes(s.id) && <span className="text-[10px]">✓</span>}
              </span>
              <span>{s.name}</span>
              <span className="text-[10px] text-slate-400 ml-auto">{s.cat} → {s.sub}</span>
            </button>
          ))}
        </div>
      )}

      {!search.trim() && (
        <div className="border rounded-lg max-h-60 overflow-y-auto bg-white">
          {tree.map(cat => (
            <div key={cat.id}>
              <button type="button" className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100" onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}>
                {expanded === cat.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                {cat.name}
              </button>
              {expanded === cat.id && cat.subcategories.map((sub: any) => (
                <div key={sub.id}>
                  <button type="button" className="w-full text-left pl-8 pr-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 flex items-center gap-1.5" onClick={() => setExpandedSub(expandedSub === sub.id ? null : sub.id)}>
                    {expandedSub === sub.id ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    {sub.name}
                  </button>
                  {expandedSub === sub.id && sub.skills.map((s: any) => (
                    <button key={s.id} type="button" className={`w-full text-left pl-14 pr-3 py-1.5 text-xs hover:bg-blue-50 flex items-center gap-2 ${selectedIds.includes(s.id) ? "bg-blue-50 text-blue-700" : "text-slate-600"}`} onClick={() => toggle(s)}>
                      <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${selectedIds.includes(s.id) ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300"}`}>
                        {selectedIds.includes(s.id) && <span className="text-[9px]">✓</span>}
                      </span>
                      {s.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
