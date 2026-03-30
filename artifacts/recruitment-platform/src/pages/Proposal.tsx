import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "wouter";
import {
  Building2, MapPin, Phone, Mail, Globe, Briefcase, FileText,
  CheckCircle, Clock, Shield, Users, Star, Send, MessageSquare,
  Package, CreditCard, AlertCircle, Loader2, Edit3, Save, X,
  ChevronDown, Plus, Trash2, GraduationCap
} from "lucide-react";

const API = `${import.meta.env.BASE_URL}api/employers`;

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  in_review: { label: "In Review", color: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", color: "bg-green-100 text-green-700" },
  converted: { label: "Converted", color: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
  on_hold: { label: "On Hold", color: "bg-slate-100 text-slate-700" },
};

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

const PACKAGES = [
  {
    id: "starter",
    name: "Starter Hiring Plan",
    price: "PKR 10,000",
    tagline: "Quick access to qualified candidates",
    features: [
      "Job posting on our hiring platform",
      "Targeted ad campaigns to attract candidates",
      "Smart candidate sourcing based on your requirements",
      "Top 5 pre-screened CVs delivered to you",
    ],
  },
  {
    id: "professional",
    name: "Professional Hiring Plan",
    price: "Half Salary Commission",
    tagline: "Expert shortlisting & interviewing support",
    popular: true,
    features: [
      "Job posting on our platform",
      "Targeted ad campaigns to reach the right audience",
      "Advanced candidate sourcing & screening",
      "HR-led interviews by our expert recruitment team",
      "Final selection of the most suitable candidate",
    ],
  },
  {
    id: "premium",
    name: "Premium Hiring Plan",
    price: "Full Salary Commission",
    tagline: "Zero hassle, guaranteed results",
    features: [
      "Job posting + targeted ad campaigns",
      "Deep candidate sourcing, screening & shortlisting",
      "End-to-end HR-managed interviews & hiring",
      "Full documentation & verification handling",
      "2 FREE replacements within 30 days",
    ],
  },
];

const PAYMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  unpaid: { label: "Unpaid", color: "bg-red-100 text-red-700" },
  partial: { label: "Partially Paid", color: "bg-amber-100 text-amber-700" },
  paid: { label: "Paid", color: "bg-green-100 text-green-700" },
};

interface Comment {
  id: number;
  name: string;
  comment: string;
  createdAt: string;
}

interface SkillCategory {
  id: number;
  name: string;
  subcategories: { id: number; name: string; skills: { id: number; name: string }[] }[];
}

function EditableField({ label, value, onSave, type = "text", multiline = false }: {
  label: string; value: string; onSave: (v: string) => void; type?: string; multiline?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");
  useEffect(() => setVal(value || ""), [value]);

  if (!editing) {
    return (
      <div className="group relative">
        <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</span>
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-700 flex-1">{value || <span className="text-slate-300 italic">Not specified</span>}</span>
          <button onClick={() => setEditing(true)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 rounded">
            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</span>
      <div className="flex items-center gap-2">
        {multiline ? (
          <textarea value={val} onChange={e => setVal(e.target.value)} rows={3}
            className="flex-1 px-2 py-1.5 text-sm border border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white resize-none" />
        ) : (
          <input type={type} value={val} onChange={e => setVal(e.target.value)}
            className="flex-1 px-2 py-1.5 text-sm border border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white" />
        )}
        <button onClick={() => { onSave(val); setEditing(false); }} className="p-1.5 bg-primary text-white rounded-lg hover:bg-primary/90">
          <Save className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { setVal(value || ""); setEditing(false); }} className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function EditableSelect({ label, value, options, onSave }: {
  label: string; value: string; options: { value: string; label: string }[]; onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");
  useEffect(() => setVal(value || ""), [value]);
  const display = options.find(o => o.value === value)?.label || value || "Not specified";

  if (!editing) {
    return (
      <div className="group relative">
        <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</span>
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-700 flex-1">{display}</span>
          <button onClick={() => setEditing(true)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 rounded">
            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</span>
      <div className="flex items-center gap-2">
        <select value={val} onChange={e => setVal(e.target.value)}
          className="flex-1 px-2 py-1.5 text-sm border border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white">
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={() => { onSave(val); setEditing(false); }} className="p-1.5 bg-primary text-white rounded-lg hover:bg-primary/90">
          <Save className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { setVal(value || ""); setEditing(false); }} className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function SkillsPicker({ selectedSkills, onSave }: { selectedSkills: string[]; onSave: (skills: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [selected, setSelected] = useState<string[]>(selectedSkills);
  const [search, setSearch] = useState("");
  const [expandedCat, setExpandedCat] = useState<number | null>(null);

  useEffect(() => { setSelected(selectedSkills); }, [selectedSkills]);

  useEffect(() => {
    if (open && categories.length === 0) {
      fetch(`${API}/proposal/skills/all`).then(r => r.json()).then(setCategories).catch(() => {});
    }
  }, [open]);

  const toggleSkill = (name: string) => {
    setSelected(prev => prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]);
  };

  const filteredCategories = categories.map(cat => ({
    ...cat,
    subcategories: cat.subcategories.map(sub => ({
      ...sub,
      skills: sub.skills.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase())),
    })).filter(sub => sub.skills.length > 0),
  })).filter(cat => cat.subcategories.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-700">Required Skills</h3>
        <button onClick={() => setOpen(!open)} className="text-xs text-primary hover:underline flex items-center gap-1">
          <Edit3 className="w-3 h-3" /> {open ? "Close" : "Edit Skills"}
        </button>
      </div>

      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-3">
          {selected.map((s, i) => (
            <span key={i} className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-medium rounded-full flex items-center gap-1.5">
              {s}
              {open && (
                <button onClick={() => toggleSkill(s)} className="hover:text-red-500">
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic mb-3">No skills selected yet. Click "Edit Skills" to add.</p>
      )}

      {open && (
        <div className="border border-primary/20 rounded-lg bg-white p-4 space-y-3">
          <input type="text" placeholder="Search skills..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" />
          <div className="max-h-64 overflow-y-auto space-y-2">
            {filteredCategories.map(cat => (
              <div key={cat.id}>
                <button onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                  className="w-full text-left px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded flex items-center gap-1.5">
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedCat === cat.id ? "" : "-rotate-90"}`} />
                  {cat.name}
                </button>
                {expandedCat === cat.id && cat.subcategories.map(sub => (
                  <div key={sub.id} className="ml-5 mb-2">
                    <p className="text-xs font-medium text-slate-500 mb-1">{sub.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sub.skills.map(skill => (
                        <button key={skill.id} onClick={() => toggleSkill(skill.name)}
                          className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                            selected.includes(skill.name)
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-slate-600 border-slate-200 hover:border-primary hover:text-primary"
                          }`}>
                          {skill.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {filteredCategories.length === 0 && <p className="text-xs text-slate-400 text-center py-2">No skills found</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t">
            <button onClick={() => { setSelected(selectedSkills); setOpen(false); }}
              className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200">Cancel</button>
            <button onClick={() => { onSave(selected); setOpen(false); }}
              className="px-3 py-1.5 text-xs bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-1">
              <Save className="w-3 h-3" /> Save Skills</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Proposal() {
  const { id } = useParams<{ id: string }>();
  const [proposal, setProposal] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`${API}/proposal/${id}`).then(r => r.json()),
      fetch(`${API}/proposal/${id}/comments`).then(r => r.json()),
    ]).then(([p, c]) => {
      if (p.error) { setError(p.error); setLoading(false); return; }
      setProposal(p);
      setComments(Array.isArray(c) ? c : []);
      setLoading(false);
    }).catch(() => { setError("Failed to load proposal"); setLoading(false); });
  }, [id]);

  const updateField = async (field: string, value: any) => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/proposal/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const data = await res.json();
      if (!res.ok) { setSaveMsg("Failed to save"); setTimeout(() => setSaveMsg(""), 3000); return; }
      setProposal((prev: any) => ({ ...prev, ...data }));
      setSaveMsg("Saved!");
      setTimeout(() => setSaveMsg(""), 2000);
    } catch { setSaveMsg("Failed to save"); setTimeout(() => setSaveMsg(""), 3000); }
    finally { setSaving(false); }
  };

  const updateMultipleFields = async (fields: Record<string, any>) => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/proposal/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) { setSaveMsg("Failed to save"); setTimeout(() => setSaveMsg(""), 3000); return; }
      setProposal((prev: any) => ({ ...prev, ...data }));
      setSaveMsg("Saved!");
      setTimeout(() => setSaveMsg(""), 2000);
    } catch { setSaveMsg("Failed to save"); setTimeout(() => setSaveMsg(""), 3000); }
    finally { setSaving(false); }
  };

  const handlePostComment = async () => {
    if (!commentName.trim() || !commentText.trim()) return;
    setPosting(true);
    try {
      const res = await fetch(`${API}/proposal/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: commentName.trim(), comment: commentText.trim() }),
      });
      const data = await res.json();
      if (data.id) {
        setComments(prev => [data, ...prev]);
        setCommentName("");
        setCommentText("");
        setCommentSuccess(true);
        setTimeout(() => setCommentSuccess(false), 3000);
      }
    } catch {} finally { setPosting(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Proposal Not Found</h2>
          <p className="text-slate-500">{error || "This proposal does not exist or has been removed."}</p>
        </div>
      </div>
    );
  }

  const status = STATUS_LABELS[proposal.status] || STATUS_LABELS.submitted;
  const paymentStatus = PAYMENT_STATUS_LABELS[proposal.paymentStatus] || PAYMENT_STATUS_LABELS.unpaid;
  const payments = (proposal.payments as any[]) || [];
  const skills = (proposal.requiredSkills as string[]) || [];
  const selectedPkg = PACKAGES.find(p => p.id === proposal.selectedPackage);
  const currentStage = JOB_STAGES.find(s => s.id === (proposal.jobStage || "requirement")) || JOB_STAGES[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 print:border-none">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-10 sm:h-12" />
            </div>
            <div className="flex-1 text-sm text-slate-500 sm:text-right space-y-0.5">
              <p className="font-medium text-slate-700">GetHired360</p>
              <p>Islamabad, Pakistan | Hull, UK</p>
              <p>0325 5088848 | 0326 5088848</p>
              <p>info@gethired360.com</p>
            </div>
          </div>
        </div>
      </div>

      {saving && (
        <div className="fixed top-4 right-4 z-50 bg-primary text-white px-4 py-2 rounded-lg shadow-lg text-sm flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
        </div>
      )}
      {saveMsg && !saving && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-sm ${saveMsg === "Saved!" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
          {saveMsg}
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex-1">
              <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-2">Job Requirement</p>
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{proposal.jobTitle}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>{status.label}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> {proposal.companyName}</span>
                {proposal.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {proposal.location}</span>}
                {proposal.jobType && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {proposal.jobType}</span>}
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Ref: GH360-REQ-{String(proposal.id).padStart(4, "0")}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" /> Job Stage
          </h2>
          <p className="text-xs text-slate-500 mb-2">Click a stage to update the current job status.</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {JOB_STAGES.map((stage, idx) => {
              const isActive = stage.id === currentStage.id;
              const isPast = JOB_STAGES.indexOf(currentStage) > idx;
              return (
                <div key={stage.id} className="flex items-center gap-1">
                  <button onClick={() => updateField("jobStage", stage.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer hover:shadow-sm ${
                    isActive ? `${stage.color} ring-2 ring-primary/30` : isPast ? "bg-green-50 text-green-600 hover:bg-green-100" : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  }`}>
                    {isPast && <CheckCircle className="w-3 h-3 inline mr-1" />}
                    {stage.label}
                  </button>
                  {idx < JOB_STAGES.length - 1 && <span className="text-slate-300 text-xs">→</span>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" /> Employer Information
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <EditableField label="Company" value={proposal.companyName} onSave={v => updateField("companyName", v)} />
            <EditableField label="Contact Person" value={proposal.contactPerson || ""} onSave={v => updateField("contactPerson", v)} />
            <EditableField label="Location" value={proposal.location || ""} onSave={v => updateField("location", v)} />
            <EditableField label="Email" value={proposal.contactEmail || ""} onSave={v => updateField("contactEmail", v)} type="email" />
            <EditableField label="Phone" value={proposal.contactPhone || ""} onSave={v => updateField("contactPhone", v)} type="tel" />
            {proposal.employer?.website && (
              <div>
                <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Website</span>
                <a href={proposal.employer.website} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> {proposal.employer.website}
                </a>
              </div>
            )}
          </div>
          <div className="mt-4">
            <EditableField label="Company Complete Address" value={proposal.companyAddress || ""} onSave={v => updateField("companyAddress", v)} multiline />
          </div>
          {proposal.workMode === "On-site" && proposal.companyAddress && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
              <p className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> On-site Work Location
              </p>
              <p className="text-sm text-blue-800 mt-1">{proposal.companyAddress}</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" /> Job Details
          </h2>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableField label="Positions" value={String(proposal.numberOfPositions || 1)} onSave={v => updateField("numberOfPositions", parseInt(v) || 1)} type="number" />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableSelect label="Job Type" value={proposal.jobType || "Full-time"}
                  options={[{ value: "Full-time", label: "Full-time" }, { value: "Part-time", label: "Part-time" }, { value: "Contract", label: "Contract" }, { value: "Freelance", label: "Freelance" }, { value: "Internship", label: "Internship" }]}
                  onSave={v => updateField("jobType", v)} />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableSelect label="Work Mode" value={proposal.workMode || "On-site"}
                  options={[{ value: "On-site", label: "On-site" }, { value: "Remote", label: "Remote" }, { value: "Hybrid", label: "Hybrid" }]}
                  onSave={v => updateField("workMode", v)} />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableField label="Experience (Years)" value={`${proposal.experienceMin || 0} - ${proposal.experienceMax || "5+"}`}
                  onSave={v => {
                    const parts = v.split("-").map(s => s.trim().replace("+", ""));
                    updateMultipleFields({ experienceMin: parseInt(parts[0]) || 0, experienceMax: parseInt(parts[1]) || null });
                  }} />
              </div>
            </div>

            {proposal.workMode === "On-site" && (
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <EditableField label="Detailed Office Address (for on-site role)" value={proposal.companyAddress || proposal.location || ""} onSave={v => updateField("companyAddress", v)} multiline />
              </div>
            )}

            <EditableField label="Job Title" value={proposal.jobTitle || ""} onSave={v => updateField("jobTitle", v)} />
            <EditableField label="Department" value={proposal.department || ""} onSave={v => updateField("department", v)} />
            <EditableField label="Job Description" value={proposal.jobDescription || ""} onSave={v => updateField("jobDescription", v)} multiline />
            <EditableField label="Key Responsibilities" value={proposal.responsibilities || ""} onSave={v => updateField("responsibilities", v)} multiline />

            <SkillsPicker selectedSkills={skills} onSave={s => updateField("requiredSkills", s)} />

            <EditableField label="Education Requirement" value={proposal.requiredEducation || ""} onSave={v => updateField("requiredEducation", v)} />
            <EditableField label="Required Degree" value={proposal.requiredDegree || ""} onSave={v => updateField("requiredDegree", v)} />
            <EditableField label="Additional Requirements" value={proposal.additionalRequirements || ""} onSave={v => updateField("additionalRequirements", v)} multiline />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Compensation & Benefits
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Compensation</h3>
              <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                <EditableField label="Salary Range" value={
                  proposal.salaryNegotiable ? "Negotiable"
                    : proposal.salaryMin || proposal.salaryMax
                      ? `${proposal.salaryMin || 0} - ${proposal.salaryMax || 0}`
                      : ""
                } onSave={v => {
                  if (v.toLowerCase() === "negotiable") {
                    updateMultipleFields({ salaryNegotiable: true });
                  } else {
                    const parts = v.split("-").map(s => parseInt(s.trim().replace(/,/g, "")) || 0);
                    updateMultipleFields({ salaryMin: parts[0] || 0, salaryMax: parts[1] || 0, salaryNegotiable: false });
                  }
                }} />
                <EditableField label="Expected Joining Date" value={proposal.joiningDate || ""} onSave={v => updateField("joiningDate", v)} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Benefits</h3>
              <EditableField label="" value={proposal.benefits || ""} onSave={v => updateField("benefits", v)} multiline />
              {proposal.benefits && (
                <div className="space-y-1.5 mt-2">
                  {proposal.benefits.split("\n").filter((l: string) => l.trim()).map((line: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <Star className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>{line.replace(/^[-•*]\s*/, "")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Selection of Package
          </h2>
          <p className="text-xs text-slate-500 mb-4">Click on a package to select it as your preferred hiring plan.</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {PACKAGES.map(pkg => {
              const isSelected = proposal.selectedPackage === pkg.id;
              return (
                <button
                  key={pkg.id}
                  onClick={() => updateField("selectedPackage", pkg.id)}
                  className={`relative rounded-xl border-2 p-5 transition-all text-left hover:shadow-md ${
                    isSelected
                      ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                      : "border-slate-200 bg-white hover:border-primary/40"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded-full">Most Popular</span>
                    </div>
                  )}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <h3 className="font-bold text-slate-800 text-sm mb-1">{pkg.name}</h3>
                  <p className="text-lg font-bold text-primary mb-1">{pkg.price}</p>
                  <p className="text-xs text-slate-500 mb-3">{pkg.tagline}</p>
                  <ul className="space-y-1.5">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <CheckCircle className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
          {!proposal.selectedPackage && (
            <p className="text-xs text-slate-400 mt-3 text-center">Click on a package above to select your preferred plan.</p>
          )}
          {proposal.selectedPackage && (
            <p className="text-xs text-green-600 mt-3 text-center font-medium flex items-center justify-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> {PACKAGES.find(p => p.id === proposal.selectedPackage)?.name} selected
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Payment Information
          </h2>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-slate-500">Payment Status:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentStatus.color}`}>{paymentStatus.label}</span>
          </div>
          {proposal.proposedCharges && (
            <div className="bg-slate-50 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Proposed Charges</span>
                <span className="font-bold text-slate-800">PKR {Number(proposal.proposedCharges).toLocaleString()}</span>
              </div>
              {proposal.chargesType && (
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-slate-500">Charges Type</span>
                  <span className="font-medium text-slate-700 capitalize">{proposal.chargesType.replace(/_/g, " ")}</span>
                </div>
              )}
              {proposal.chargesNotes && (
                <p className="text-xs text-slate-500 mt-2 border-t border-slate-200 pt-2">{proposal.chargesNotes}</p>
              )}
            </div>
          )}
          {payments.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Amount</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Method</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((p: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 text-slate-700">{p.date || "—"}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">PKR {Number(p.amount || 0).toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-slate-600 capitalize">{p.method || "—"}</td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.status === "completed" ? "bg-green-100 text-green-700"
                            : p.status === "pending" ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>{p.status || "pending"}</span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 text-xs">{p.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">No payment records available.</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" /> Comments
          </h2>

          <div className="bg-slate-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Leave a Comment</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Your name"
                value={commentName}
                onChange={e => setCommentName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
              />
              <textarea
                placeholder="Write your comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white resize-none"
              />
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePostComment}
                  disabled={posting || !commentName.trim() || !commentText.trim()}
                  className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> {posting ? "Posting..." : "Post Comment"}
                </button>
                {commentSuccess && (
                  <span className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Comment posted!
                  </span>
                )}
              </div>
            </div>
          </div>

          {comments.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Comments ({comments.length})</h3>
              <div className="space-y-3">
                {comments.map(c => (
                  <div key={c.id} className="border-b border-slate-100 pb-3 last:border-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm text-slate-800">{c.name}</span>
                      <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                    <p className="text-sm text-slate-600">{c.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="bg-slate-900 text-white py-10 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-8 brightness-0 invert" />
              <span className="text-sm text-slate-400">Pakistan's intelligent recruitment platform</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-6 pt-6 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} GetHired360. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
