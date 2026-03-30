import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, Link, useLocation } from "wouter";
import {
  Building2, MapPin, Phone, Mail, Globe, Briefcase, FileText,
  CheckCircle, Clock, Shield, Users, Star, Send, MessageSquare,
  Package, CreditCard, AlertCircle, Loader2, Edit3, Save, X,
  ChevronDown, Plus, Trash2, GraduationCap, Home, ChevronRight,
  Zap, Target, Award, PhoneCall, LogIn, Lock, ToggleLeft, ToggleRight, Calculator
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

function EditableField({ label, value, onSave, type = "text", multiline = false, placeholder, disabled = false }: {
  label: string; value: string; onSave: (v: string) => void; type?: string; multiline?: boolean; placeholder?: string; disabled?: boolean;
}) {
  const [val, setVal] = useState(value || "");
  const origRef = useRef(value || "");
  useEffect(() => { setVal(value || ""); origRef.current = value || ""; }, [value]);

  const handleBlur = () => {
    if (val.trim() !== origRef.current.trim()) {
      onSave(val);
      origRef.current = val;
    }
  };

  const ph = placeholder || `Enter ${label.toLowerCase()}`;

  return (
    <div>
      {label && <label className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</label>}
      {multiline ? (
        <textarea value={val} onChange={e => setVal(e.target.value)} onBlur={handleBlur} rows={3} placeholder={ph} disabled={disabled}
          className={`w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white resize-none transition-colors placeholder:text-slate-300 ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : ""}`} />
      ) : (
        <input type={type} value={val} onChange={e => setVal(e.target.value)} onBlur={handleBlur} placeholder={ph} disabled={disabled}
          className={`w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors placeholder:text-slate-300 ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : ""}`} />
      )}
    </div>
  );
}

function EditableSelect({ label, value, options, onSave, disabled = false }: {
  label: string; value: string; options: { value: string; label: string }[]; onSave: (v: string) => void; disabled?: boolean;
}) {
  return (
    <div>
      {label && <label className="text-slate-400 text-xs uppercase tracking-wide block mb-1">{label}</label>}
      <select value={value} onChange={e => onSave(e.target.value)} disabled={disabled}
        className={`w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : ""}`}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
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
                {expandedCat === cat.id && (
                  <div className="ml-5 flex flex-wrap gap-1.5 mt-1 mb-2">
                    {cat.subcategories.flatMap(sub => sub.skills).map(skill => (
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
                )}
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
  const [, navigate] = useLocation();
  const [proposal, setProposal] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const isLoggedIn = useMemo(() => !!localStorage.getItem("employerId"), []);
  const employerName = useMemo(() => localStorage.getItem("employerName") || "Employer", []);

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
    if (!isLoggedIn || !commentText.trim()) return;
    setPosting(true);
    try {
      const res = await fetch(`${API}/proposal/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: employerName, comment: commentText.trim() }),
      });
      const data = await res.json();
      if (data.id) {
        setComments(prev => [data, ...prev]);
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
        <nav className="flex items-center gap-1.5 text-sm text-slate-500">
          <Link href="/" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Home className="w-3.5 h-3.5" /> Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <Link href="/services" className="hover:text-primary transition-colors">Services</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-slate-800 font-medium">Job Requirement</span>
        </nav>

        {isLoggedIn ? (
          <div className="bg-gradient-to-r from-primary/5 via-emerald-50 to-primary/5 rounded-xl border border-primary/15 p-6 sm:p-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">Your Job Requirement Details</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Welcome back, <span className="font-semibold text-slate-800">{employerName}</span>. You can review and update any section below — all changes are saved automatically.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-primary/10">
                <div className="flex items-center gap-2.5 text-sm">
                  <div className="w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 text-xs">Edit Any Field</p>
                    <p className="text-[11px] text-slate-500">Click on any field to update</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <div className="w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 text-xs">Track Progress</p>
                    <p className="text-[11px] text-slate-500">View your hiring stage below</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <div className="w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 text-xs">Leave Comments</p>
                    <p className="text-[11px] text-slate-500">Communicate with our team</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-amber-50 via-orange-50/50 to-amber-50 rounded-xl border border-amber-200/60 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-slate-900 mb-1">Sign In to Edit & Comment</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  You're viewing this job requirement in read-only mode. Sign in to your employer account to edit details, select packages, and leave comments.
                </p>
              </div>
              <a href={`/employer-login?redirect=/proposal/${id}`} className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md shadow-primary/20 whitespace-nowrap">
                <LogIn className="w-4 h-4" /> Sign In
              </a>
            </div>
          </div>
        )}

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
          <div className="flex flex-wrap gap-2 mt-3">
            {JOB_STAGES.map((stage, idx) => {
              const isActive = stage.id === currentStage.id;
              const isPast = JOB_STAGES.indexOf(currentStage) > idx;
              return (
                <div key={stage.id} className="flex items-center gap-1">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                    isActive ? `${stage.color} ring-2 ring-primary/30` : isPast ? "bg-green-50 text-green-600" : "bg-slate-50 text-slate-400"
                  }`}>
                    {isPast && <CheckCircle className="w-3 h-3 inline mr-1" />}
                    {stage.label}
                  </span>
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
            <EditableField label="Company" value={proposal.companyName} onSave={v => updateField("companyName", v)} disabled={!isLoggedIn} />
            <EditableField label="Contact Person" value={proposal.contactPerson || ""} onSave={v => updateField("contactPerson", v)} disabled={!isLoggedIn} />
            <EditableField label="Location" value={proposal.location || ""} onSave={v => updateField("location", v)} disabled={!isLoggedIn} />
            <EditableField label="Email" value={proposal.contactEmail || ""} onSave={v => updateField("contactEmail", v)} type="email" disabled={!isLoggedIn} />
            <EditableField label="Phone" value={proposal.contactPhone || ""} onSave={v => updateField("contactPhone", v)} type="tel" disabled={!isLoggedIn} />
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
            <EditableField label="Company Complete Address" value={proposal.companyAddress || ""} onSave={v => updateField("companyAddress", v)} multiline disabled={!isLoggedIn} />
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
                <EditableField label="Positions" value={String(proposal.numberOfPositions || 1)} onSave={v => updateField("numberOfPositions", parseInt(v) || 1)} type="number" disabled={!isLoggedIn} />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableSelect label="Job Type" value={proposal.jobType || "Full-time"}
                  options={[{ value: "Full-time", label: "Full-time" }, { value: "Part-time", label: "Part-time" }, { value: "Contract", label: "Contract" }, { value: "Freelance", label: "Freelance" }, { value: "Internship", label: "Internship" }]}
                  onSave={v => updateField("jobType", v)} disabled={!isLoggedIn} />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableSelect label="Work Mode" value={proposal.workMode || "On-site"}
                  options={[{ value: "On-site", label: "On-site" }, { value: "Remote", label: "Remote" }, { value: "Hybrid", label: "Hybrid" }]}
                  onSave={v => updateField("workMode", v)} disabled={!isLoggedIn} />
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <EditableField label="Experience (Years)" value={`${proposal.experienceMin || 0} - ${proposal.experienceMax || "5+"}`}
                  onSave={v => {
                    const parts = v.split("-").map(s => s.trim().replace("+", ""));
                    updateMultipleFields({ experienceMin: parseInt(parts[0]) || 0, experienceMax: parseInt(parts[1]) || null });
                  }} disabled={!isLoggedIn} />
              </div>
            </div>

            {proposal.workMode === "On-site" && (
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <EditableField label="Detailed Office Address (for on-site role)" value={proposal.companyAddress || proposal.location || ""} onSave={v => updateField("companyAddress", v)} multiline disabled={!isLoggedIn} />
              </div>
            )}

            <EditableField label="Job Title" value={proposal.jobTitle || ""} onSave={v => updateField("jobTitle", v)} disabled={!isLoggedIn} />
            <EditableField label="Department" value={proposal.department || ""} onSave={v => updateField("department", v)} disabled={!isLoggedIn} />
            <EditableField label="Job Description" value={proposal.jobDescription || ""} onSave={v => updateField("jobDescription", v)} multiline disabled={!isLoggedIn} />
            <EditableField label="Key Responsibilities" value={proposal.responsibilities || ""} onSave={v => updateField("responsibilities", v)} multiline disabled={!isLoggedIn} />

            {isLoggedIn && <SkillsPicker selectedSkills={skills} onSave={s => updateField("requiredSkills", s)} />}
            {!isLoggedIn && (
              <div>
                <label className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Required Skills</label>
                <div className="text-sm text-slate-500 italic">{skills.length > 0 ? skills.join(", ") : "No skills selected"}</div>
              </div>
            )}

            <EditableField label="Education Requirement" value={proposal.requiredEducation || ""} onSave={v => updateField("requiredEducation", v)} disabled={!isLoggedIn} />
            <EditableField label="Required Degree" value={proposal.requiredDegree || ""} onSave={v => updateField("requiredDegree", v)} disabled={!isLoggedIn} />
            <EditableField label="Additional Requirements" value={proposal.additionalRequirements || ""} onSave={v => updateField("additionalRequirements", v)} multiline disabled={!isLoggedIn} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Compensation & Benefits
          </h2>
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Salary Range</h3>
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-slate-500 uppercase tracking-wide">Salary is negotiable?</span>
                  <button
                    onClick={() => isLoggedIn && updateField("salaryNegotiable", !proposal.salaryNegotiable)}
                    disabled={!isLoggedIn}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${proposal.salaryNegotiable ? "text-primary" : "text-slate-400"} ${!isLoggedIn ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {proposal.salaryNegotiable ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                    {proposal.salaryNegotiable ? "Yes" : "No"}
                  </button>
                </div>
                {!proposal.salaryNegotiable && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <EditableField label="Minimum Salary (PKR)" value={String(proposal.salaryMin || "")} onSave={v => updateField("salaryMin", parseInt(v.replace(/,/g, "")) || 0)} type="number" disabled={!isLoggedIn} placeholder="e.g. 50000" />
                    <EditableField label="Maximum Salary (PKR)" value={String(proposal.salaryMax || "")} onSave={v => updateField("salaryMax", parseInt(v.replace(/,/g, "")) || 0)} type="number" disabled={!isLoggedIn} placeholder="e.g. 80000" />
                  </div>
                )}
                {proposal.salaryNegotiable && (
                  <p className="text-sm text-slate-500 italic">Salary will be discussed during the hiring process.</p>
                )}
                {!proposal.salaryNegotiable && (proposal.salaryMin || proposal.salaryMax) && (
                  <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    Salary Range: <span className="font-semibold text-slate-700">PKR {(proposal.salaryMin || 0).toLocaleString()} — PKR {(proposal.salaryMax || 0).toLocaleString()}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <EditableField label="Expected Joining Date" value={proposal.joiningDate || ""} onSave={v => updateField("joiningDate", v)} disabled={!isLoggedIn} />
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Benefits</h3>
                <EditableField label="" value={proposal.benefits || ""} onSave={v => updateField("benefits", v)} multiline disabled={!isLoggedIn} />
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
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Selection of Package
          </h2>
          <p className="text-xs text-slate-500 mb-4">Click on a package to select it as your preferred hiring plan.</p>

          {(() => {
            const avgSalary = (!proposal.salaryNegotiable && proposal.salaryMin && proposal.salaryMax)
              ? Math.round((proposal.salaryMin + proposal.salaryMax) / 2)
              : null;
            const hasSalary = avgSalary !== null && avgSalary > 0;

            const pkgPricing = [
              { id: "starter", estimate: 10000, label: "PKR 10,000", sub: "Fixed price" },
              { id: "professional", estimate: hasSalary ? Math.round(avgSalary * 0.5) : null, label: hasSalary ? `~PKR ${Math.round(avgSalary * 0.5).toLocaleString()}` : "Half Salary", sub: hasSalary ? "50% of avg salary" : "Based on salary range" },
              { id: "premium", estimate: hasSalary ? avgSalary : null, label: hasSalary ? `~PKR ${avgSalary.toLocaleString()}` : "Full Salary", sub: hasSalary ? "100% of avg salary" : "Based on salary range" },
            ];

            return (
              <>
                <div className="grid sm:grid-cols-3 gap-4">
                  {PACKAGES.map(pkg => {
                    const isSelected = proposal.selectedPackage === pkg.id;
                    const pricing = pkgPricing.find(p => p.id === pkg.id)!;
                    return (
                      <button
                        key={pkg.id}
                        onClick={() => isLoggedIn && updateField("selectedPackage", pkg.id)}
                        disabled={!isLoggedIn}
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
                        <p className="text-lg font-bold text-primary mb-0.5">{pricing.label}</p>
                        <p className="text-[11px] text-slate-400 mb-3">{pricing.sub}</p>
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
                  <div className="mt-5 bg-slate-50 rounded-lg border border-slate-200 p-4">
                    <div className="flex items-start gap-3">
                      <Calculator className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800 mb-1">
                          {PACKAGES.find(p => p.id === proposal.selectedPackage)?.name} — Selected
                        </p>
                        {proposal.selectedPackage === "starter" ? (
                          <p className="text-sm text-slate-600">
                            Recruitment service fee: <span className="font-bold text-primary">PKR 10,000</span> (fixed)
                          </p>
                        ) : (
                          <>
                            {hasSalary ? (
                              <div className="space-y-1">
                                <p className="text-sm text-slate-600">
                                  Estimated fee based on average salary (PKR {avgSalary.toLocaleString()}):
                                  <span className="font-bold text-primary ml-1">
                                    ~PKR {pkgPricing.find(p => p.id === proposal.selectedPackage)?.estimate?.toLocaleString()}
                                  </span>
                                </p>
                                <p className="text-xs text-slate-400">
                                  This is an estimate based on the salary range you entered. The final amount for the recruitment service will be decided based on the actual offered salary.
                                </p>
                              </div>
                            ) : (
                              <p className="text-xs text-amber-600 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Please enter a salary range above to see the estimated recruitment fee for this package.
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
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

          {isLoggedIn ? (
            <div className="bg-slate-50 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-1">Leave a Comment</h3>
              <p className="text-xs text-slate-400 mb-3">Posting as <span className="font-medium text-slate-600">{employerName}</span></p>
              <div className="space-y-3">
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
                    disabled={posting || !commentText.trim()}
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
          ) : (
            <div className="bg-amber-50/50 border border-amber-200/50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">Sign in to leave a comment</p>
                  <p className="text-xs text-slate-500">You need to be logged in to your employer account to post comments.</p>
                </div>
                <a href={`/employer-login?redirect=/proposal/${id}`} className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5 whitespace-nowrap">
                  <LogIn className="w-3.5 h-3.5" /> Sign In
                </a>
              </div>
            </div>
          )}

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

        <div className="bg-gradient-to-br from-slate-50 to-emerald-50/50 rounded-xl border border-slate-200 p-6 sm:p-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" /> What Happens Next?
            </h2>
            <p className="text-sm text-slate-500 mb-5">Once you've filled in the details above, here's how we proceed with your requirement.</p>
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-xs font-bold text-primary">1</div>
                <p className="font-semibold text-slate-800 text-sm mb-1">Review & Confirm</p>
                <p className="text-xs text-slate-500 leading-relaxed">Our team reviews your requirement details, confirms the scope, and selects the right package for your needs.</p>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-xs font-bold text-primary">2</div>
                <p className="font-semibold text-slate-800 text-sm mb-1">Candidate Sourcing</p>
                <p className="text-xs text-slate-500 leading-relaxed">We source and screen candidates matching your skills and experience criteria, then share the shortlisted profiles with you.</p>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-xs font-bold text-primary">3</div>
                <p className="font-semibold text-slate-800 text-sm mb-1">Interview & Hire</p>
                <p className="text-xs text-slate-500 leading-relaxed">Schedule interviews with the shortlisted candidates, evaluate them, and make your final hiring decision with our support.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-500 flex-1">Need help filling this out? Reach us anytime — our team is happy to assist.</p>
              <a href="tel:03255088848" className="px-5 py-2.5 bg-white text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors border border-slate-200 flex items-center gap-2 flex-shrink-0">
                <PhoneCall className="w-4 h-4 text-primary" /> 0325 5088848
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
