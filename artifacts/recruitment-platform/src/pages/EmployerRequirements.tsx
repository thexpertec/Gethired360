import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, ArrowLeft, Briefcase, MapPin, Users, GraduationCap,
  FileText, Loader2, CheckCircle, Plus, X, ChevronDown
} from "lucide-react";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const EDUCATION_LEVELS = ["Matric", "Intermediate", "Bachelor's", "Master's", "PhD", "Diploma", "Any"];

export default function EmployerRequirements() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [employer, setEmployer] = useState<any>(null);
  const [skillInput, setSkillInput] = useState("");

  const [form, setForm] = useState({
    companyName: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    jobTitle: "",
    department: "",
    numberOfPositions: "1",
    jobType: "Full-time",
    workMode: "On-site",
    location: "",
    experienceMin: "",
    experienceMax: "",
    requiredEducation: "",
    requiredDegree: "",
    requiredSkills: [] as string[],
    salaryMin: "",
    salaryMax: "",
    salaryNegotiable: false,
    joiningDate: "",
    jobDescription: "",
    responsibilities: "",
    additionalRequirements: "",
    benefits: "",
  });

  useEffect(() => {
    const storedId = localStorage.getItem("employerId");
    if (!storedId || storedId !== id) {
      navigate("/employer-login");
      return;
    }
    fetchEmployer();
  }, [id]);

  const fetchEmployer = async () => {
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/me/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setEmployer(data);
      setForm(prev => ({
        ...prev,
        companyName: data.companyName || "",
        contactPerson: data.employerName || "",
        contactEmail: data.email || "",
        contactPhone: data.phone || "",
      }));
    } catch {}
  };

  const update = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.requiredSkills.includes(s)) {
      update("requiredSkills", [...form.requiredSkills, s]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    update("requiredSkills", form.requiredSkills.filter(s => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.jobTitle.trim()) {
      toast({ title: "Job title is required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/employers/requirements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          employerId: id,
          numberOfPositions: form.numberOfPositions || "1",
          experienceMin: form.experienceMin || null,
          experienceMax: form.experienceMax || null,
          salaryMin: form.salaryMin || null,
          salaryMax: form.salaryMax || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Submission failed", description: err.error || "Something went wrong.", variant: "destructive" });
        return;
      }

      setSubmitted(true);
      toast({ title: "Requirements submitted successfully!" });
    } catch {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              <span className="font-bold text-slate-900">GetHired360</span>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">Employer</span>
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-center min-h-[70vh] px-4">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mb-3">Requirements Submitted!</h1>
            <p className="text-slate-500 mb-8 leading-relaxed">
              Thank you for submitting your hiring requirements. Our recruitment team will review them and get back to you shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => { setSubmitted(false); setForm(prev => ({ ...prev, jobTitle: "", department: "", numberOfPositions: "1", jobType: "Full-time", workMode: "On-site", location: "", experienceMin: "", experienceMax: "", requiredEducation: "", requiredDegree: "", requiredSkills: [], salaryMin: "", salaryMax: "", salaryNegotiable: false, joiningDate: "", jobDescription: "", responsibilities: "", additionalRequirements: "", benefits: "" })); }}
                className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Submit Another Requirement
              </button>
              <Link href={`/employer/${id}`}>
                <button className="px-6 py-3 border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-blue-600 hover:text-blue-600 transition-colors">
                  Back to Dashboard
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Submit Hiring Requirements</h1>
          <p className="text-slate-500 mt-1">Tell us what you're looking for and we'll find the perfect candidates.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" /> Contact Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Company Name *</label>
                <Input value={form.companyName} onChange={e => update("companyName", e.target.value)} required className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Contact Person</label>
                <Input value={form.contactPerson} onChange={e => update("contactPerson", e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Email</label>
                <Input type="email" value={form.contactEmail} onChange={e => update("contactEmail", e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Phone</label>
                <Input type="tel" value={form.contactPhone} onChange={e => update("contactPhone", e.target.value)} className="bg-slate-50" />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-600" /> Job Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-slate-700">Job Title *</label>
                <Input value={form.jobTitle} onChange={e => update("jobTitle", e.target.value)} placeholder="e.g. Senior Software Engineer" required className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Department</label>
                <Input value={form.department} onChange={e => update("department", e.target.value)} placeholder="e.g. Engineering" className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Number of Positions</label>
                <Input type="number" min="1" value={form.numberOfPositions} onChange={e => update("numberOfPositions", e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Job Type</label>
                <div className="relative">
                  <select value={form.jobType} onChange={e => update("jobType", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                    {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Work Mode</label>
                <div className="relative">
                  <select value={form.workMode} onChange={e => update("workMode", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                    {WORK_MODES.map(m => <option key={m}>{m}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-slate-700">Location</label>
                <Input value={form.location} onChange={e => update("location", e.target.value)} placeholder="e.g. Lahore, Pakistan" className="bg-slate-50" />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" /> Experience & Education
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Minimum Experience (years)</label>
                <Input type="number" min="0" value={form.experienceMin} onChange={e => update("experienceMin", e.target.value)} placeholder="e.g. 2" className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Maximum Experience (years)</label>
                <Input type="number" min="0" value={form.experienceMax} onChange={e => update("experienceMax", e.target.value)} placeholder="e.g. 5" className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Required Education</label>
                <div className="relative">
                  <select value={form.requiredEducation} onChange={e => update("requiredEducation", e.target.value)} className="w-full h-10 px-3 pr-8 rounded-md border border-slate-200 bg-slate-50 text-sm appearance-none">
                    <option value="">Select...</option>
                    {EDUCATION_LEVELS.map(l => <option key={l}>{l}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Required Degree / Major</label>
                <Input value={form.requiredDegree} onChange={e => update("requiredDegree", e.target.value)} placeholder="e.g. BS Computer Science" className="bg-slate-50" />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" /> Required Skills
            </h2>
            <div className="flex gap-2 mb-3">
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
            {form.requiredSkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.requiredSkills.map((skill, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" /> Salary & Joining
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Minimum Salary (PKR)</label>
                <Input type="number" min="0" value={form.salaryMin} onChange={e => update("salaryMin", e.target.value)} placeholder="e.g. 50000" className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Maximum Salary (PKR)</label>
                <Input type="number" min="0" value={form.salaryMax} onChange={e => update("salaryMax", e.target.value)} placeholder="e.g. 100000" className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Expected Joining Date</label>
                <Input type="date" value={form.joiningDate} onChange={e => update("joiningDate", e.target.value)} className="bg-slate-50" />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <input
                  type="checkbox"
                  id="salaryNeg"
                  checked={form.salaryNegotiable}
                  onChange={e => update("salaryNegotiable", e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600"
                />
                <label htmlFor="salaryNeg" className="text-sm font-medium text-slate-700">Salary is Negotiable</label>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> Job Description & Details
            </h2>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Job Description</label>
                <textarea
                  value={form.jobDescription}
                  onChange={e => update("jobDescription", e.target.value)}
                  rows={4}
                  placeholder="Describe the role, expectations, and day-to-day responsibilities..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Key Responsibilities</label>
                <textarea
                  value={form.responsibilities}
                  onChange={e => update("responsibilities", e.target.value)}
                  rows={3}
                  placeholder="List the main responsibilities for this role..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Additional Requirements</label>
                <textarea
                  value={form.additionalRequirements}
                  onChange={e => update("additionalRequirements", e.target.value)}
                  rows={2}
                  placeholder="Any additional requirements or preferences..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Benefits & Perks</label>
                <textarea
                  value={form.benefits}
                  onChange={e => update("benefits", e.target.value)}
                  rows={2}
                  placeholder="e.g. Health insurance, annual bonus, remote work days..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm resize-y"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row gap-3 justify-end pb-8">
            <Link href={`/employer/${id}`}>
              <button type="button" className="w-full sm:w-auto px-8 py-3 border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-slate-300 transition-colors">
                Cancel
              </button>
            </Link>
            <Button type="submit" className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-base font-bold rounded-xl" disabled={loading}>
              {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <FileText className="w-5 h-5 mr-2" />}
              {loading ? "Submitting…" : "Submit Requirements"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
