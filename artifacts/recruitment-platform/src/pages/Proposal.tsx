import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, Link, useLocation } from "wouter";
import {
  Building2, MapPin, Phone, Mail, Globe, Briefcase, FileText,
  CheckCircle, Clock, Shield, Users, Star, Send, MessageSquare,
  Package, CreditCard, AlertCircle, Loader2, Edit3, Save, X,
  ChevronDown, Plus, Trash2, GraduationCap, Home, ChevronRight,
  Zap, Target, Award, PhoneCall, LogIn, Lock, ToggleLeft, ToggleRight, Calculator,
  Hash, Calendar, DollarSign, Layers, UserCheck, Download
} from "lucide-react";

const PRINT_STYLES = `
/* Legacy print media kept for fallback */
@media print {
  @page { size: A4 portrait; margin: 0; }
  body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .proposal-print-hide { display: none !important; }
}
/* Hide interactive elements during PDF canvas capture */
body.pdf-capturing .proposal-print-hide,
body.pdf-capturing .proposal-edit-only {
  display: none !important;
  visibility: hidden !important;
}
body.pdf-capturing .group .proposal-edit-icon {
  display: none !important;
}
`;

const API = `${import.meta.env.BASE_URL}api/employers`;

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  submitted: { label: "Submitted", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  in_review: { label: "In Review", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  approved: { label: "Approved", color: "text-green-700", bg: "bg-green-50 border-green-200" },
  converted: { label: "Converted", color: "text-emerald-800", bg: "bg-emerald-50 border-emerald-200" },
  rejected: { label: "Rejected", color: "text-red-700", bg: "bg-red-50 border-red-200" },
  on_hold: { label: "On Hold", color: "text-slate-700", bg: "bg-slate-50 border-slate-300" },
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
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");
  const origRef = useRef(value || "");
  useEffect(() => { setVal(value || ""); origRef.current = value || ""; }, [value]);

  const handleBlur = () => {
    setEditing(false);
    if (val.trim() !== origRef.current.trim()) {
      onSave(val);
      origRef.current = val;
    }
  };

  const ph = placeholder || `Enter ${label.toLowerCase()}`;

  if (disabled) {
    return (
      <div>
        {label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>}
        <p className={`text-[15px] text-slate-800 leading-relaxed ${!value ? "text-slate-300 italic" : ""}`}>
          {multiline && value ? value.split("\n").map((line, i) => (
            <span key={i}>{line}{i < value.split("\n").length - 1 && <br />}</span>
          )) : (value || ph)}
        </p>
      </div>
    );
  }

  if (!editing) {
    return (
      <div className="group cursor-pointer" onClick={() => setEditing(true)}>
        {label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>}
        <div className="flex items-start gap-2">
          <p className={`text-[15px] text-slate-800 leading-relaxed flex-1 ${!value ? "text-slate-300 italic" : ""}`}>
            {multiline && value ? value.split("\n").map((line, i) => (
              <span key={i}>{line}{i < value.split("\n").length - 1 && <br />}</span>
            )) : (value || ph)}
          </p>
          <Edit3 className="proposal-edit-icon w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity mt-1 flex-shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>}
      {multiline ? (
        <textarea value={val} onChange={e => setVal(e.target.value)} onBlur={handleBlur} rows={4} placeholder={ph} autoFocus
          className="w-full px-3 py-2.5 text-[15px] border-2 border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white resize-none transition-colors" />
      ) : (
        <input type={type} value={val} onChange={e => setVal(e.target.value)} onBlur={handleBlur} placeholder={ph} autoFocus
          className="w-full px-3 py-2.5 text-[15px] border-2 border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors" />
      )}
    </div>
  );
}

function EditableSelect({ label, value, options, onSave, disabled = false }: {
  label: string; value: string; options: { value: string; label: string }[]; onSave: (v: string) => void; disabled?: boolean;
}) {
  if (disabled) {
    const opt = options.find(o => o.value === value);
    return (
      <div>
        {label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>}
        <p className="text-[15px] text-slate-800 font-medium">{opt?.label || value}</p>
      </div>
    );
  }
  return (
    <div>
      {label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>}
      <select value={value} onChange={e => onSave(e.target.value)}
        className="w-full px-3 py-2.5 text-[15px] border-2 border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors">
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
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Required Skills</h3>
        <button onClick={() => setOpen(!open)} className="proposal-print-hide text-xs text-primary hover:underline flex items-center gap-1 font-semibold">
          <Edit3 className="w-3 h-3" /> {open ? "Close" : "Edit Skills"}
        </button>
      </div>

      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2.5 mb-3">
          {selected.map((s, i) => (
            <span key={i} className="px-4 py-2 bg-primary/8 text-primary text-sm font-semibold rounded-lg flex items-center gap-2 border border-primary/15">
              {s}
              {open && (
                <button onClick={() => toggleSkill(s)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic mb-3">No skills selected yet. Click "Edit Skills" to add.</p>
      )}

      {open && (
        <div className="border-2 border-primary/20 rounded-xl bg-white p-5 space-y-3">
          <input type="text" placeholder="Search skills..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" />
          <div className="max-h-64 overflow-y-auto space-y-2">
            {filteredCategories.map(cat => (
              <div key={cat.id}>
                <button onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                  className="w-full text-left px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-1.5">
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedCat === cat.id ? "" : "-rotate-90"}`} />
                  {cat.name}
                </button>
                {expandedCat === cat.id && (
                  <div className="ml-6 flex flex-wrap gap-2 mt-1 mb-2">
                    {cat.subcategories.flatMap(sub => sub.skills).map(skill => (
                      <button key={skill.id} onClick={() => toggleSkill(skill.name)}
                        className={`px-3 py-1.5 text-xs rounded-full border transition-colors font-medium ${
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
            {filteredCategories.length === 0 && <p className="text-sm text-slate-400 text-center py-3">No skills found</p>}
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <button onClick={() => { setSelected(selectedSkills); setOpen(false); }}
              className="px-4 py-2 text-sm bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 font-medium">Cancel</button>
            <button onClick={() => { onSave(selected); setOpen(false); }}
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-1.5 font-medium">
              <Save className="w-3.5 h-3.5" /> Save Skills</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHeading({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-slate-200">
      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h2>
    </div>
  );
}

function DetailRow({ label, value, icon: Icon }: { label: string; value: string | undefined; icon?: any }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      {Icon && <Icon className="w-4.5 h-4.5 text-primary/60 mt-0.5 flex-shrink-0" />}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="text-[15px] text-slate-800 mt-0.5 leading-relaxed">{value}</p>
      </div>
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
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-4">
          <AlertCircle className="w-14 h-14 text-red-400 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-800">Proposal Not Found</h2>
          <p className="text-slate-500 text-lg">{error || "This proposal does not exist or has been removed."}</p>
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
  const refNumber = `GH360-REQ-${String(proposal.id).padStart(4, "0")}`;

  /* ── Programmatic PDF generation ─────────────────────────────────────── */
  const downloadPDF = async () => {
    const el = cardRef.current;
    if (!el || generatingPdf) return;

    setGeneratingPdf(true);

    try {
      // Brief pause lets React commit the loading state before we start manipulating the DOM
      await new Promise(r => setTimeout(r, 250));

      // Now hide interactive-only elements during capture (AFTER React painted "Generating PDF…")
      document.body.classList.add("pdf-capturing");

      // Another short pause lets the CSS hide/show changes render
      await new Promise(r => setTimeout(r, 50));

      // Dynamic imports — avoids top-level CJS/ESM bundle issues with Vite
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(el, {
        scale: 2,               // 2× for retina-quality output
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        // Capture the full scrollable height
        windowWidth: el.scrollWidth,
        scrollX: 0,
        scrollY: -window.scrollY,
      });

      // A4 portrait dimensions in mm
      const A4_W = 210;
      const A4_H = 297;
      const MARGIN = 12; // mm on each side
      const CONTENT_W = A4_W - MARGIN * 2;
      const CONTENT_H = A4_H - MARGIN * 2;

      // How many canvas pixels equal 1mm of content width
      const pxPerMm = canvas.width / CONTENT_W;
      // Total height of the full image in mm
      const totalHeightMm = canvas.height / pxPerMm;

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      let yMm = 0;   // how many mm we've already placed
      let pageNum = 0;

      while (yMm < totalHeightMm) {
        if (pageNum > 0) pdf.addPage();

        const sliceH_mm = Math.min(CONTENT_H, totalHeightMm - yMm);
        const sliceH_px = Math.round(sliceH_mm * pxPerMm);
        const yPx      = Math.round(yMm * pxPerMm);

        // Cut a horizontal slice of the full canvas for this page
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width  = canvas.width;
        sliceCanvas.height = sliceH_px;
        const ctx = sliceCanvas.getContext("2d")!;
        ctx.drawImage(canvas, 0, -yPx);

        pdf.addImage(
          sliceCanvas.toDataURL("image/jpeg", 0.93),
          "JPEG",
          MARGIN, MARGIN,
          CONTENT_W, sliceH_mm,
        );

        // Subtle page number footer
        pdf.setFontSize(8);
        pdf.setTextColor(150);
        pdf.text(
          `${refNumber}  ·  Page ${pageNum + 1}`,
          A4_W / 2, A4_H - 5,
          { align: "center" },
        );

        yMm += CONTENT_H;
        pageNum++;
      }

      pdf.save(`Proposal-${refNumber}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      document.body.classList.remove("pdf-capturing");
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white proposal-page">
      <style dangerouslySetInnerHTML={{ __html: PRINT_STYLES }} />

      {saving && (
        <div className="fixed top-4 right-4 z-50 bg-primary text-white px-5 py-2.5 rounded-lg shadow-xl text-sm flex items-center gap-2 font-medium proposal-print-hide">
          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
        </div>
      )}
      {saveMsg && !saving && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-2.5 rounded-lg shadow-xl text-sm font-medium proposal-print-hide ${saveMsg === "Saved!" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
          {saveMsg}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        <div className="flex items-center justify-between mb-4 proposal-print-hide">
          <a href="/" className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1.5 font-medium">
            <Home className="w-4 h-4" /> Back to Home
          </a>
          <button
            onClick={downloadPDF}
            disabled={generatingPdf}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            {generatingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating PDF…
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download PDF
              </>
            )}
          </button>
        </div>

        <div ref={cardRef} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden proposal-card">

          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-8 sm:px-12 py-10 sm:py-14 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full -translate-y-1/2 translate-x-1/3" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary rounded-full translate-y-1/2 -translate-x-1/4" />
            </div>
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-primary font-bold text-sm tracking-[0.2em] uppercase mb-2">GetHired360</p>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                    Recruitment Service Proposal
                  </h1>
                </div>
                <div className={`px-4 py-2 rounded-lg border font-bold text-sm ${status.bg} ${status.color}`}>
                  {status.label}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-slate-300 text-sm">
                <span className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-primary/70" />
                  <span className="font-mono font-bold text-white">{refNumber}</span>
                </span>
                {proposal.createdAt && (
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary/70" />
                    {new Date(proposal.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary/70" />
                  <span className="font-semibold text-white">{proposal.companyName}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 border-b border-primary/10 px-8 sm:px-12 py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-primary" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{proposal.jobTitle}</h2>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600 flex-wrap">
                {proposal.location && (
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> {proposal.location}
                  </span>
                )}
                {proposal.jobType && (
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                    <Briefcase className="w-3.5 h-3.5 text-primary" /> {proposal.jobType}
                  </span>
                )}
                {proposal.workMode && (
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                    <Layers className="w-3.5 h-3.5 text-primary" /> {proposal.workMode}
                  </span>
                )}
              </div>
            </div>
          </div>

          {isLoggedIn && (
            <div className="bg-emerald-50/60 border-b border-emerald-200/50 px-8 sm:px-12 py-4 proposal-print-hide">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Welcome, {employerName}</p>
                    <p className="text-xs text-slate-500">Click on any field to edit — changes are saved automatically.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isLoggedIn && (
            <div className="bg-amber-50/60 border-b border-amber-200/50 px-8 sm:px-12 py-4 proposal-print-hide">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">Read-Only Mode</p>
                  <p className="text-xs text-slate-500">Sign in to edit details, select packages, and leave comments.</p>
                </div>
                <a href={`/employer-login?redirect=/proposal/${id}`} className="px-5 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md whitespace-nowrap">
                  <LogIn className="w-4 h-4" /> Sign In
                </a>
              </div>
            </div>
          )}

          <div className="px-8 sm:px-12 py-8 space-y-10">

            <section>
              <SectionHeading icon={Clock} title="Hiring Progress" />
              <div className="flex flex-wrap gap-2">
                {JOB_STAGES.map((stage, idx) => {
                  const isActive = stage.id === currentStage.id;
                  const isPast = JOB_STAGES.indexOf(currentStage) > idx;
                  return (
                    <div key={stage.id} className="flex items-center gap-1.5">
                      <span className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                        isActive ? `${stage.color} ring-2 ring-primary/30 shadow-sm` : isPast ? "bg-green-50 text-green-600" : "bg-slate-50 text-slate-400"
                      }`}>
                        {isPast && <CheckCircle className="w-3.5 h-3.5 inline mr-1.5" />}
                        {stage.label}
                      </span>
                      {idx < JOB_STAGES.length - 1 && <ChevronRight className="w-4 h-4 text-slate-300" />}
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <SectionHeading icon={Building2} title="Employer Information" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <EditableField label="Company Name" value={proposal.companyName} onSave={v => updateField("companyName", v)} disabled={!isLoggedIn} />
                <EditableField label="Contact Person" value={proposal.contactPerson || ""} onSave={v => updateField("contactPerson", v)} disabled={!isLoggedIn} />
                <EditableField label="Location" value={proposal.location || ""} onSave={v => updateField("location", v)} disabled={!isLoggedIn} />
                <EditableField label="Email" value={proposal.contactEmail || ""} onSave={v => updateField("contactEmail", v)} type="email" disabled={!isLoggedIn} />
                <EditableField label="Phone" value={proposal.contactPhone || ""} onSave={v => updateField("contactPhone", v)} type="tel" disabled={!isLoggedIn} />
                {proposal.employer?.website && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Website</p>
                    <a href={proposal.employer.website} target="_blank" rel="noopener noreferrer" className="text-[15px] font-semibold text-primary hover:underline flex items-center gap-1.5">
                      <Globe className="w-4 h-4" /> {proposal.employer.website}
                    </a>
                  </div>
                )}
              </div>
              <div className="mt-6">
                <EditableField label="Company Complete Address" value={proposal.companyAddress || ""} onSave={v => updateField("companyAddress", v)} multiline disabled={!isLoggedIn} />
              </div>
              {proposal.workMode === "On-site" && proposal.companyAddress && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm font-bold text-blue-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> On-site Work Location
                  </p>
                  <p className="text-[15px] text-blue-700 mt-1">{proposal.companyAddress}</p>
                </div>
              )}
            </section>

            <section>
              <SectionHeading icon={FileText} title="Job Details" />
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <EditableField label="Positions" value={String(proposal.numberOfPositions || 1)} onSave={v => updateField("numberOfPositions", parseInt(v) || 1)} type="number" disabled={!isLoggedIn} />
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <EditableSelect label="Job Type" value={proposal.jobType || "Full-time"}
                      options={[{ value: "Full-time", label: "Full-time" }, { value: "Part-time", label: "Part-time" }, { value: "Contract", label: "Contract" }, { value: "Freelance", label: "Freelance" }, { value: "Internship", label: "Internship" }]}
                      onSave={v => updateField("jobType", v)} disabled={!isLoggedIn} />
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <EditableSelect label="Work Mode" value={proposal.workMode || "On-site"}
                      options={[{ value: "On-site", label: "On-site" }, { value: "Remote", label: "Remote" }, { value: "Hybrid", label: "Hybrid" }]}
                      onSave={v => updateField("workMode", v)} disabled={!isLoggedIn} />
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <EditableField label="Experience (Years)" value={`${proposal.experienceMin || 0} - ${proposal.experienceMax || "5+"}`}
                      onSave={v => {
                        const parts = v.split("-").map(s => s.trim().replace("+", ""));
                        updateMultipleFields({ experienceMin: parseInt(parts[0]) || 0, experienceMax: parseInt(parts[1]) || null });
                      }} disabled={!isLoggedIn} />
                  </div>
                </div>

                {proposal.workMode === "On-site" && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <EditableField label="Detailed Office Address (for on-site role)" value={proposal.companyAddress || proposal.location || ""} onSave={v => updateField("companyAddress", v)} multiline disabled={!isLoggedIn} />
                  </div>
                )}

                <EditableField label="Job Title" value={proposal.jobTitle || ""} onSave={v => updateField("jobTitle", v)} disabled={!isLoggedIn} />
                <EditableField label="Department" value={proposal.department || ""} onSave={v => updateField("department", v)} disabled={!isLoggedIn} />
                <EditableField label="Job Description" value={proposal.jobDescription || ""} onSave={v => updateField("jobDescription", v)} multiline disabled={!isLoggedIn} />

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                  <EditableField label="Key Responsibilities" value={proposal.responsibilities || ""} onSave={v => updateField("responsibilities", v)} multiline disabled={!isLoggedIn} />
                </div>

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                  {isLoggedIn && <SkillsPicker selectedSkills={skills} onSave={s => updateField("requiredSkills", s)} />}
                  {!isLoggedIn && (
                    <div>
                      <p className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Required Skills</p>
                      {skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2.5">
                          {skills.map((s, i) => (
                            <span key={i} className="px-4 py-2 bg-primary/8 text-primary text-sm font-semibold rounded-lg border border-primary/15">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 italic">No skills specified</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <EditableField label="Education Requirement" value={proposal.requiredEducation || ""} onSave={v => updateField("requiredEducation", v)} disabled={!isLoggedIn} />
                  </div>
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <EditableField label="Required Degree" value={proposal.requiredDegree || ""} onSave={v => updateField("requiredDegree", v)} disabled={!isLoggedIn} />
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                  <EditableField label="Additional Requirements" value={proposal.additionalRequirements || ""} onSave={v => updateField("additionalRequirements", v)} multiline disabled={!isLoggedIn} />
                </div>
              </div>
            </section>

            <section>
              <SectionHeading icon={DollarSign} title="Compensation & Benefits" />
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-6 border border-emerald-200">
                  <p className="text-sm font-bold text-emerald-800 uppercase tracking-wider mb-4">Salary Range</p>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <EditableField label="Minimum Salary (PKR)" value={String(proposal.salaryMin || "")} onSave={v => updateField("salaryMin", parseInt(v.replace(/,/g, "")) || 0)} type="number" disabled={!isLoggedIn} placeholder="e.g. 50000" />
                    <EditableField label="Maximum Salary (PKR)" value={String(proposal.salaryMax || "")} onSave={v => updateField("salaryMax", parseInt(v.replace(/,/g, "")) || 0)} type="number" disabled={!isLoggedIn} placeholder="e.g. 80000" />
                  </div>
                  {(proposal.salaryMin || proposal.salaryMax) && (
                    <div className="mt-4 pt-4 border-t border-emerald-200">
                      <p className="text-lg font-bold text-emerald-800 flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        PKR {(proposal.salaryMin || 0).toLocaleString()} — PKR {(proposal.salaryMax || 0).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <EditableField label="Expected Joining Date" value={proposal.joiningDate || ""} onSave={v => updateField("joiningDate", v)} disabled={!isLoggedIn} />
                  <div>
                    <EditableField label="Benefits" value={proposal.benefits || ""} onSave={v => updateField("benefits", v)} multiline disabled={!isLoggedIn} />
                    {proposal.benefits && (
                      <div className="space-y-2 mt-3">
                        {proposal.benefits.split("\n").filter((l: string) => l.trim()).map((line: string, i: number) => (
                          <div key={i} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                            <Star className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                            <span>{line.replace(/^[-•*]\s*/, "")}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <SectionHeading icon={Package} title="Recruitment Package" />
              <p className="text-sm text-slate-500 mb-5">
                {isLoggedIn ? "Click on a package to select it as your preferred hiring plan." : "Our available hiring plans for this requirement."}
              </p>

              {(() => {
                const sMin = proposal.salaryMin || 0;
                const sMax = proposal.salaryMax || 0;
                const hasSalary = sMin > 0 && sMax > 0;

                const fmtRange = (minMul: number, maxMul: number) =>
                  `PKR ${Math.round(sMin * minMul).toLocaleString()} – ${Math.round(sMax * maxMul).toLocaleString()}`;

                const pkgPricing = [
                  { id: "starter", label: "PKR 10,000", sub: "Fixed price", rangeLabel: "PKR 10,000", rangeSub: "Fixed price" },
                  { id: "professional", label: hasSalary ? fmtRange(0.5, 0.5) : "Half Salary", sub: hasSalary ? "50% of salary" : "Based on salary range", rangeLabel: hasSalary ? fmtRange(0.5, 0.5) : "", rangeSub: "50% of the final decided salary" },
                  { id: "premium", label: hasSalary ? fmtRange(1, 1) : "Full Salary", sub: hasSalary ? "100% of salary" : "Based on salary range", rangeLabel: hasSalary ? fmtRange(1, 1) : "", rangeSub: "100% of the final decided salary" },
                ];

                return (
                  <>
                    <div className="grid sm:grid-cols-3 gap-5 proposal-pkg-grid">
                      {PACKAGES.map(pkg => {
                        const isSelected = proposal.selectedPackage === pkg.id;
                        const pricing = pkgPricing.find(p => p.id === pkg.id)!;
                        return (
                          <button
                            key={pkg.id}
                            onClick={() => isLoggedIn && updateField("selectedPackage", pkg.id)}
                            disabled={!isLoggedIn}
                            className={`relative rounded-xl border-2 p-6 transition-all text-left hover:shadow-lg proposal-pkg-card ${
                              isSelected
                                ? "border-primary bg-primary/5 shadow-lg ring-2 ring-primary/20"
                                : "border-slate-200 bg-white hover:border-primary/40"
                            }`}
                          >
                            {pkg.popular && (
                              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                                <span className="inline-block whitespace-nowrap px-4 py-1 bg-primary text-white text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-md">Most Popular</span>
                              </div>
                            )}
                            {isSelected && (
                              <div className="absolute top-3 right-3">
                                <CheckCircle className="w-6 h-6 text-primary" />
                              </div>
                            )}
                            <h3 className={`font-bold text-slate-800 text-base mb-1 ${pkg.popular ? "mt-2" : ""}`}>{pkg.name}</h3>
                            <p className="text-xl font-extrabold text-primary mb-1">{pricing.label}</p>
                            <p className="text-xs text-slate-400 mb-4">{pricing.sub}</p>
                            <ul className="space-y-2">
                              {pkg.features.map((f, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>
                          </button>
                        );
                      })}
                    </div>

                    {!proposal.selectedPackage && (
                      <p className="text-sm text-slate-400 mt-4 text-center">
                        {isLoggedIn ? "Click on a package above to select your preferred plan." : "No package selected yet."}
                      </p>
                    )}

                    {proposal.selectedPackage && (
                      <div className="mt-6 bg-primary/5 rounded-xl border-2 border-primary/20 p-5">
                        <div className="flex items-start gap-3">
                          <Calculator className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            {(() => {
                              const selPkg = pkgPricing.find(p => p.id === proposal.selectedPackage)!;
                              const pkgName = PACKAGES.find(p => p.id === proposal.selectedPackage)?.name;
                              return (
                                <>
                                  <p className="text-base font-bold text-slate-900 mb-1">
                                    {pkgName} — <span className="text-primary">Selected</span>
                                  </p>
                                  {proposal.selectedPackage === "starter" ? (
                                    <p className="text-[15px] text-slate-700">
                                      Recruitment service fee: <span className="font-extrabold text-primary text-lg">PKR 10,000</span> (fixed)
                                    </p>
                                  ) : hasSalary ? (
                                    <div className="space-y-1">
                                      <p className="text-[15px] text-slate-700">
                                        Estimated fee based on salary range (PKR {sMin.toLocaleString()} – {sMax.toLocaleString()}):
                                        <span className="font-extrabold text-primary text-lg ml-2">
                                          {selPkg.rangeLabel}
                                        </span>
                                      </p>
                                      <p className="text-sm text-slate-500">
                                        Final package will be based on the final decided salary ({selPkg.rangeSub}).
                                      </p>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-amber-600 flex items-center gap-1.5 font-medium">
                                      <AlertCircle className="w-4 h-4" />
                                      Please enter a salary range above to see the estimated recruitment fee.
                                    </p>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </section>

            <section>
              <SectionHeading icon={CreditCard} title="Payment Information" />
              <div className="flex items-center gap-4 mb-5">
                <span className="text-[15px] font-semibold text-slate-700">Payment Status:</span>
                <span className={`px-4 py-1.5 rounded-lg text-sm font-bold ${paymentStatus.color}`}>{paymentStatus.label}</span>
              </div>
              {payments.length > 0 ? (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-slate-800 text-white">
                      <tr>
                        <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider">Date</th>
                        <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider">Amount</th>
                        <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider">Method</th>
                        <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider">Status</th>
                        <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {payments.map((p: any, i: number) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="px-5 py-3.5 text-[15px] text-slate-700 font-medium">{p.date || "—"}</td>
                          <td className="px-5 py-3.5 text-[15px] font-bold text-slate-900">PKR {Number(p.amount || 0).toLocaleString()}</td>
                          <td className="px-5 py-3.5 text-[15px] text-slate-600 capitalize">{p.method || "—"}</td>
                          <td className="px-5 py-3.5">
                            {(() => {
                              const status = p.status || "received";
                              const isReceived = status === "received" || status === "completed";
                              const isPending = status === "pending";
                              const isFailed = status === "failed";
                              const cls = isReceived ? "bg-green-100 text-green-700"
                                : isPending ? "bg-amber-100 text-amber-700"
                                : isFailed ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-600";
                              return <span className={`px-3 py-1 rounded-lg text-xs font-bold capitalize ${cls}`}>{status}</span>;
                            })()}
                          </td>
                          <td className="px-5 py-3.5 text-sm text-slate-500">{p.notes || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[15px] text-slate-400 text-center py-6 bg-slate-50 rounded-xl border border-slate-100">No payment records available.</p>
              )}
            </section>

            {(proposal.termsAndConditions || proposal.selectedPackage || (proposal.termsConditions && proposal.termsConditions.length > 0)) && (
              <section>
                <SectionHeading icon={Shield} title="Terms & Charges" />
                <div className="space-y-5">
                  {proposal.selectedPackage && (() => {
                    const sMin = proposal.salaryMin || 0;
                    const sMax = proposal.salaryMax || 0;
                    const hasSalary = sMin > 0 && sMax > 0;
                    const pkgName = PACKAGES.find(p => p.id === proposal.selectedPackage)?.name || proposal.selectedPackage;
                    const feeLabel = proposal.selectedPackage === "starter"
                      ? "PKR 10,000 (Fixed)"
                      : hasSalary
                        ? `PKR ${Math.round(proposal.selectedPackage === "professional" ? sMin * 0.5 : sMin).toLocaleString()} – ${Math.round(proposal.selectedPackage === "professional" ? sMax * 0.5 : sMax).toLocaleString()}`
                        : proposal.selectedPackage === "professional" ? "Half Salary Commission" : "Full Salary Commission";
                    return (
                      <div className="bg-primary/5 rounded-xl border-2 border-primary/20 p-5">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Selected Package</p>
                        <p className="text-lg font-extrabold text-slate-900">{pkgName}</p>
                        <p className="text-base font-bold text-primary mt-1">Est. Fee: {feeLabel}</p>
                      </div>
                    );
                  })()}

                  {proposal.termsConditions && proposal.termsConditions.length > 0 && (
                    <div className="space-y-4">
                      {proposal.termsConditions.map((tc: any) => (
                        <div key={tc.id} className="border border-slate-200 rounded-xl p-5 bg-slate-50/60">
                          <p className="text-sm font-bold text-slate-800 mb-3">{tc.name}</p>
                          <div
                            className="prose prose-sm max-w-none text-slate-700 [&_a]:text-primary [&_a]:underline"
                            dangerouslySetInnerHTML={{ __html: tc.content }}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {proposal.termsAndConditions && (
                    <div>
                      <p className="text-sm font-semibold text-slate-600 mb-3">Additional Terms &amp; Conditions</p>
                      <div className="space-y-1.5 text-[15px] text-slate-700 leading-relaxed">
                        {proposal.termsAndConditions.split("\n").map((line: string, i: number) => {
                          const trimmed = line.trim();
                          if (!trimmed) return null;
                          const isBullet = trimmed.startsWith("-") || trimmed.startsWith("•") || trimmed.startsWith("*");
                          if (isBullet) {
                            return (
                              <div key={i} className="flex items-start gap-2.5">
                                <span className="text-primary mt-1.5 text-xs flex-shrink-0">●</span>
                                <span>{trimmed.replace(/^[-•*]\s*/, "")}</span>
                              </div>
                            );
                          }
                          return <p key={i} className="mb-1">{trimmed}</p>;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            <section className="proposal-print-hide">
              <SectionHeading icon={MessageSquare} title="Comments" />

              {isLoggedIn ? (
                <div className="bg-slate-50 rounded-xl p-6 mb-6 border border-slate-200">
                  <h3 className="text-base font-bold text-slate-800 mb-1">Leave a Comment</h3>
                  <p className="text-sm text-slate-500 mb-4">Posting as <span className="font-bold text-slate-700">{employerName}</span></p>
                  <div className="space-y-3">
                    <textarea
                      placeholder="Write your comment..."
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 text-[15px] border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white resize-none"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handlePostComment}
                        disabled={posting || !commentText.trim()}
                        className="px-6 py-3 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                      >
                        <Send className="w-4 h-4" /> {posting ? "Posting..." : "Post Comment"}
                      </button>
                      {commentSuccess && (
                        <span className="text-sm text-green-600 flex items-center gap-1.5 font-semibold">
                          <CheckCircle className="w-4 h-4" /> Comment posted!
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 mb-6">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-[15px] font-bold text-slate-800">Sign in to leave a comment</p>
                      <p className="text-sm text-slate-500">You need to be logged in to post comments.</p>
                    </div>
                    <a href={`/employer-login?redirect=/proposal/${id}`} className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 whitespace-nowrap">
                      <LogIn className="w-4 h-4" /> Sign In
                    </a>
                  </div>
                </div>
              )}

              {comments.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-4">Recent Comments ({comments.length})</h3>
                  <div className="space-y-4">
                    {comments.map(c => (
                      <div key={c.id} className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-[15px] text-slate-800">{c.name}</span>
                          <span className="text-sm text-slate-400 font-medium">{new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                        </div>
                        <p className="text-[15px] text-slate-600 leading-relaxed">{c.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {proposal.documents && proposal.documents.length > 0 && (
              <section>
                <SectionHeading icon={FileText} title="Terms, Policies & Agreements" />
                <div className="space-y-8">
                  {proposal.documents.map((doc: any, idx: number) => (
                    <div key={doc.id} className={`${idx > 0 ? "pt-8 border-t border-slate-200" : ""}`}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs font-bold">{idx + 1}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{doc.title}</h3>
                      </div>
                      <div className="pl-11 text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                        {doc.content.split("\n").map((line: string, i: number) => {
                          const trimmed = line.trim();
                          if (trimmed.startsWith("*") || trimmed.startsWith("-") || trimmed.startsWith("•")) {
                            return (
                              <div key={i} className="flex items-start gap-2.5 mb-1.5">
                                <span className="text-primary mt-1.5 text-xs">●</span>
                                <span>{trimmed.replace(/^[-*•]\s*/, "")}</span>
                              </div>
                            );
                          }
                          if (!trimmed) return <div key={i} className="h-3" />;
                          return <p key={i} className="mb-2">{trimmed}</p>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

          </div>

          <div className="bg-gradient-to-br from-slate-50 to-emerald-50/50 px-8 sm:px-12 py-10 border-t border-slate-200 proposal-print-hide">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2.5">
                <CheckCircle className="w-6 h-6 text-primary" /> What Happens Next?
              </h2>
              <p className="text-[15px] text-slate-500 mb-6">Once you've filled in the details above, here's how we proceed with your requirement.</p>
              <div className="grid sm:grid-cols-3 gap-5 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-sm font-extrabold text-primary">1</div>
                  <p className="font-bold text-slate-800 text-[15px] mb-1">Review & Confirm</p>
                  <p className="text-sm text-slate-500 leading-relaxed">Our team reviews your requirement details, confirms the scope, and selects the right package for your needs.</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-sm font-extrabold text-primary">2</div>
                  <p className="font-bold text-slate-800 text-[15px] mb-1">Candidate Sourcing</p>
                  <p className="text-sm text-slate-500 leading-relaxed">We source and screen candidates matching your skills and experience criteria, then share the shortlisted profiles with you.</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-sm font-extrabold text-primary">3</div>
                  <p className="font-bold text-slate-800 text-[15px] mb-1">Interview & Hire</p>
                  <p className="text-sm text-slate-500 leading-relaxed">Schedule interviews with shortlisted candidates, evaluate them, and make your final hiring decision with our support.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 pt-5 border-t border-slate-200">
                <p className="text-sm text-slate-500 flex-1">Need help filling this out? Reach us anytime — our team is happy to assist.</p>
                <a href="tel:03255088848" className="px-6 py-3 bg-white text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors border border-slate-200 flex items-center gap-2 flex-shrink-0 shadow-sm">
                  <PhoneCall className="w-4 h-4 text-primary" /> 0325 5088848
                </a>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 px-8 sm:px-12 py-6 text-center">
            <p className="text-slate-400 text-sm">
              <span className="text-white font-bold">GetHired360</span> — Your Trusted Recruitment Partner
            </p>
            <p className="text-slate-500 text-xs mt-1">This is a confidential document. Ref: {refNumber}</p>
          </div>

        </div>

      </div>
    </div>
  );
}
