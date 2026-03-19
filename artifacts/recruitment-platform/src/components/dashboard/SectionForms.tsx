import React, { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetEducation, useAddEducation, useUpdateEducation, useDeleteEducation,
  useGetExperience, useAddExperience, useUpdateExperience, useDeleteExperience,
  useGetSkills, useAddSkill, useUpdateSkill, useDeleteSkill,
  useGetCertifications, useAddCertification, useUpdateCertification, useDeleteCertification,
  useGetProjects, useAddProject, useUpdateProject, useDeleteProject,
  useGetStrengths, useAddStrength, useUpdateStrength, useDeleteStrength,
  useGetPreferences, useUpdatePreferences,
  useGetPrivacySettings, useUpdatePrivacySettings,
  useGetSecuritySettings, useUpdateSecuritySettings,
  useGetInsights,
  useGetDocuments, useUploadDocument, useDeleteDocument,
} from "@workspace/api-client-react";
import {
  Loader2, Plus, Trash2, Pencil, Check, X,
  ToggleLeft, ToggleRight, Star, ExternalLink,
  Download, CheckCircle2, AlertCircle,
  TrendingUp, Brain, Zap, FileText,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

/* ─── Tiny shared primitives ───────────────────────────────────────────────── */
const Input = ({ className = "", ...p }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${className}`} {...p} />
);
const Textarea = ({ className = "", ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none ${className}`} {...p} />
);
const Select = ({ className = "", ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition ${className}`} {...p} />
);
const Label = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <label className="block text-xs font-semibold text-slate-600 mb-1">{children}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
);
const Btn = ({ variant = "primary", size = "md", className = "", children, ...p }: { variant?: "primary"|"danger"|"ghost"|"outline"; size?: "sm"|"md"; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
  const vars = {
    primary: "bg-primary text-white hover:bg-primary/90 shadow-sm",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    ghost: "text-slate-500 hover:text-slate-800 hover:bg-slate-100",
    outline: "border border-slate-200 text-slate-700 hover:bg-slate-50",
  };
  return <button className={`inline-flex items-center gap-1.5 font-medium rounded-xl transition-all disabled:opacity-60 cursor-pointer ${sizes[size]} ${vars[variant]} ${className}`} {...p}>{children}</button>;
};
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white border border-slate-200 rounded-2xl p-5 ${className}`}>{children}</div>
);
const EmptyState = ({ label, onAdd }: { label: string; onAdd: () => void }) => (
  <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-2xl">
    <p className="text-slate-400 text-sm mb-3">No {label} added yet</p>
    <Btn variant="outline" onClick={onAdd}><Plus className="w-4 h-4" /> Add {label}</Btn>
  </div>
);

// ─── Helper: build invalidation helper ───────────────────────────────────────
function useInvalidate(candidateId: number) {
  const qc = useQueryClient();
  return (path: string) => {
    qc.invalidateQueries({ queryKey: [`/api/candidates/${candidateId}/${path}`] });
    qc.invalidateQueries({ queryKey: [`/api/candidates/${candidateId}/insights`] });
  };
}

// ─── EDUCATION ────────────────────────────────────────────────────────────────
const DEGREE_LEVELS = ["Primary", "Middle", "Matric / SSC", "Intermediate / HSSC", "DAE / Diploma", "Certificate", "Associate Degree", "Bachelor's Degree", "Master's Degree", "MPhil", "PhD", "Post Doctorate", "Other"];
const blankEdu = { degreeLevel: "", degreeTitle: "", majorSubjects: "", institute: "", startYear: "", completionYear: "", currentlyStudying: false, percentage: "", otherDegreeLevel: "" };

export function EducationSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data: list = [], isLoading } = useGetEducation(candidateId);
  const { mutate: add, isPending: adding } = useAddEducation();
  const { mutate: update, isPending: updating } = useUpdateEducation();
  const { mutate: remove } = useDeleteEducation();
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(blankEdu);
  const s = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const startNew = () => { setForm(blankEdu); setEditId("new"); };
  const startEdit = (e: any) => { setForm({ degreeLevel: e.degreeLevel ?? "", degreeTitle: e.degreeTitle ?? "", majorSubjects: e.majorSubjects ?? "", institute: e.institute ?? "", startYear: e.startYear ?? "", completionYear: e.completionYear ?? "", currentlyStudying: e.currentlyStudying ?? false, percentage: e.percentage ?? "", otherDegreeLevel: e.otherDegreeLevel ?? "" }); setEditId(e.id); };
  const cancel = () => { setEditId(null); setForm(blankEdu); };

  const save = () => {
    if (!form.degreeLevel || !form.degreeTitle || !form.majorSubjects || !form.institute)
      return toast({ title: "Please fill required fields", variant: "destructive" });
    if (form.degreeLevel === "Other" && !form.otherDegreeLevel?.trim())
      return toast({ title: "Please specify your qualification", variant: "destructive" });
    const payload = { ...form, completionYear: form.currentlyStudying ? null : (form.completionYear || null), otherDegreeLevel: form.degreeLevel === "Other" ? form.otherDegreeLevel : null };
    if (editId === "new") {
      add({ id: candidateId, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("education"); toast({ title: "Education added" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    } else {
      update({ id: candidateId, educationId: editId as number, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("education"); toast({ title: "Education updated" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      {(list as any[]).length === 0 && editId !== "new" && <EmptyState label="Education" onAdd={startNew} />}
      {(list as any[]).map((e: any) => editId === e.id ? (
        <Card key={e.id} className="border-primary/30 bg-primary/5">
          <EduForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={updating}>{updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      ) : (
        <Card key={e.id} className="relative">
          <div className="absolute top-3 right-3 flex gap-1">
            <Btn variant="ghost" size="sm" onClick={() => startEdit(e)}><Pencil className="w-3.5 h-3.5" /></Btn>
            <Btn variant="danger" size="sm" onClick={() => remove({ id: candidateId, educationId: e.id }, { onSuccess: () => { invalidate("education"); toast({ title: "Removed" }); } })}><Trash2 className="w-3.5 h-3.5" /></Btn>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-3 gap-x-6 pr-20">
            <div><div className="text-xs text-slate-400 mb-0.5">Degree</div><div className="text-sm font-semibold text-slate-900">{e.degreeLevel === "Other" && e.otherDegreeLevel ? e.otherDegreeLevel : e.degreeLevel} — {e.degreeTitle}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Institute</div><div className="text-sm font-medium text-slate-700">{e.institute}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Major Subjects</div><div className="text-sm text-slate-700">{e.majorSubjects}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Duration</div><div className="text-sm text-slate-700">{e.startYear && `${e.startYear} – `}{e.currentlyStudying ? "Present" : e.completionYear}</div></div>
            {e.percentage && <div><div className="text-xs text-slate-400 mb-0.5">Grade / GPA</div><div className="text-sm text-slate-700">{e.percentage}</div></div>}
          </div>
        </Card>
      ))}
      {editId === "new" && (
        <Card className="border-primary/30 bg-primary/5">
          <EduForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={adding}>{adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      )}
      {editId !== "new" && (list as any[]).length > 0 && <Btn variant="outline" onClick={startNew}><Plus className="w-4 h-4" /> Add Education</Btn>}
    </div>
  );
}
function EduForm({ form, s }: { form: any; s: (k: string, v: any) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label required>Degree Level</Label>
        <Select value={form.degreeLevel} onChange={e => { s("degreeLevel", e.target.value); if (e.target.value !== "Other") s("otherDegreeLevel", ""); }}>
          <option value="">Select</option>{DEGREE_LEVELS.map(l => <option key={l}>{l}</option>)}
        </Select>
        {form.degreeLevel === "Other" && (
          <div className="mt-2">
            <Label required>Specify Qualification</Label>
            <Input value={form.otherDegreeLevel ?? ""} onChange={e => s("otherDegreeLevel", e.target.value)} placeholder="Enter your qualification" />
            {form.degreeLevel === "Other" && !form.otherDegreeLevel?.trim() && <p className="text-xs text-red-500 mt-1">Please specify your qualification</p>}
          </div>
        )}
      </div>
      <div><Label required>Degree Title</Label><Input value={form.degreeTitle} onChange={e => s("degreeTitle", e.target.value)} placeholder="BS Computer Science" /></div>
      <div><Label required>Major Subjects</Label><Input value={form.majorSubjects} onChange={e => s("majorSubjects", e.target.value)} placeholder="Software Engineering, Algorithms" /></div>
      <div><Label required>Institute / University</Label><Input value={form.institute} onChange={e => s("institute", e.target.value)} placeholder="FAST National University" /></div>
      <div><Label>Start Year</Label><Input value={form.startYear} onChange={e => s("startYear", e.target.value)} placeholder="2019" /></div>
      <div><Label>{form.currentlyStudying ? "Completion Year (disabled)" : "Completion Year"}</Label><Input value={form.completionYear} onChange={e => s("completionYear", e.target.value)} placeholder="2023" disabled={form.currentlyStudying} /></div>
      <div><Label>Percentage / GPA</Label><Input value={form.percentage} onChange={e => s("percentage", e.target.value)} placeholder="85% / 3.8 GPA" /></div>
      <div className="flex items-center gap-2 pt-5"><label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600"><input type="checkbox" checked={form.currentlyStudying} onChange={e => s("currentlyStudying", e.target.checked)} className="rounded" /> Currently Studying</label></div>
    </div>
  );
}

// ─── EXPERIENCE ───────────────────────────────────────────────────────────────
const EMP_TYPES = ["Full-time", "Part-time", "Internship", "Freelance", "Contract"];
const INDUSTRIES = ["Information Technology", "Finance / Banking", "Healthcare", "Education", "Marketing", "E-Commerce", "Telecom", "Manufacturing", "Real Estate", "Media", "Other"];
const blankExp = { jobTitle: "", companyName: "", employmentType: "", industry: "", location: "", startDate: "", endDate: "", currentlyWorking: false, keyResponsibilities: "", achievements: "", lastDrawnSalary: "", noticePeriod: "" };

export function ExperienceSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data: list = [], isLoading } = useGetExperience(candidateId);
  const { mutate: add, isPending: adding } = useAddExperience();
  const { mutate: update, isPending: updating } = useUpdateExperience();
  const { mutate: remove } = useDeleteExperience();
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(blankExp);
  const s = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const startNew = () => { setForm(blankExp); setEditId("new"); };
  const startEdit = (e: any) => { setForm({ jobTitle: e.jobTitle ?? "", companyName: e.companyName ?? "", employmentType: e.employmentType ?? "", industry: e.industry ?? "", location: e.location ?? "", startDate: e.startDate ?? "", endDate: e.endDate ?? "", currentlyWorking: e.currentlyWorking ?? false, keyResponsibilities: e.keyResponsibilities ?? "", achievements: e.achievements ?? "", lastDrawnSalary: e.lastDrawnSalary ?? "", noticePeriod: e.noticePeriod ?? "" }); setEditId(e.id); };
  const cancel = () => { setEditId(null); setForm(blankExp); };
  const save = () => {
    if (!form.jobTitle || !form.companyName || !form.employmentType)
      return toast({ title: "Please fill required fields", variant: "destructive" });
    const payload = { ...form, endDate: form.currentlyWorking ? null : (form.endDate || null) };
    if (editId === "new") {
      add({ id: candidateId, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("experience"); toast({ title: "Experience added" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    } else {
      update({ id: candidateId, experienceId: editId as number, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("experience"); toast({ title: "Experience updated" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      {(list as any[]).length === 0 && editId !== "new" && <EmptyState label="Experience" onAdd={startNew} />}
      {(list as any[]).map((e: any) => editId === e.id ? (
        <Card key={e.id} className="border-primary/30 bg-primary/5">
          <ExpForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={updating}>{updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      ) : (
        <Card key={e.id} className="relative">
          <div className="absolute top-3 right-3 flex gap-1">
            <Btn variant="ghost" size="sm" onClick={() => startEdit(e)}><Pencil className="w-3.5 h-3.5" /></Btn>
            <Btn variant="danger" size="sm" onClick={() => remove({ id: candidateId, experienceId: e.id }, { onSuccess: () => { invalidate("experience"); toast({ title: "Removed" }); } })}><Trash2 className="w-3.5 h-3.5" /></Btn>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-3 gap-x-6 pr-20">
            <div><div className="text-xs text-slate-400 mb-0.5">Job Title</div><div className="text-sm font-semibold text-slate-900">{e.jobTitle}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Company</div><div className="text-sm font-medium text-slate-700">{e.companyName}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Employment Type</div><div className="text-sm text-slate-700">{e.employmentType}{e.industry && ` · ${e.industry}`}</div></div>
            <div><div className="text-xs text-slate-400 mb-0.5">Duration</div><div className="text-sm text-slate-700">{e.startDate && `${e.startDate} – `}{e.currentlyWorking ? "Present" : e.endDate}</div></div>
            {e.location && <div><div className="text-xs text-slate-400 mb-0.5">Location</div><div className="text-sm text-slate-700">{e.location}</div></div>}
            {e.lastDrawnSalary && <div><div className="text-xs text-slate-400 mb-0.5">Salary</div><div className="text-sm font-medium text-emerald-600">{e.lastDrawnSalary}</div></div>}
            {e.noticePeriod && <div><div className="text-xs text-slate-400 mb-0.5">Notice Period</div><div className="text-sm text-blue-600">{e.noticePeriod}</div></div>}
          </div>
        </Card>
      ))}
      {editId === "new" && (
        <Card className="border-primary/30 bg-primary/5">
          <ExpForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={adding}>{adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      )}
      {editId !== "new" && (list as any[]).length > 0 && <Btn variant="outline" onClick={startNew}><Plus className="w-4 h-4" /> Add Experience</Btn>}
    </div>
  );
}
function ExpForm({ form, s }: { form: any; s: (k: string, v: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label required>Job Title</Label><Input value={form.jobTitle} onChange={e => s("jobTitle", e.target.value)} placeholder="Senior Software Engineer" /></div>
        <div><Label required>Company Name</Label><Input value={form.companyName} onChange={e => s("companyName", e.target.value)} placeholder="Tech Corp Ltd" /></div>
        <div><Label required>Employment Type</Label><Select value={form.employmentType} onChange={e => s("employmentType", e.target.value)}><option value="">Select</option>{EMP_TYPES.map(t => <option key={t}>{t}</option>)}</Select></div>
        <div><Label>Industry</Label><Select value={form.industry} onChange={e => s("industry", e.target.value)}><option value="">Select</option>{INDUSTRIES.map(i => <option key={i}>{i}</option>)}</Select></div>
        <div><Label>Location</Label><Input value={form.location} onChange={e => s("location", e.target.value)} placeholder="Karachi, Pakistan" /></div>
        <div><Label>Last Drawn Salary</Label><Input value={form.lastDrawnSalary} onChange={e => s("lastDrawnSalary", e.target.value)} placeholder="120,000 PKR / month" /></div>
        <div><Label>Start Date</Label><Input type="month" value={form.startDate} onChange={e => s("startDate", e.target.value)} /></div>
        <div><Label>{form.currentlyWorking ? "End Date (disabled)" : "End Date"}</Label><Input type="month" value={form.endDate} onChange={e => s("endDate", e.target.value)} disabled={form.currentlyWorking} /></div>
        <div><Label>Notice Period</Label><Input value={form.noticePeriod} onChange={e => s("noticePeriod", e.target.value)} placeholder="1 month" /></div>
        <div className="flex items-center gap-2 pt-5"><label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600"><input type="checkbox" checked={form.currentlyWorking} onChange={e => s("currentlyWorking", e.target.checked)} className="rounded" /> Currently Working Here</label></div>
      </div>
      <div><Label>Key Responsibilities</Label><Textarea rows={3} value={form.keyResponsibilities} onChange={e => s("keyResponsibilities", e.target.value)} placeholder="Describe your main duties..." /></div>
      <div><Label>Achievements</Label><Textarea rows={3} value={form.achievements} onChange={e => s("achievements", e.target.value)} placeholder="Notable accomplishments, metrics, awards..." /></div>
    </div>
  );
}

// ─── SKILLS ───────────────────────────────────────────────────────────────────
const PROFICIENCY = ["Beginner", "Intermediate", "Advanced", "Expert"];
const PROF_COLORS: Record<string, string> = { Beginner: "bg-blue-100 text-blue-700", Intermediate: "bg-amber-100 text-amber-700", Advanced: "bg-emerald-100 text-emerald-700", Expert: "bg-purple-100 text-purple-700" };

const SKILL_DATABASE: Record<string, Record<string, string[]>> = {
  "IT & Software": {
    "Frontend Development": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Next.js", "Svelte", "Tailwind CSS", "Bootstrap", "SASS/SCSS", "jQuery", "Redux", "Webpack", "Vite"],
    "Backend Development": ["Node.js", "Express.js", "Python", "Django", "Flask", "Java", "Spring Boot", "PHP", "Laravel", "Ruby on Rails", "Go", "Rust", "C#", ".NET", "GraphQL", "REST API"],
    "Mobile Development": ["React Native", "Flutter", "Swift", "Kotlin", "Dart", "Ionic", "Xamarin", "Objective-C", "Android SDK", "iOS Development"],
    "Database & Storage": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "SQLite", "Oracle", "SQL Server", "DynamoDB", "Elasticsearch", "Cassandra"],
    "Cloud & DevOps": ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "CI/CD", "Jenkins", "Terraform", "Ansible", "Linux", "Nginx", "Apache", "GitHub Actions", "GitLab CI"],
    "Quality Assurance": ["Selenium", "Cypress", "Jest", "Mocha", "Playwright", "Appium", "JUnit", "TestNG", "Postman", "Load Testing", "Manual Testing"],
    "Cybersecurity": ["Network Security", "Penetration Testing", "SIEM", "Firewall Management", "Ethical Hacking", "SOC", "Vulnerability Assessment", "ISO 27001", "OWASP"],
    "ERP & CRM": ["SAP", "Oracle ERP", "Salesforce", "HubSpot", "Zoho CRM", "Microsoft Dynamics", "Odoo", "NetSuite"],
  },
  "Data & Analytics": {
    "Data Science": ["Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn", "NLP", "Computer Vision", "Data Analysis", "R", "Jupyter"],
    "Business Intelligence": ["Power BI", "Tableau", "Looker", "Google Data Studio", "QlikView", "SSRS", "Crystal Reports", "Data Warehousing"],
    "Big Data": ["Hadoop", "Spark", "Kafka", "Hive", "Airflow", "Databricks", "Snowflake", "ETL Pipelines"],
  },
  "Design & Creative": {
    "UI/UX Design": ["Figma", "Adobe XD", "Sketch", "InVision", "Wireframing", "Prototyping", "User Research", "Responsive Design", "Accessibility", "Design Systems"],
    "Graphic Design": ["Photoshop", "Illustrator", "InDesign", "Canva", "CorelDRAW", "Brand Identity", "Typography", "Print Design"],
    "Motion & Video": ["After Effects", "Premiere Pro", "DaVinci Resolve", "Final Cut Pro", "Blender", "Cinema 4D", "Motion Graphics", "Video Editing"],
    "3D & Animation": ["3ds Max", "Maya", "Blender 3D", "ZBrush", "Unity 3D", "Unreal Engine", "AR/VR Design"],
  },
  "Accounting & Audit": {
    "Financial Accounting": ["General Ledger", "Accounts Payable", "Accounts Receivable", "Financial Statements", "GAAP", "IFRS", "QuickBooks", "Xero", "Tally"],
    "Auditing": ["Internal Audit", "External Audit", "Risk Assessment", "Compliance Audit", "SOX Compliance", "Forensic Accounting"],
    "Taxation": ["Income Tax", "Sales Tax", "Corporate Tax", "Tax Planning", "FBR Filing", "GST", "Tax Advisory"],
    "Cost & Management": ["Cost Accounting", "Budgeting", "Variance Analysis", "Management Reporting", "ABC Costing"],
  },
  "Marketing & Sales": {
    "Digital Marketing": ["SEO", "SEM", "Google Ads", "Facebook Ads", "Social Media Marketing", "Email Marketing", "Content Marketing", "Analytics", "Marketing Automation"],
    "Sales": ["B2B Sales", "B2C Sales", "Lead Generation", "CRM Management", "Account Management", "Sales Strategy", "Cold Calling", "Negotiation"],
    "Brand & Content": ["Brand Strategy", "Copywriting", "Content Writing", "Blogging", "PR & Communications", "Influencer Marketing"],
  },
  "Human Resources": {
    "Recruitment & Talent": ["Talent Acquisition", "Headhunting", "Employer Branding", "ATS Management", "Interview Skills", "Campus Recruitment"],
    "HR Operations": ["Payroll Management", "Employee Relations", "HRIS", "Performance Management", "Compensation & Benefits", "HR Policies", "Labor Law"],
    "Training & Development": ["Learning & Development", "Training Facilitation", "Onboarding", "Organizational Development", "Succession Planning"],
  },
  "Finance & Banking": {
    "Corporate Finance": ["Financial Modeling", "Valuation", "M&A", "Investment Banking", "Capital Markets", "Equity Research"],
    "Banking Operations": ["Credit Analysis", "Risk Management", "KYC/AML", "Trade Finance", "Treasury Management", "Loan Processing"],
    "Insurance": ["Underwriting", "Claims Management", "Actuarial Science", "Reinsurance", "Policy Administration"],
  },
  "Engineering": {
    "Civil Engineering": ["AutoCAD", "Revit", "Structural Analysis", "Surveying", "Project Estimation", "Construction Management"],
    "Electrical Engineering": ["PLC Programming", "SCADA", "Circuit Design", "Power Systems", "PCB Design", "Embedded Systems"],
    "Mechanical Engineering": ["SolidWorks", "CATIA", "ANSYS", "HVAC", "Thermodynamics", "CNC Programming"],
    "Chemical Engineering": ["Process Design", "Quality Control", "GMP", "Petrochemicals", "Environmental Engineering"],
  },
  "Healthcare & Medical": {
    "Clinical": ["Patient Care", "Diagnostics", "Surgery", "Emergency Medicine", "Pharmacy", "Lab Testing", "Radiology"],
    "Healthcare IT": ["EMR/EHR Systems", "Medical Coding", "HIPAA Compliance", "Telemedicine", "Health Informatics"],
    "Nursing & Support": ["Nursing Care", "ICU Management", "Geriatric Care", "Physiotherapy", "Nutrition & Dietetics"],
  },
  "Education & Training": {
    "Teaching": ["Curriculum Design", "Lesson Planning", "Classroom Management", "E-Learning", "Assessment Design", "Special Education"],
    "Research": ["Academic Research", "Grant Writing", "Peer Review", "Data Collection", "Scientific Writing"],
  },
  "Legal & Compliance": {
    "Legal Practice": ["Corporate Law", "Contract Drafting", "Litigation", "Intellectual Property", "Labor Law", "Regulatory Compliance"],
    "Compliance & Risk": ["Risk Assessment", "Anti-Money Laundering", "Data Privacy", "GDPR", "Internal Controls"],
  },
  "Supply Chain & Logistics": {
    "Supply Chain": ["Procurement", "Vendor Management", "Inventory Management", "Demand Planning", "SAP MM"],
    "Logistics": ["Warehouse Management", "Fleet Management", "Import/Export", "Last Mile Delivery", "Freight Forwarding"],
  },
  "Management & Leadership": {
    "Project Management": ["Agile", "Scrum", "Kanban", "Jira", "Trello", "Asana", "Confluence", "Risk Management", "Stakeholder Management", "PMP", "PRINCE2"],
    "General Management": ["Strategic Planning", "Operations Management", "Business Development", "P&L Management", "KPI Tracking"],
    "Soft Skills": ["Communication", "Leadership", "Teamwork", "Problem Solving", "Critical Thinking", "Time Management", "Adaptability", "Creativity", "Negotiation", "Presentation Skills", "Conflict Resolution"],
  },
};

type CategoryPath = { mainCategory: string; subCategory: string; displayPath: string };

const ALL_CATEGORY_PATHS: CategoryPath[] = Object.entries(SKILL_DATABASE).flatMap(
  ([main, subs]) => Object.keys(subs).map(sub => ({ mainCategory: main, subCategory: sub, displayPath: `${main} > ${sub}` }))
);

function getSkillsForPath(path: string): string[] {
  for (const [main, subs] of Object.entries(SKILL_DATABASE)) {
    for (const [sub, skills] of Object.entries(subs)) {
      if (`${main} > ${sub}` === path) return skills;
    }
  }
  return [];
}

export function SkillsSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data: list = [], isLoading } = useGetSkills(candidateId);
  const { mutate: add } = useAddSkill();
  const { mutate: update } = useUpdateSkill();
  const { mutate: remove } = useDeleteSkill();

  const [selectedCategory, setSelectedCategory] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);
  const [selectedNewSkills, setSelectedNewSkills] = useState<string[]>([]);
  const [pendingRows, setPendingRows] = useState<{ skillName: string; proficiencyLevel: string; yearsOfExperience: string }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) setCategoryDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const existingNames = new Set((list as any[]).map((s: any) => s.skillName));

  const filteredCategoryPaths = categoryQuery.trim()
    ? ALL_CATEGORY_PATHS.filter(cp => cp.displayPath.toLowerCase().includes(categoryQuery.toLowerCase()))
    : ALL_CATEGORY_PATHS;

  const categorySkills = selectedCategory ? getSkillsForPath(selectedCategory).filter(s => !existingNames.has(s)) : [];

  const toggleSkill = (skill: string) => {
    if (selectedNewSkills.includes(skill)) {
      setSelectedNewSkills(prev => prev.filter(s => s !== skill));
      setPendingRows(prev => prev.filter(r => r.skillName !== skill));
    } else {
      setSelectedNewSkills(prev => [...prev, skill]);
      setPendingRows(prev => [...prev, { skillName: skill, proficiencyLevel: "Intermediate", yearsOfExperience: "1" }]);
    }
  };

  const updatePendingRow = (skillName: string, field: string, value: string) => {
    setPendingRows(prev => prev.map(r => r.skillName === skillName ? { ...r, [field]: value } : r));
  };

  const saveAll = async () => {
    if (pendingRows.length === 0) return;
    setSaving(true);
    let count = 0;
    try {
      for (const row of pendingRows) {
        await new Promise<void>((resolve) => {
          add({ id: candidateId, data: { skillName: row.skillName, skillCategory: selectedCategory, proficiencyLevel: row.proficiencyLevel, yearsOfExperience: row.yearsOfExperience ? parseInt(row.yearsOfExperience) : null, isPrimary: false } as any }, {
            onSuccess: () => { count++; resolve(); },
            onError: () => { resolve(); },
          });
        });
      }
    } finally {
      setSaving(false);
      setSelectedCategory("");
      setSelectedNewSkills([]);
      setPendingRows([]);
      invalidate("skills");
      if (count > 0) toast({ title: `${count} skill${count > 1 ? "s" : ""} added` });
      else toast({ title: "Failed to save skills", variant: "destructive" });
    }
  };

  const updateExisting = (sk: any, field: string, value: string) => {
    const payload: any = {};
    if (field === "proficiencyLevel") payload.proficiencyLevel = value;
    if (field === "yearsOfExperience") payload.yearsOfExperience = value ? parseInt(value) : null;
    update({ id: candidateId, skillId: sk.id, data: payload }, {
      onSuccess: () => { invalidate("skills"); },
      onError: () => toast({ title: "Failed to update", variant: "destructive" }),
    });
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  const grouped: Record<string, any[]> = {};
  (list as any[]).forEach((sk: any) => {
    const cat = sk.skillCategory || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(sk);
  });

  return (
    <div className="space-y-6">
      {(list as any[]).length > 0 && (
        <div className="space-y-4">
          {Object.entries(grouped).map(([cat, skills]) => (
            <div key={cat}>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{cat}</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left px-3 py-2 font-semibold text-slate-600 rounded-tl-lg">Skill</th>
                      <th className="text-left px-3 py-2 font-semibold text-slate-600">Level</th>
                      <th className="text-left px-3 py-2 font-semibold text-slate-600">Years Using</th>
                      <th className="text-right px-3 py-2 rounded-tr-lg w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {skills.map((sk: any) => (
                      <tr key={sk.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="px-3 py-2.5">
                          <span className="font-medium text-slate-800">{sk.skillName}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={sk.proficiencyLevel}
                            onChange={e => updateExisting(sk, "proficiencyLevel", e.target.value)}
                            className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                          >
                            {PROFICIENCY.map(p => <option key={p}>{p}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="40"
                              value={sk.yearsOfExperience ?? ""}
                              onChange={e => updateExisting(sk, "yearsOfExperience", e.target.value)}
                              className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <span className="text-xs text-slate-400">yr</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            onClick={() => remove({ id: candidateId, skillId: sk.id }, { onSuccess: () => { invalidate("skills"); toast({ title: "Removed" }); } })}
                            className="p-1 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <Card className="border-dashed border-primary/30 bg-primary/5">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Add Skills</h4>
        <div className="space-y-4">
          <div ref={categoryRef}>
            <Label required>Skill Category</Label>
            {selectedCategory ? (
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary text-sm font-medium rounded-xl border border-primary/20">
                  {selectedCategory}
                  <button type="button" onClick={() => { setSelectedCategory(""); setCategoryQuery(""); setSelectedNewSkills([]); setPendingRows([]); }} className="hover:text-red-500 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              </div>
            ) : (
              <div className="relative mt-1">
                <input
                  type="text"
                  value={categoryQuery}
                  onChange={e => { setCategoryQuery(e.target.value); setCategoryDropdownOpen(true); }}
                  onFocus={() => setCategoryDropdownOpen(true)}
                  placeholder="Search category... e.g. Frontend, Accounting, Marketing"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
                {categoryDropdownOpen && filteredCategoryPaths.length > 0 && (
                  <div className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg">
                    {filteredCategoryPaths.map(cp => (
                      <button
                        key={cp.displayPath}
                        type="button"
                        onClick={() => { setSelectedCategory(cp.displayPath); setCategoryQuery(""); setCategoryDropdownOpen(false); setSelectedNewSkills([]); setPendingRows([]); }}
                        className="w-full text-left px-3 py-2.5 text-sm hover:bg-primary/5 hover:text-primary transition-colors border-b border-slate-50 last:border-b-0"
                      >
                        <span className="text-slate-400 font-medium">{cp.mainCategory}</span>
                        <span className="text-slate-300 mx-1.5">›</span>
                        <span className="text-slate-700 font-medium">{cp.subCategory}</span>
                      </button>
                    ))}
                  </div>
                )}
                {categoryDropdownOpen && categoryQuery && filteredCategoryPaths.length === 0 && (
                  <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-3 text-sm text-slate-400">
                    No matching categories found
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedCategory && categorySkills.length > 0 && (
            <div>
              <Label>Select Skills <span className="text-slate-400 font-normal">(choose multiple)</span></Label>
              <div className="flex flex-wrap gap-2 mt-1 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-white">
                {categorySkills.map(skill => {
                  const selected = selectedNewSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                        selected
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:border-primary/50 hover:text-primary"
                      }`}
                    >
                      {selected && <span className="mr-1">✓</span>}{skill}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedCategory && categorySkills.length === 0 && (
            <p className="text-xs text-slate-400 italic">All skills from this category have already been added.</p>
          )}

          {pendingRows.length > 0 && (
            <div>
              <Label>Configure Selected Skills</Label>
              <div className="overflow-x-auto mt-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left px-3 py-2 font-semibold text-slate-600 rounded-tl-lg">Skill</th>
                      <th className="text-left px-3 py-2 font-semibold text-slate-600">Level</th>
                      <th className="text-left px-3 py-2 font-semibold text-slate-600">Years Using</th>
                      <th className="text-right px-3 py-2 rounded-tr-lg w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRows.map(row => (
                      <tr key={row.skillName} className="border-b border-slate-100">
                        <td className="px-3 py-2.5">
                          <span className="font-medium text-slate-800">{row.skillName}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={row.proficiencyLevel}
                            onChange={e => updatePendingRow(row.skillName, "proficiencyLevel", e.target.value)}
                            className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                          >
                            {PROFICIENCY.map(p => <option key={p}>{p}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="40"
                              value={row.yearsOfExperience}
                              onChange={e => updatePendingRow(row.skillName, "yearsOfExperience", e.target.value)}
                              className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <span className="text-xs text-slate-400">yr</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button onClick={() => toggleSkill(row.skillName)} className="p-1 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex gap-2 mt-3">
                <Btn onClick={saveAll} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save {pendingRows.length} Skill{pendingRows.length > 1 ? "s" : ""}
                </Btn>
                <Btn variant="ghost" onClick={() => { setSelectedCategory(""); setSelectedNewSkills([]); setPendingRows([]); }}>
                  <X className="w-4 h-4" /> Cancel
                </Btn>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── CERTIFICATIONS ───────────────────────────────────────────────────────────
const blankCert = { certificationTitle: "", issuingOrganization: "", issueDate: "", expiryDate: "" };

export function CertificationsSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data: list = [], isLoading } = useGetCertifications(candidateId);
  const { mutate: add, isPending: adding } = useAddCertification();
  const { mutate: update, isPending: updating } = useUpdateCertification();
  const { mutate: remove } = useDeleteCertification();
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(blankCert);
  const s = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const startNew = () => { setForm(blankCert); setEditId("new"); };
  const startEdit = (c: any) => { setForm({ certificationTitle: c.certificationTitle ?? "", issuingOrganization: c.issuingOrganization ?? "", issueDate: c.issueDate ?? "", expiryDate: c.expiryDate ?? "" }); setEditId(c.id); };
  const cancel = () => { setEditId(null); setForm(blankCert); };
  const save = () => {
    if (!form.certificationTitle || !form.issuingOrganization || !form.issueDate)
      return toast({ title: "Please fill required fields", variant: "destructive" });
    const payload = { ...form, expiryDate: form.expiryDate || null };
    if (editId === "new") {
      add({ id: candidateId, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("certifications"); toast({ title: "Certification added" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    } else {
      update({ id: candidateId, certificationId: editId as number, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("certifications"); toast({ title: "Updated" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      {(list as any[]).length === 0 && editId !== "new" && <EmptyState label="Certification" onAdd={startNew} />}
      {(list as any[]).map((c: any) => editId === c.id ? (
        <Card key={c.id} className="border-primary/30 bg-primary/5">
          <CertForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={updating}>{updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      ) : (
        <Card key={c.id} className="flex items-start justify-between gap-4">
          <div>
            <div className="font-semibold text-slate-900">{c.certificationTitle}</div>
            <div className="text-sm text-slate-500">{c.issuingOrganization}</div>
            <div className="text-xs text-slate-400 mt-1">Issued: {c.issueDate}{c.expiryDate && ` · Expires: ${c.expiryDate}`}</div>
          </div>
          <div className="flex gap-1 shrink-0">
            <Btn variant="ghost" size="sm" onClick={() => startEdit(c)}><Pencil className="w-3.5 h-3.5" /></Btn>
            <Btn variant="danger" size="sm" onClick={() => remove({ id: candidateId, certificationId: c.id }, { onSuccess: () => { invalidate("certifications"); toast({ title: "Removed" }); } })}><Trash2 className="w-3.5 h-3.5" /></Btn>
          </div>
        </Card>
      ))}
      {editId === "new" && (
        <Card className="border-primary/30 bg-primary/5">
          <CertForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={adding}>{adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      )}
      {editId !== "new" && (list as any[]).length > 0 && <Btn variant="outline" onClick={startNew}><Plus className="w-4 h-4" /> Add Certification</Btn>}
    </div>
  );
}
function CertForm({ form, s }: { form: any; s: (k: string, v: any) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><Label required>Certification Title</Label><Input value={form.certificationTitle} onChange={e => s("certificationTitle", e.target.value)} placeholder="AWS Solutions Architect" /></div>
      <div><Label required>Issuing Organization</Label><Input value={form.issuingOrganization} onChange={e => s("issuingOrganization", e.target.value)} placeholder="Amazon Web Services" /></div>
      <div><Label required>Issue Date</Label><Input type="month" value={form.issueDate} onChange={e => s("issueDate", e.target.value)} /></div>
      <div><Label>Expiry Date</Label><Input type="month" value={form.expiryDate} onChange={e => s("expiryDate", e.target.value)} /></div>
    </div>
  );
}

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
const PROJECT_TYPES = ["Professional", "Academic", "Personal"];
const blankProject = { projectTitle: "", projectType: "Professional", description: "", toolsTechnologies: "", roleInProject: "", projectLink: "" };

export function ProjectsSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data: list = [], isLoading } = useGetProjects(candidateId);
  const { mutate: add, isPending: adding } = useAddProject();
  const { mutate: update, isPending: updating } = useUpdateProject();
  const { mutate: remove } = useDeleteProject();
  const [editId, setEditId] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(blankProject);
  const s = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const startNew = () => { setForm(blankProject); setEditId("new"); };
  const startEdit = (p: any) => { setForm({ projectTitle: p.projectTitle ?? "", projectType: p.projectType ?? "Professional", description: p.description ?? "", toolsTechnologies: p.toolsTechnologies ?? "", roleInProject: p.roleInProject ?? "", projectLink: p.projectLink ?? "" }); setEditId(p.id); };
  const cancel = () => { setEditId(null); setForm(blankProject); };
  const save = () => {
    if (!form.projectTitle || !form.description || !form.toolsTechnologies || !form.roleInProject)
      return toast({ title: "Please fill required fields", variant: "destructive" });
    const payload = { ...form, projectLink: form.projectLink || null };
    if (editId === "new") {
      add({ id: candidateId, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("projects"); toast({ title: "Project added" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    } else {
      update({ id: candidateId, projectId: editId as number, data: payload as any }, {
        onSuccess: () => { cancel(); invalidate("projects"); toast({ title: "Updated" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      {(list as any[]).length === 0 && editId !== "new" && <EmptyState label="Project" onAdd={startNew} />}
      {(list as any[]).map((p: any) => editId === p.id ? (
        <Card key={p.id} className="border-primary/30 bg-primary/5">
          <ProjectForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={updating}>{updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      ) : (
        <Card key={p.id} className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-900">{p.projectTitle}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{p.projectType}</span>
            </div>
            <div className="text-sm text-slate-500 mt-1">{p.roleInProject}</div>
            <div className="text-xs text-slate-400">{p.toolsTechnologies}</div>
            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{p.description}</p>
            {p.projectLink && <a href={p.projectLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"><ExternalLink className="w-3 h-3" /> View Project</a>}
          </div>
          <div className="flex gap-1 shrink-0">
            <Btn variant="ghost" size="sm" onClick={() => startEdit(p)}><Pencil className="w-3.5 h-3.5" /></Btn>
            <Btn variant="danger" size="sm" onClick={() => remove({ id: candidateId, projectId: p.id }, { onSuccess: () => { invalidate("projects"); toast({ title: "Removed" }); } })}><Trash2 className="w-3.5 h-3.5" /></Btn>
          </div>
        </Card>
      ))}
      {editId === "new" && (
        <Card className="border-primary/30 bg-primary/5">
          <ProjectForm form={form} s={s} />
          <div className="flex gap-2 mt-4">
            <Btn onClick={save} disabled={adding}>{adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        </Card>
      )}
      {editId !== "new" && (list as any[]).length > 0 && <Btn variant="outline" onClick={startNew}><Plus className="w-4 h-4" /> Add Project</Btn>}
    </div>
  );
}
function ProjectForm({ form, s }: { form: any; s: (k: string, v: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label required>Project Title</Label><Input value={form.projectTitle} onChange={e => s("projectTitle", e.target.value)} placeholder="E-Commerce Platform" /></div>
        <div><Label required>Project Type</Label><Select value={form.projectType} onChange={e => s("projectType", e.target.value)}>{PROJECT_TYPES.map(t => <option key={t}>{t}</option>)}</Select></div>
        <div><Label required>Your Role</Label><Input value={form.roleInProject} onChange={e => s("roleInProject", e.target.value)} placeholder="Lead Developer" /></div>
        <div><Label>Project Link (GitHub / Live)</Label><Input value={form.projectLink} onChange={e => s("projectLink", e.target.value)} placeholder="https://github.com/..." /></div>
      </div>
      <div><Label required>Tools / Technologies</Label><Input value={form.toolsTechnologies} onChange={e => s("toolsTechnologies", e.target.value)} placeholder="React, Node.js, PostgreSQL, Docker" /></div>
      <div><Label required>Description</Label><Textarea rows={4} value={form.description} onChange={e => s("description", e.target.value)} placeholder="Describe the project, its purpose, and your contributions..." /></div>
    </div>
  );
}

// ─── STRENGTHS & IMPROVEMENTS ─────────────────────────────────────────────────
// ─── StrengthForm extracted at module level to prevent React remount on keystroke ─
interface StrengthFormProps {
  form: { type: string; title: string; description: string };
  onField: (k: string, v: string) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  variant: "emerald" | "amber";
}

function StrengthItemForm({ form, onField, onSave, onCancel, saving, variant }: StrengthFormProps) {
  const borderCls = variant === "emerald" ? "border-emerald-300 bg-emerald-50/50" : "border-amber-300 bg-amber-50/50";
  return (
    <Card className={borderCls}>
      <div className="space-y-3">
        <div>
          <Label required>Title</Label>
          <Input
            value={form.title}
            onChange={e => onField("title", e.target.value)}
            placeholder={form.type === "strength" ? "Technical Problem Solving" : "Public Speaking"}
          />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea
            rows={2}
            value={form.description}
            onChange={e => onField("description", e.target.value)}
            placeholder="Brief explanation..."
          />
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <Btn size="sm" onClick={onSave} disabled={saving}>
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Save
        </Btn>
        <Btn size="sm" variant="ghost" onClick={onCancel}><X className="w-3.5 h-3.5" /></Btn>
      </div>
    </Card>
  );
}

export function StrengthsSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data, isLoading } = useGetStrengths(candidateId);
  const strengths: any[] = (data as any)?.strengths ?? [];
  const improvements: any[] = (data as any)?.improvements ?? [];
  const { mutate: add, isPending: adding } = useAddStrength();
  const { mutate: update, isPending: updating } = useUpdateStrength();
  const { mutate: remove } = useDeleteStrength();
  const [editId, setEditId] = useState<number | null>(null);
  const [newType, setNewType] = useState<"strength" | "improvement" | null>(null);
  const [form, setForm] = useState({ type: "strength", title: "", description: "" });

  const onField = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const startNew = (type: "strength" | "improvement") => { setForm({ type, title: "", description: "" }); setNewType(type); setEditId(null); };
  const startEdit = (item: any) => { setForm({ type: item.type, title: item.title, description: item.description ?? "" }); setEditId(item.id); setNewType(null); };
  const cancel = () => { setEditId(null); setNewType(null); };
  const save = () => {
    if (!form.title.trim()) return toast({ title: "Title is required", variant: "destructive" });
    if (newType) {
      add({ id: candidateId, data: form as any }, {
        onSuccess: () => { cancel(); invalidate("strengths"); toast({ title: form.type === "strength" ? "Strength added" : "Improvement area added" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    } else if (editId) {
      update({ id: candidateId, strengthId: editId, data: form as any }, {
        onSuccess: () => { cancel(); invalidate("strengths"); toast({ title: "Updated" }); },
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-slate-800 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-500" /> Strengths</h4>
          {!newType && editId === null && <Btn variant="outline" size="sm" onClick={() => startNew("strength")}><Plus className="w-3.5 h-3.5" /> Add</Btn>}
        </div>
        {strengths.map((item: any) => editId === item.id && form.type === "strength" ? (
          <StrengthItemForm key={`edit-s-${item.id}`} form={form} onField={onField} onSave={save} onCancel={cancel} saving={adding || updating} variant="emerald" />
        ) : (
          <Card key={item.id} className="border-emerald-200 bg-emerald-50/30">
            <div className="flex justify-between gap-2">
              <div>
                <div className="font-medium text-slate-800 text-sm">{item.title}</div>
                {item.description && <div className="text-xs text-slate-500 mt-1">{item.description}</div>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Btn variant="ghost" size="sm" onClick={() => startEdit(item)}><Pencil className="w-3 h-3" /></Btn>
                <Btn variant="ghost" size="sm" onClick={() => remove({ id: candidateId, strengthId: item.id }, { onSuccess: () => { invalidate("strengths"); toast({ title: "Removed" }); } })}><Trash2 className="w-3 h-3 text-red-400" /></Btn>
              </div>
            </div>
          </Card>
        ))}
        {newType === "strength" && <StrengthItemForm form={form} onField={onField} onSave={save} onCancel={cancel} saving={adding} variant="emerald" />}
        {strengths.length === 0 && !newType && editId === null && <div className="text-center py-6 text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">No strengths added yet</div>}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-slate-800 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-amber-500" /> Areas of Improvement</h4>
          {!newType && editId === null && <Btn variant="outline" size="sm" onClick={() => startNew("improvement")}><Plus className="w-3.5 h-3.5" /> Add</Btn>}
        </div>
        {improvements.map((item: any) => editId === item.id && form.type === "improvement" ? (
          <StrengthItemForm key={`edit-i-${item.id}`} form={form} onField={onField} onSave={save} onCancel={cancel} saving={adding || updating} variant="amber" />
        ) : (
          <Card key={item.id} className="border-amber-200 bg-amber-50/30">
            <div className="flex justify-between gap-2">
              <div>
                <div className="font-medium text-slate-800 text-sm">{item.title}</div>
                {item.description && <div className="text-xs text-slate-500 mt-1">{item.description}</div>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Btn variant="ghost" size="sm" onClick={() => startEdit(item)}><Pencil className="w-3 h-3" /></Btn>
                <Btn variant="ghost" size="sm" onClick={() => remove({ id: candidateId, strengthId: item.id }, { onSuccess: () => { invalidate("strengths"); toast({ title: "Removed" }); } })}><Trash2 className="w-3 h-3 text-red-400" /></Btn>
              </div>
            </div>
          </Card>
        ))}
        {newType === "improvement" && <StrengthItemForm form={form} onField={onField} onSave={save} onCancel={cancel} saving={adding} variant="amber" />}
        {improvements.length === 0 && !newType && editId === null && <div className="text-center py-6 text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">No improvement areas added yet</div>}
      </div>
    </div>
  );
}

// ─── JOB PREFERENCES ─────────────────────────────────────────────────────────
const ALL_INDUSTRIES = [
  "Accounting / Finance", "Advertising / PR", "Agriculture / Farming", "Airlines / Aviation",
  "Architecture / Interior Design", "Automotive", "Banking / Financial Services", "BPO / Call Center",
  "Broadcasting / Media", "Chemical / Fertilizers", "Construction / Engineering", "Consulting",
  "Consumer Goods / FMCG", "Defense / Military", "E-Commerce", "Education / Training",
  "Electronics / Electrical", "Energy / Oil & Gas", "Entertainment / Gaming", "Environmental Services",
  "Event Management", "Fashion / Apparel", "Food & Beverage", "Government / Public Sector",
  "Healthcare / Hospital", "Hospitality / Hotel", "Human Resources / Recruitment", "Import / Export",
  "Information Technology", "Insurance", "Internet / E-Services", "Legal / Law Firm",
  "Logistics / Supply Chain", "Manufacturing", "Marketing / Digital Marketing", "Mining / Minerals",
  "NGO / Non-Profit", "Pharmaceutical", "Photography / Videography", "Power / Utilities",
  "Print / Publishing", "Real Estate / Property", "Retail / Wholesale", "Security / Safety",
  "Shipping / Maritime", "Social Media", "Software Development", "Sports / Fitness",
  "Telecom / ISP", "Textile / Garments", "Tourism / Travel", "Transportation",
];
const PAKISTAN_CITIES = [
  "Abbottabad", "Ahmedpur East", "Arifwala", "Attock", "Bahawalnagar", "Bahawalpur",
  "Bannu", "Batagram", "Bhakkar", "Bhalwal", "Bhimber", "Burewala",
  "Chakwal", "Chaman", "Charsadda", "Chiniot", "Chishtian", "Chitral",
  "Dadu", "Daska", "Dera Ghazi Khan", "Dera Ismail Khan", "Dikhan",
  "Faisalabad", "Fateh Jang", "Ghotki", "Gilgit", "Gojra", "Gujranwala",
  "Gujrat", "Gwadar", "Hafizabad", "Haripur", "Hasilpur", "Hassan Abdal",
  "Haveli Lakha", "Hub", "Hyderabad", "Islamabad", "Jacobabad", "Jaranwala",
  "Jatoi", "Jauharabad", "Jhang", "Jhelum", "Kamalia", "Kamoke", "Kandhkot",
  "Karachi", "Kasur", "Khairpur", "Khanewal", "Khanpur", "Kharian",
  "Khushab", "Khuzdar", "Kohat", "Kot Addu", "Kotli", "Kotri",
  "Lahore", "Larkana", "Layyah", "Liaqatpur", "Lodhran", "Loralai",
  "Malakand", "Mandi Bahauddin", "Mansehra", "Mardan", "Mian Channu",
  "Mianwali", "Mingora", "Mirpur", "Mirpur Khas", "Mirpur Mathelo",
  "Multan", "Muridke", "Murree", "Muzaffarabad", "Muzaffargarh",
  "Narowal", "Nawabshah", "Nowshera", "Okara", "Pakpattan",
  "Pano Aqil", "Pasrur", "Peshawar", "Pindi Bhattian", "Pishin",
  "Quetta", "Rahim Yar Khan", "Rajanpur", "Rawalpindi",
  "Sadiqabad", "Sahiwal", "Sambrial", "Sanghar", "Sargodha",
  "Shahdadkot", "Shahdadpur", "Shahkot", "Sheikhupura", "Shikarpur",
  "Sialkot", "Sibi", "Skardu", "Sukkur", "Swabi", "Swat",
  "Talagang", "Tando Adam", "Tando Allahyar", "Tando Muhammad Khan",
  "Tank", "Taxila", "Thatta", "Toba Tek Singh", "Turbat",
  "Umerkot", "Upper Dir", "Vehari", "Wah Cantt", "Wazirabad",
  "Zhob", "Ziarat", "International",
];
const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Remote", "Hybrid", "Contract", "Other"];
const WORK_MODES = ["On-site", "Remote", "Hybrid", "Other"];
const SHIFTS = ["Morning (9am-5pm)", "Evening (2pm-10pm)", "Night (10pm-6am)", "Flexible", "Other"];

function SearchableMultiSelect({ label, options, selected, onChange, disabled }: {
  label: string; options: string[]; selected: string[]; onChange: (v: string[]) => void; disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = query.trim()
    ? options.filter(o => o.toLowerCase().includes(query.toLowerCase()) && !selected.includes(o))
    : options.filter(o => !selected.includes(o));

  const addItem = (item: string) => { onChange([...selected, item]); setQuery(""); };
  const removeItem = (item: string) => onChange(selected.filter(s => s !== item));

  return (
    <div ref={ref}>
      <Label>{label}</Label>
      <div className="mt-1.5 space-y-2">
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selected.map(item => (
              <span key={item} className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-lg">
                {item}
                {!disabled && (
                  <button type="button" onClick={() => removeItem(item)} className="hover:text-red-500 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
        {!disabled && (
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
            />
            {open && filtered.length > 0 && (
              <div className="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg">
                {filtered.slice(0, 50).map(item => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => { addItem(item); setOpen(true); }}
                    className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    {item}
                  </button>
                ))}
                {filtered.length > 50 && (
                  <div className="px-3 py-2 text-xs text-slate-400 border-t">Type to narrow down {filtered.length - 50} more results...</div>
                )}
              </div>
            )}
            {open && query && filtered.length === 0 && (
              <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-3 text-sm text-slate-400">
                No matches found
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function PreferencesSection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data, isLoading } = useGetPreferences(candidateId);
  const { mutate: savePref, isPending } = useUpdatePreferences();
  const [form, setForm] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  const prefs = data as any;
  const cur = form ?? prefs;

  const edit = () => {
    setForm({
      preferredIndustries: prefs?.preferredIndustries ?? [],
      preferredJobTypes: prefs?.preferredJobTypes ?? [],
      preferredWorkModes: prefs?.preferredWorkModes ?? [],
      preferredLocations: prefs?.preferredLocations ?? [],
      expectedSalary: prefs?.expectedSalary ?? "",
      willingToRelocate: prefs?.willingToRelocate ?? false,
      availableToJoin: prefs?.availableToJoin ?? "",
      preferredShiftTiming: prefs?.preferredShiftTiming ?? "",
      otherJobType: prefs?.otherJobType ?? "",
      otherWorkMode: prefs?.otherWorkMode ?? "",
      otherShiftTiming: prefs?.otherShiftTiming ?? "",
      otherIndustry: prefs?.otherIndustry ?? "",
      otherLocation: prefs?.otherLocation ?? "",
    });
    setValidationErrors({});
    setIsEditing(true);
  };
  const cancel = () => { setForm(null); setIsEditing(false); setValidationErrors({}); };
  const toggle = (field: string, val: string) => {
    setForm((p: any) => {
      const newArr = p[field].includes(val) ? p[field].filter((x: string) => x !== val) : [...p[field], val];
      const updated: any = { ...p, [field]: newArr };
      if (val === "Other" && !newArr.includes("Other")) {
        const otherKey = field === "preferredJobTypes" ? "otherJobType" : field === "preferredWorkModes" ? "otherWorkMode" : "";
        if (otherKey) updated[otherKey] = "";
      }
      return updated;
    });
    if (val === "Other") {
      setValidationErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    }
  };

  const handleSave = () => {
    const errors: Record<string, string> = {};
    if ((cur.preferredJobTypes ?? []).includes("Other") && !cur.otherJobType?.trim()) errors.preferredJobTypes = "Please specify your selection";
    if ((cur.preferredWorkModes ?? []).includes("Other") && !cur.otherWorkMode?.trim()) errors.preferredWorkModes = "Please specify your selection";
    if (cur.preferredShiftTiming === "Other" && !cur.otherShiftTiming?.trim()) errors.preferredShiftTiming = "Please specify your selection";
    if ((cur.preferredIndustries ?? []).includes("Other") && !cur.otherIndustry?.trim()) errors.preferredIndustries = "Please specify your selection";
    if ((cur.preferredLocations ?? []).includes("Other") && !cur.otherLocation?.trim()) errors.preferredLocations = "Please specify your selection";
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast({ title: "Please specify your \"Other\" selections", variant: "destructive" });
      return;
    }
    savePref({ id: candidateId, data: cur }, {
      onSuccess: () => { invalidate("preferences"); toast({ title: "Preferences saved" }); cancel(); },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  const otherFieldMap: Record<string, string> = {
    preferredJobTypes: "otherJobType",
    preferredWorkModes: "otherWorkMode",
    preferredIndustries: "otherIndustry",
    preferredLocations: "otherLocation",
  };

  const Chips = ({ label, options, field }: { label: string; options: string[]; field: string }) => {
    const hasOther = (cur?.[field] ?? []).includes("Other");
    const otherKey = otherFieldMap[field];
    return (
      <div>
        <Label>{label}</Label>
        <div className="flex flex-wrap gap-2 mt-1.5">
          {options.map(opt => {
            const on = (cur?.[field] ?? []).includes(opt);
            return (
              <button key={opt} type="button"
                onClick={() => isEditing && toggle(field, opt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${on ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200"} ${isEditing ? "cursor-pointer hover:border-primary" : "cursor-default"}`}>
                {opt}
              </button>
            );
          })}
        </div>
        {hasOther && otherKey && (
          <div className="mt-2">
            {isEditing ? (
              <div>
                <Input
                  value={cur?.[otherKey] ?? ""}
                  onChange={e => { setForm((p: any) => ({ ...p, [otherKey]: e.target.value })); setValidationErrors(prev => { const n = { ...prev }; delete n[field]; return n; }); }}
                  placeholder="Please specify"
                  className={validationErrors[field] ? "border-red-400 focus:ring-red-300" : ""}
                />
                {validationErrors[field] && <p className="text-xs text-red-500 mt-1">{validationErrors[field]}</p>}
              </div>
            ) : (
              <div className="text-sm text-slate-600 mt-1 italic">{cur?.[otherKey] || ""}</div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        {isEditing ? (
          <div className="flex gap-2">
            <Btn onClick={handleSave} disabled={isPending}>{isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save Preferences</Btn>
            <Btn variant="ghost" onClick={cancel}><X className="w-4 h-4" /> Cancel</Btn>
          </div>
        ) : <Btn variant="outline" onClick={edit}><Pencil className="w-4 h-4" /> Edit Preferences</Btn>}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <SearchableMultiSelect
            label="Preferred Industry"
            options={[...ALL_INDUSTRIES, "Other"]}
            selected={cur?.preferredIndustries ?? []}
            onChange={v => {
              if (!isEditing) return;
              setForm((p: any) => ({ ...p, preferredIndustries: v, ...(!v.includes("Other") ? { otherIndustry: "" } : {}) }));
              setValidationErrors(prev => { const n = { ...prev }; delete n.preferredIndustries; return n; });
            }}
            disabled={!isEditing}
          />
          {(cur?.preferredIndustries ?? []).includes("Other") && (
            <div className="mt-2">
              {isEditing ? (
                <div>
                  <Input
                    value={cur?.otherIndustry ?? ""}
                    onChange={e => { setForm((p: any) => ({ ...p, otherIndustry: e.target.value })); setValidationErrors(prev => { const n = { ...prev }; delete n.preferredIndustries; return n; }); }}
                    placeholder="Please specify"
                    className={validationErrors.preferredIndustries ? "border-red-400 focus:ring-red-300" : ""}
                  />
                  {validationErrors.preferredIndustries && <p className="text-xs text-red-500 mt-1">{validationErrors.preferredIndustries}</p>}
                </div>
              ) : (
                <div className="text-sm text-slate-600 italic">{cur?.otherIndustry || ""}</div>
              )}
            </div>
          )}
        </div>
        <Chips label="Preferred Job Type" options={JOB_TYPES} field="preferredJobTypes" />
        <Chips label="Preferred Work Mode" options={WORK_MODES} field="preferredWorkModes" />
        <div>
          <SearchableMultiSelect
            label="Preferred Location"
            options={[...PAKISTAN_CITIES, "Other"]}
            selected={cur?.preferredLocations ?? []}
            onChange={v => {
              if (!isEditing) return;
              setForm((p: any) => ({ ...p, preferredLocations: v, ...(!v.includes("Other") ? { otherLocation: "" } : {}) }));
              setValidationErrors(prev => { const n = { ...prev }; delete n.preferredLocations; return n; });
            }}
            disabled={!isEditing}
          />
          {(cur?.preferredLocations ?? []).includes("Other") && (
            <div className="mt-2">
              {isEditing ? (
                <div>
                  <Input
                    value={cur?.otherLocation ?? ""}
                    onChange={e => { setForm((p: any) => ({ ...p, otherLocation: e.target.value })); setValidationErrors(prev => { const n = { ...prev }; delete n.preferredLocations; return n; }); }}
                    placeholder="Please specify"
                    className={validationErrors.preferredLocations ? "border-red-400 focus:ring-red-300" : ""}
                  />
                  {validationErrors.preferredLocations && <p className="text-xs text-red-500 mt-1">{validationErrors.preferredLocations}</p>}
                </div>
              ) : (
                <div className="text-sm text-slate-600 italic">{cur?.otherLocation || ""}</div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Expected Salary</Label>
          {isEditing ? <Input value={cur?.expectedSalary ?? ""} onChange={e => setForm((p: any) => ({ ...p, expectedSalary: e.target.value }))} placeholder="200,000 PKR / month" /> : <div className="text-sm text-slate-700 mt-1 py-2">{cur?.expectedSalary || "—"}</div>}
        </div>
        <div>
          <Label>Preferred Shift</Label>
          {isEditing ? (
            <div>
              <Select value={cur?.preferredShiftTiming ?? ""} onChange={e => { setForm((p: any) => ({ ...p, preferredShiftTiming: e.target.value, ...(e.target.value !== "Other" ? { otherShiftTiming: "" } : {}) })); setValidationErrors(prev => { const n = { ...prev }; delete n.preferredShiftTiming; return n; }); }}><option value="">Select</option>{SHIFTS.map(sh => <option key={sh}>{sh}</option>)}</Select>
              {cur?.preferredShiftTiming === "Other" && (
                <div className="mt-2">
                  <Input
                    value={cur?.otherShiftTiming ?? ""}
                    onChange={e => { setForm((p: any) => ({ ...p, otherShiftTiming: e.target.value })); setValidationErrors(prev => { const n = { ...prev }; delete n.preferredShiftTiming; return n; }); }}
                    placeholder="Please specify"
                    className={validationErrors.preferredShiftTiming ? "border-red-400 focus:ring-red-300" : ""}
                  />
                  {validationErrors.preferredShiftTiming && <p className="text-xs text-red-500 mt-1">{validationErrors.preferredShiftTiming}</p>}
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-slate-700 mt-1 py-2">
              {cur?.preferredShiftTiming === "Other" && cur?.otherShiftTiming ? `Other: ${cur.otherShiftTiming}` : cur?.preferredShiftTiming || "—"}
            </div>
          )}
        </div>
        <div>
          <Label>Available to Join From</Label>
          {isEditing ? <Input type="date" value={cur?.availableToJoin ?? ""} onChange={e => setForm((p: any) => ({ ...p, availableToJoin: e.target.value }))} /> : <div className="text-sm text-slate-700 mt-1 py-2">{cur?.availableToJoin || "—"}</div>}
        </div>
        <div>
          <Label>Willing to Relocate</Label>
          <div className="mt-2">
            {isEditing ? (
              <button type="button" onClick={() => setForm((p: any) => ({ ...p, willingToRelocate: !p.willingToRelocate }))}>
                {cur?.willingToRelocate ? <ToggleRight className="w-8 h-8 text-primary" /> : <ToggleLeft className="w-8 h-8 text-slate-300" />}
              </button>
            ) : null}
            <span className="ml-2 text-sm text-slate-700">{cur?.willingToRelocate ? "Yes, willing to relocate" : "No"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PRIVACY & SECURITY ───────────────────────────────────────────────────────
export function PrivacySection({ candidateId }: { candidateId: number }) {
  const { toast } = useToast();
  const invalidate = useInvalidate(candidateId);
  const { data, isLoading } = useGetPrivacySettings(candidateId);
  const { mutate: updatePrivacy, isPending: savingPrivacy } = useUpdatePrivacySettings();
  const { data: sec, isLoading: secLoading } = useGetSecuritySettings(candidateId);
  const { mutate: updateSec, isPending: savingSec } = useUpdateSecuritySettings();

  const privacy = data as any;
  const security = sec as any;

  if (isLoading || secLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h4 className="font-semibold text-slate-800 mb-4">Profile Visibility</h4>
        <div className="grid sm:grid-cols-2 gap-4">
          {["public", "private"].map(vis => (
            <button key={vis} type="button"
              onClick={() => updatePrivacy({ id: candidateId, data: { profileVisibility: vis } }, {
                onSuccess: () => { invalidate("privacy"); toast({ title: `Profile set to ${vis}` }); },
              })}
              className={`text-left p-5 rounded-2xl border-2 transition-all ${privacy?.profileVisibility === vis ? "border-primary bg-primary/5" : "border-slate-200 hover:border-slate-300"}`}>
              <div className="font-semibold capitalize text-slate-900 mb-1">{vis === "public" ? "🌐 Public" : "🔒 Private"}</div>
              <div className="text-xs text-slate-500">{vis === "public" ? "Visible to all recruiters and employers." : "Hidden from recruiters. Only you can see it."}</div>
              {privacy?.profileVisibility === vis && <div className="mt-2 text-xs text-primary font-medium">✓ Currently selected</div>}
            </button>
          ))}
        </div>
        {savingPrivacy && <div className="text-xs text-slate-400 mt-2 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Saving...</div>}
      </div>

      <div>
        <h4 className="font-semibold text-slate-800 mb-4">Notification Preferences</h4>
        <div className="space-y-3">
          {[
            { key: "emailNotifications", label: "Email Notifications", desc: "Job alerts, application updates, and messages via email" },
            { key: "whatsappNotifications", label: "WhatsApp Notifications", desc: "Receive notifications via WhatsApp" },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="font-medium text-slate-800 text-sm">{label}</div>
                <div className="text-xs text-slate-500">{desc}</div>
              </div>
              <button type="button" onClick={() => {
                const newVal = key === "emailNotifications"
                  ? { emailNotifications: !security?.emailNotifications, whatsappNotifications: security?.whatsappNotifications ?? false }
                  : { emailNotifications: security?.emailNotifications ?? true, whatsappNotifications: !security?.whatsappNotifications };
                updateSec({ id: candidateId, data: newVal }, {
                  onSuccess: () => { invalidate("security"); toast({ title: "Settings saved" }); },
                });
              }}>
                {security?.[key] ? <ToggleRight className="w-8 h-8 text-primary" /> : <ToggleLeft className="w-8 h-8 text-slate-300" />}
              </button>
            </div>
          ))}
        </div>
        {savingSec && <div className="text-xs text-slate-400 mt-2 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Saving...</div>}
      </div>
    </div>
  );
}

// ─── PROFILE INSIGHTS (shown at top of dashboard) ─────────────────────────────
export function InsightsSection({ candidateId }: { candidateId: number }) {
  const { data, isLoading } = useGetInsights(candidateId);
  const insights = data as any;

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;
  if (!insights) return <div className="text-slate-400 text-sm text-center py-8">No insights available yet.</div>;

  const sections = [
    { label: "Basic Profile", done: insights.basicInfoComplete },
    { label: "Education", done: insights.educationComplete },
    { label: "Experience", done: insights.experienceComplete },
    { label: "Skills (3+)", done: insights.skillsComplete },
    { label: "Certifications", done: insights.certificationsComplete },
    { label: "Projects", done: insights.projectsComplete },
    { label: "Job Preferences", done: insights.preferencesComplete },
  ];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
          <div className="text-xs text-blue-600 font-semibold mb-1">Profile Completion</div>
          <div className="text-4xl font-bold text-blue-700">{insights.completionPercentage}<span className="text-lg">%</span></div>
          <Progress value={insights.completionPercentage} className="h-2 mt-3 bg-blue-100" />
        </div>
        <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100">
          <div className="text-xs text-indigo-600 font-semibold mb-1">Resume Score</div>
          <div className="text-4xl font-bold text-indigo-700">{insights.resumeScore ?? "—"}<span className="text-lg text-indigo-400">/100</span></div>
        </div>
        <div className="bg-teal-50 rounded-2xl p-5 border border-teal-100">
          <div className="text-xs text-teal-600 font-semibold mb-1">AI Job Match</div>
          <div className="text-4xl font-bold text-teal-700">{insights.aiJobMatchScore ?? "—"}<span className="text-lg text-teal-400">%</span></div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold text-slate-800 mb-3">Section Completion</h4>
          <div className="space-y-2">
            {sections.map(({ label, done }) => (
              <div key={label} className="flex items-center gap-3 text-sm">
                {done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />}
                <span className={done ? "text-slate-700" : "text-slate-400"}>{label}</span>
              </div>
            ))}
          </div>
        </div>
        {(insights.aiSuggestions?.length ?? 0) > 0 && (
          <div>
            <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Brain className="w-4 h-4 text-indigo-500" /> AI Suggestions</h4>
            <ul className="space-y-2">
              {insights.aiSuggestions.map((sg: string, i: number) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600"><Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />{sg}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {(insights.missingSections?.length ?? 0) > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="text-sm font-semibold text-amber-800 mb-2">Complete these sections to improve your score:</div>
          <div className="flex flex-wrap gap-2">
            {insights.missingSections.map((sec: string) => (
              <span key={sec} className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">{sec}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CV DOWNLOAD ─────────────────────────────────────────────────────────────
export function CVDownloadSection({ candidateId }: { candidateId: number }) {
  const { data, isLoading } = useGetDocuments(candidateId);
  const [generating, setGenerating] = useState(false);

  const handleDownload = () => {
    setGenerating(true);
    const base = window.location.origin + (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
    const w = window.open(`${base}/candidate/${candidateId}/cv`, "_blank");
    if (w) {
      w.addEventListener("load", () => { w.print(); });
    }
    setTimeout(() => setGenerating(false), 2000);
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>;

  const completionHint = (data as any)?.length === 0;

  return (
    <div className="space-y-6">
      <div className="p-8 bg-gradient-to-br from-primary/5 to-blue-50 rounded-2xl border border-primary/20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-primary" />
        </div>
        <h4 className="font-bold text-slate-800 text-lg mb-2">Download Your CV as PDF</h4>
        <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">
          Generate a professional, print-ready CV from your profile. Complete all sections for the best result.
        </p>
        <Btn onClick={handleDownload} disabled={generating} className="px-8 py-3 text-base rounded-xl shadow-md">
          {generating ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Download className="w-5 h-5 mr-2" />}
          {generating ? "Preparing CV…" : "Download CV (PDF)"}
        </Btn>
      </div>

      <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl">
        <h5 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Tips for the best CV
        </h5>
        <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
          <li>Fill in all 12 profile sections for a complete CV</li>
          <li>Add at least 2 work experience entries</li>
          <li>Include 5+ skills for stronger recruiter visibility</li>
          <li>Add a professional overview (50–150 words recommended)</li>
        </ul>
      </div>
    </div>
  );
}
