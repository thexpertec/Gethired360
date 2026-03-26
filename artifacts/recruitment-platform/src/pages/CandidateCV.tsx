import { useState } from "react";
import { useRoute } from "wouter";
import { useGetCandidate } from "@workspace/api-client-react";
import { Download, ArrowLeft, Loader2 } from "lucide-react";

function formatDate(d: string | null | undefined): string {
  if (!d) return "";
  const parts = d.split("-");
  if (parts.length >= 2) {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const m = parseInt(parts[1], 10);
    return `${months[m - 1] || parts[1]} ${parts[0]}`;
  }
  return d;
}

export default function CandidateCV() {
  const [matched, params] = useRoute("/candidate/:id/cv");
  const id = matched ? parseInt(params!.id, 10) : NaN;
  const { data, isLoading } = useGetCandidate(id, { query: { enabled: !isNaN(id) } });
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      window.print();
      setDownloading(false);
    }, 300);
  };

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-slate-500 text-sm">Loading CV data...</p>
      </div>
    );
  }

  const p: any = (data as any).profile ?? data;
  const education: any[] = [...((data as any).education ?? [])].sort((a, b) => {
    const ya = parseInt(a.completionYear || a.startYear || "0");
    const yb = parseInt(b.completionYear || b.startYear || "0");
    return yb - ya;
  });
  const experience: any[] = [...((data as any).experience ?? [])].sort((a, b) => {
    const da = a.startDate || "";
    const db = b.startDate || "";
    return db.localeCompare(da);
  });
  const skills: any[] = (data as any).skills ?? [];
  const certifications: any[] = (data as any).certifications ?? [];
  const projects: any[] = (data as any).projects ?? [];

  const contactItems: { label: string; value: string }[] = [];
  if (p.phone) contactItems.push({ label: "Phone", value: p.phone });
  if (p.email) contactItems.push({ label: "Email", value: p.email });
  if (p.city) contactItems.push({ label: "Location", value: [p.city, p.state, p.country].filter(Boolean).join(", ") });
  if (p.linkedIn) contactItems.push({ label: "LinkedIn", value: p.linkedIn });

  const groupedSkills: Record<string, any[]> = {};
  skills.forEach(sk => {
    const cat = sk.categoryName || "Other";
    if (!groupedSkills[cat]) groupedSkills[cat] = [];
    groupedSkills[cat].push(sk);
  });

  return (
    <>
      <style>{`
        @page { size: A4; margin: 15mm; }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            font-size: 11pt;
          }
          .no-print { display: none !important; }
          .cv-page { box-shadow: none !important; padding: 0 !important; max-width: none !important; margin: 0 !important; }
          .cv-section { break-inside: avoid; }
          .cv-entry { break-inside: avoid; }
        }
        @media screen {
          .cv-page-wrapper { background: #f1f5f9; min-height: 100vh; padding: 2rem 1rem; }
        }
      `}</style>

      <div className="no-print fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:block">Save as PDF via browser print dialog</span>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 px-5 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 shadow transition-colors disabled:opacity-60"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {downloading ? "Preparing..." : "Download CV"}
            </button>
          </div>
        </div>
      </div>

      <div className="cv-page-wrapper">
        <div className="cv-page max-w-[800px] mx-auto bg-white shadow-lg" style={{ marginTop: "4.5rem", padding: "2.5rem 2.5rem 2rem" }}>

          <header className="mb-5 pb-4" style={{ borderBottom: "2px solid #1e293b" }}>
            <h1 style={{ fontSize: "22pt", fontWeight: 700, color: "#0f172a", margin: 0, lineHeight: 1.2, fontFamily: "Arial, Helvetica, sans-serif" }}>
              {p.fullName}
            </h1>
            {(p.currentJobTitle || p.desiredRole) && (
              <p style={{ fontSize: "11pt", color: "#475569", marginTop: "2px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                {p.currentJobTitle || p.desiredRole}
              </p>
            )}
            {contactItems.length > 0 && (
              <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: "9.5pt", color: "#475569", fontFamily: "Arial, Helvetica, sans-serif" }}>
                {contactItems.map((c, i) => (
                  <span key={i}>{c.value}</span>
                ))}
              </div>
            )}
          </header>

          {p.professionalOverview && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "8px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Professional Summary
              </h2>
              <p style={{ fontSize: "10pt", color: "#334155", lineHeight: 1.6, margin: 0, fontFamily: "Arial, Helvetica, sans-serif" }}>
                {p.professionalOverview}
              </p>
            </section>
          )}

          {experience.length > 0 && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "10px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Work Experience
              </h2>
              {experience.map((exp: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: i < experience.length - 1 ? "14px" : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: "10.5pt", fontWeight: 700, color: "#1e293b", fontFamily: "Arial, Helvetica, sans-serif" }}>
                        {exp.jobTitle}
                      </div>
                      <div style={{ fontSize: "9.5pt", color: "#475569", fontFamily: "Arial, Helvetica, sans-serif" }}>
                        {exp.companyName}
                        {exp.employmentType ? ` · ${exp.employmentType}` : ""}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </div>
                    </div>
                    <div style={{ fontSize: "9pt", color: "#64748b", whiteSpace: "nowrap", marginLeft: "12px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                      {formatDate(exp.startDate)} – {exp.currentlyWorking ? "Present" : formatDate(exp.endDate)}
                    </div>
                  </div>
                  {exp.keyResponsibilities && (
                    <ul style={{ margin: "4px 0 0 0", paddingLeft: "18px", fontSize: "9.5pt", color: "#334155", lineHeight: 1.55, fontFamily: "Arial, Helvetica, sans-serif" }}>
                      {exp.keyResponsibilities.split(/[.\n]/).filter((s: string) => s.trim()).map((line: string, j: number) => (
                        <li key={j} style={{ marginBottom: "2px" }}>{line.trim()}</li>
                      ))}
                    </ul>
                  )}
                  {exp.achievements && (
                    <ul style={{ margin: "3px 0 0 0", paddingLeft: "18px", fontSize: "9.5pt", color: "#334155", lineHeight: 1.55, fontFamily: "Arial, Helvetica, sans-serif" }}>
                      {exp.achievements.split(/[.\n]/).filter((s: string) => s.trim()).map((line: string, j: number) => (
                        <li key={j} style={{ marginBottom: "2px" }}>{line.trim()}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {education.length > 0 && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "10px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Education
              </h2>
              {education.map((edu: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: i < education.length - 1 ? "10px" : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: "10.5pt", fontWeight: 700, color: "#1e293b", fontFamily: "Arial, Helvetica, sans-serif" }}>
                        {edu.degreeTitle || edu.degree || "Degree"}
                        {edu.majorSubjects ? ` — ${edu.majorSubjects.split(",")[0].trim()}` : ""}
                      </div>
                      <div style={{ fontSize: "9.5pt", color: "#475569", fontFamily: "Arial, Helvetica, sans-serif" }}>
                        {edu.institute || edu.institutionName}
                        {edu.degreeLevel ? ` · ${edu.degreeLevel}` : ""}
                      </div>
                    </div>
                    <div style={{ fontSize: "9pt", color: "#64748b", whiteSpace: "nowrap", marginLeft: "12px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                      {edu.startYear} – {edu.currentlyStudying ? "Present" : edu.completionYear}
                      {edu.percentage ? ` · ${edu.percentage}` : ""}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {skills.length > 0 && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "8px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Skills
              </h2>
              {Object.keys(groupedSkills).length > 1 ? (
                <div style={{ fontSize: "9.5pt", color: "#334155", lineHeight: 1.7, fontFamily: "Arial, Helvetica, sans-serif" }}>
                  {Object.entries(groupedSkills).map(([cat, sks], i) => (
                    <div key={i} style={{ marginBottom: "3px" }}>
                      <span style={{ fontWeight: 600, color: "#1e293b" }}>{cat}:</span>{" "}
                      {sks.map((s: any) => s.skillName).join(", ")}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: "9.5pt", color: "#334155", lineHeight: 1.7, margin: 0, fontFamily: "Arial, Helvetica, sans-serif" }}>
                  {skills.map((s: any) => s.skillName).join("  ·  ")}
                </p>
              )}
            </section>
          )}

          {certifications.length > 0 && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "10px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Certifications
              </h2>
              {certifications.map((cert: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: "6px", fontSize: "9.5pt", fontFamily: "Arial, Helvetica, sans-serif" }}>
                  <span style={{ fontWeight: 600, color: "#1e293b" }}>{cert.certificationName}</span>
                  {cert.issuingOrganization && <span style={{ color: "#475569" }}> — {cert.issuingOrganization}</span>}
                  {cert.issueDate && <span style={{ color: "#64748b", marginLeft: "8px", fontSize: "9pt" }}>({cert.issueDate})</span>}
                </div>
              ))}
            </section>
          )}

          {projects.length > 0 && (
            <section className="cv-section" style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "11pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: "#0f172a", borderBottom: "1px solid #cbd5e1", paddingBottom: "3px", marginBottom: "10px", fontFamily: "Arial, Helvetica, sans-serif" }}>
                Projects
              </h2>
              {projects.map((proj: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: i < projects.length - 1 ? "10px" : 0 }}>
                  <div style={{ fontSize: "10.5pt", fontWeight: 700, color: "#1e293b", fontFamily: "Arial, Helvetica, sans-serif" }}>
                    {proj.projectName}
                  </div>
                  {proj.description && (
                    <p style={{ fontSize: "9.5pt", color: "#334155", margin: "2px 0 0", lineHeight: 1.55, fontFamily: "Arial, Helvetica, sans-serif" }}>
                      {proj.description}
                    </p>
                  )}
                  {proj.technologiesUsed && (
                    <p style={{ fontSize: "9pt", color: "#64748b", margin: "2px 0 0", fontFamily: "Arial, Helvetica, sans-serif" }}>
                      Technologies: {proj.technologiesUsed}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

        </div>
      </div>
    </>
  );
}
