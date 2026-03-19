import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { FileText, Loader2, Copy, Download, RefreshCw, Check, ChevronDown } from "lucide-react";

const Card = ({ className = "", children }: any) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-5 ${className}`}>{children}</div>
);
const Btn = ({ className = "", variant = "primary", size = "md", children, ...p }: any) => {
  const base = "inline-flex items-center gap-1.5 font-medium rounded-xl transition-all focus:outline-none disabled:opacity-50";
  const variants: any = {
    primary: "bg-primary text-white hover:bg-primary/90",
    outline: "border border-slate-200 text-slate-700 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100",
  };
  const sizes: any = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-2.5 text-sm" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...p}>{children}</button>;
};

function generateCoverLetter(template: string, profile: any, job: any, customNote: string): string {
  const name = profile?.fullName ?? "Your Name";
  const city = profile?.city ?? "City";
  const email = profile?.email ?? "email@example.com";
  const phone = profile?.phone ?? "phone";
  const overview = profile?.professionalOverview ?? "";

  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const jobTitle = job?.title ?? "the position";
  const company = job?.company ?? "your company";

  if (template === "professional") {
    return `${name}
${city} | ${email} | ${phone}
${today}

Hiring Manager
${company}

Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. With my background in ${overview ? overview.slice(0, 80) + "..." : "relevant fields"}, I am confident in my ability to contribute effectively to your team.

${overview ? overview : "I bring a combination of technical expertise and collaborative spirit to every project I undertake."}

I am particularly drawn to ${company} because of its reputation for innovation and excellence. I believe my skills and experience align well with the requirements of the ${jobTitle} role, and I am excited about the opportunity to bring value to your organization.

I would welcome the opportunity to discuss how my background, skills, and aspirations align with the goals of ${company}. I have attached my resume for your review and would be happy to provide any additional information you may need.

Thank you for your time and consideration.${customNote ? "\n\n" + customNote : ""}

Sincerely,
${name}`;
  }

  if (template === "creative") {
    return `${today}

To the Hiring Team at ${company},

When I came across the ${jobTitle} opening at ${company}, I knew immediately that this was an opportunity I couldn't let pass. Your company's work resonates deeply with my professional values and career aspirations.

${overview ? overview : "I am a motivated professional with a passion for delivering exceptional results."}

What excites me most about this role is the chance to combine my passion for the work with your team's vision. I thrive in collaborative environments and bring both technical expertise and creative problem-solving to every challenge.

I'd love to sit down with you and explore how I can contribute to ${company}'s continued success. My resume is attached — but I think a conversation would tell you far more about what I bring to the table.${customNote ? "\n\n" + customNote : ""}

Looking forward to connecting,
${name}
${email} | ${phone}`;
  }

  // Concise
  return `Dear Hiring Manager at ${company},

I am excited to apply for the ${jobTitle} position. ${overview ? overview.slice(0, 120) + "..." : "I am a skilled professional eager to contribute to your team."}

I am confident that my experience and skills make me an excellent candidate for this role. I look forward to the opportunity to discuss how I can contribute to ${company}.

${customNote ? customNote + "\n\n" : ""}Thank you for your consideration.

Best regards,
${name}
${email} | ${phone} | ${city}`;
}

export function CoverLetterSection({ candidateId, profile }: { candidateId: number; profile: any }) {
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState<number | "">("");
  const [template, setTemplate] = useState<"professional" | "creative" | "concise">("professional");
  const [customNote, setCustomNote] = useState("");
  const [generated, setGenerated] = useState("");
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/jobs?candidateId=${candidateId}`)
      .then(r => r.json())
      .then(d => { setJobs(d.jobs?.slice(0, 20) ?? []); setLoadingJobs(false); })
      .catch(() => setLoadingJobs(false));
  }, [candidateId]);

  const selectedJob = jobs.find(j => j.id === selectedJobId) ?? null;

  const handleGenerate = () => {
    const letter = generateCoverLetter(template, profile, selectedJob, customNote);
    setGenerated(letter);
    setEditing(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generated], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cover-letter-${selectedJob?.company ?? "general"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Cover letter downloaded!" });
  };

  const TEMPLATES = [
    { id: "professional", label: "Professional", desc: "Formal tone, ideal for corporate roles" },
    { id: "creative",     label: "Creative",     desc: "Engaging narrative, suits startups" },
    { id: "concise",      label: "Concise",      desc: "Short and direct, 150 words" },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Configuration */}
      <Card>
        <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" /> Cover Letter Generator
        </h3>

        <div className="space-y-5">
          {/* Select Job */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Target Job (Optional)
            </label>
            <div className="relative">
              <select
                value={selectedJobId}
                onChange={e => setSelectedJobId(e.target.value ? parseInt(e.target.value) : "")}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50 appearance-none pr-8"
              >
                <option value="">General Application (no specific job)</option>
                {jobs.map(j => (
                  <option key={j.id} value={j.id}>{j.title} – {j.company}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Style / Template</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${template === t.id ? "border-primary bg-primary/5" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <div className={`text-sm font-semibold mb-0.5 ${template === t.id ? "text-primary" : "text-slate-700"}`}>{t.label}</div>
                  <div className="text-xs text-slate-500">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Note */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Personal Note (Optional)</label>
            <textarea
              value={customNote}
              onChange={e => setCustomNote(e.target.value)}
              placeholder="Add a specific accomplishment or personalized message..."
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50 min-h-[80px] resize-none"
            />
          </div>

          <Btn size="lg" onClick={handleGenerate} className="w-full sm:w-auto">
            <RefreshCw className="w-4 h-4" /> Generate Cover Letter
          </Btn>
        </div>
      </Card>

      {/* Generated Cover Letter */}
      {generated && (
        <Card>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" /> Your Cover Letter
              {selectedJob && <span className="text-sm font-normal text-slate-500">for {selectedJob.title} at {selectedJob.company}</span>}
            </h3>
            <div className="flex gap-2">
              <Btn variant="outline" size="sm" onClick={() => setEditing(!editing)}>
                {editing ? "Preview" : "Edit"}
              </Btn>
              <Btn variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy"}
              </Btn>
              <Btn variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-3.5 h-3.5" /> Download
              </Btn>
            </div>
          </div>

          {editing ? (
            <textarea
              value={generated}
              onChange={e => setGenerated(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-4 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50 min-h-[400px] resize-y"
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <pre className="font-sans text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{generated}</pre>
            </div>
          )}

          <div className="mt-4 p-3 bg-blue-50 rounded-xl text-xs text-blue-700">
            Tip: Click "Edit" to personalize the letter before copying or downloading it.
          </div>
        </Card>
      )}

      {/* Tips */}
      <Card className="bg-gradient-to-br from-primary/5 to-blue-50 border-primary/20">
        <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" /> Cover Letter Tips
        </h4>
        <ul className="space-y-1.5 text-sm text-slate-600 list-disc list-inside">
          <li>Keep it under one page (300–400 words)</li>
          <li>Address the specific job and company — generic letters get ignored</li>
          <li>Quantify achievements when possible (e.g. "increased efficiency by 30%")</li>
          <li>Match the tone to the company culture (formal vs. startup-friendly)</li>
          <li>Always customize the "Personal Note" section for each application</li>
        </ul>
      </Card>
    </div>
  );
}
