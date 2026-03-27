import { useState } from "react";
import { useRoute } from "wouter";
import { useGetCandidate } from "@workspace/api-client-react";
import { Download, ArrowLeft, Loader2 } from "lucide-react";

const PROFICIENCY_MAP: Record<string, number> = {
  "beginner": 25, "basic": 25,
  "intermediate": 50, "moderate": 50,
  "advanced": 75, "proficient": 75,
  "expert": 95, "master": 95,
};

function proficiencyPercent(level: string | null | undefined): number {
  if (!level) return 50;
  return PROFICIENCY_MAP[level.toLowerCase()] ?? 50;
}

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

function renderContent(text: string) {
  if (!text) return null;
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length > 1) {
    return (
      <ul style={{ margin: "4px 0 0 0", paddingLeft: "16px", listStyleType: "disc" }}>
        {lines.map((line, i) => (
          <li key={i} style={{ marginBottom: "2px", lineHeight: 1.5 }}>{line.replace(/^[-•·]\s*/, "")}</li>
        ))}
      </ul>
    );
  }
  const sentences = text.split(/(?<=\.)\s+/).filter(s => s.trim().length > 3);
  if (sentences.length > 2) {
    return (
      <ul style={{ margin: "4px 0 0 0", paddingLeft: "16px", listStyleType: "disc" }}>
        {sentences.map((s, i) => (
          <li key={i} style={{ marginBottom: "2px", lineHeight: 1.5 }}>{s.trim()}</li>
        ))}
      </ul>
    );
  }
  return <p style={{ margin: "4px 0 0 0", lineHeight: 1.55 }}>{text}</p>;
}

export default function CandidateCV() {
  const [matched, params] = useRoute("/candidate/:id/cv");
  const id = matched ? parseInt(params!.id, 10) : NaN;
  const { data, isLoading } = useGetCandidate(id, { query: { enabled: !isNaN(id) } });
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => { window.print(); setDownloading(false); }, 300);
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
    return (b.startDate || "").localeCompare(a.startDate || "");
  });
  const skills: any[] = (data as any).skills ?? [];
  const certifications: any[] = (data as any).certifications ?? [];
  const projects: any[] = (data as any).projects ?? [];

  const contactItems: string[] = [];
  if (p.phone) contactItems.push(p.phone);
  if (p.email) contactItems.push(p.email);
  const locationStr = [p.city, p.state, p.country].filter(Boolean).join(", ");
  if (locationStr) contactItems.push(locationStr);
  if (p.linkedIn) contactItems.push(p.linkedIn);
  if (p.portfolioWebsite) contactItems.push(p.portfolioWebsite);

  const photoUrl = p.profilePhotoUrl;
  const initials = (p.fullName || "").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const ACCENT = "#16a34a";
  const ACCENT_LIGHT = "#dcfce7";
  const SIDEBAR_BG = "#f8fafc";
  const DARK = "#0f172a";
  const MUTED = "#64748b";
  const BODY = "#334155";

  const font = "Arial, Helvetica, sans-serif";

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          html, body { margin: 0 !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .cv-wrapper { padding: 0 !important; min-height: auto !important; background: white !important; }
          .cv-page { box-shadow: none !important; margin: 0 !important; border-radius: 0 !important; max-width: none !important; width: 100% !important; }
        }
        @media screen {
          .cv-wrapper { background: #e2e8f0; min-height: 100vh; padding: 5rem 1rem 2rem; }
        }
        .cv-skill-bar { height: 6px; border-radius: 3px; background: #e2e8f0; overflow: hidden; }
        .cv-skill-fill { height: 100%; border-radius: 3px; background: ${ACCENT}; }
        .cv-section-title { font-size: 11pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: ${DARK}; border-bottom: 2px solid ${ACCENT}; padding-bottom: 4px; margin-bottom: 10px; font-family: ${font}; }
        .cv-sidebar-title { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: ${DARK}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 2px solid ${ACCENT}; font-family: ${font}; }
      `}</style>

      <div className="no-print fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => window.history.back()} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:block">Save as PDF via print dialog</span>
            <button onClick={handleDownload} disabled={downloading} className="flex items-center gap-2 px-5 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 shadow transition-colors disabled:opacity-60">
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {downloading ? "Preparing..." : "Download CV"}
            </button>
          </div>
        </div>
      </div>

      <div className="cv-wrapper">
        <div className="cv-page" style={{ maxWidth: 850, margin: "0 auto", background: "white", boxShadow: "0 4px 24px rgba(0,0,0,0.12)", borderRadius: 8, display: "flex", overflow: "hidden", minHeight: "1122px" }}>

          {/* LEFT SIDEBAR */}
          <div style={{ width: "32%", background: SIDEBAR_BG, padding: "28px 20px 24px", fontFamily: font, fontSize: "9pt", color: BODY, flexShrink: 0 }}>

            {/* Photo */}
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              {photoUrl ? (
                <img src={photoUrl} alt={p.fullName} style={{ width: 110, height: 110, borderRadius: "50%", objectFit: "cover", border: `3px solid ${ACCENT}`, margin: "0 auto" }} />
              ) : (
                <div style={{ width: 110, height: 110, borderRadius: "50%", background: ACCENT_LIGHT, border: `3px solid ${ACCENT}`, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28pt", fontWeight: 700, color: ACCENT }}>
                  {initials}
                </div>
              )}
            </div>

            {/* Contact */}
            {contactItems.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div className="cv-sidebar-title">Contact</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {p.phone && (
                    <div><div style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>Phone</div><div>{p.phone}</div></div>
                  )}
                  {p.email && (
                    <div><div style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>Email</div><div style={{ wordBreak: "break-all" }}>{p.email}</div></div>
                  )}
                  {locationStr && (
                    <div><div style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>Location</div><div>{locationStr}</div></div>
                  )}
                  {p.linkedIn && (
                    <div><div style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>LinkedIn</div><div style={{ wordBreak: "break-all" }}>{p.linkedIn}</div></div>
                  )}
                  {p.portfolioWebsite && (
                    <div><div style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>Portfolio</div><div style={{ wordBreak: "break-all" }}>{p.portfolioWebsite}</div></div>
                  )}
                </div>
              </div>
            )}

            {/* Personal Info */}
            {(p.dateOfBirth || p.gender || p.cnic) && (
              <div style={{ marginBottom: 20 }}>
                <div className="cv-sidebar-title">Personal</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {p.dateOfBirth && (
                    <div><span style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>DOB: </span>{p.dateOfBirth}</div>
                  )}
                  {p.gender && (
                    <div><span style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>Gender: </span>{p.gender}</div>
                  )}
                  {p.cnic && (
                    <div><span style={{ fontSize: "8pt", color: MUTED, fontWeight: 600 }}>CNIC: </span>{p.cnic}</div>
                  )}
                </div>
              </div>
            )}

            {/* Skills with Level Bars */}
            {skills.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div className="cv-sidebar-title">Skills</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {skills.map((sk: any, i: number) => (
                    <div key={i}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2, fontSize: "8.5pt" }}>
                        <span style={{ fontWeight: 600, color: DARK }}>{sk.skillName}</span>
                        <span style={{ color: MUTED, fontSize: "7.5pt" }}>{sk.proficiencyLevel || ""}</span>
                      </div>
                      <div className="cv-skill-bar">
                        <div className="cv-skill-fill" style={{ width: `${proficiencyPercent(sk.proficiencyLevel)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT MAIN CONTENT */}
          <div style={{ flex: 1, padding: "28px 28px 24px", fontFamily: font, fontSize: "9.5pt", color: BODY }}>

            {/* Name & Title */}
            <header style={{ marginBottom: 16, paddingBottom: 14, borderBottom: `2px solid ${DARK}` }}>
              <h1 style={{ fontSize: "22pt", fontWeight: 700, color: DARK, margin: 0, lineHeight: 1.2 }}>
                {p.fullName}
              </h1>
              {(p.currentJobTitle || p.desiredRole || p.professionalSummary) && (
                <p style={{ fontSize: "11pt", color: ACCENT, marginTop: 3, fontWeight: 500, margin: "3px 0 0" }}>
                  {p.currentJobTitle || p.desiredRole || (experience[0]?.jobTitle || "")}
                </p>
              )}
            </header>

            {/* Professional Summary */}
            {p.professionalOverview && (
              <section style={{ marginBottom: 18 }}>
                <h2 className="cv-section-title">Professional Summary</h2>
                <p style={{ fontSize: "9.5pt", color: BODY, lineHeight: 1.6, margin: 0 }}>
                  {p.professionalOverview}
                </p>
              </section>
            )}

            {/* Work Experience */}
            {experience.length > 0 && (
              <section style={{ marginBottom: 18 }}>
                <h2 className="cv-section-title">Work Experience</h2>
                {experience.map((exp: any, i: number) => (
                  <div key={i} style={{ marginBottom: i < experience.length - 1 ? 16 : 0, pageBreakInside: "avoid" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: "10.5pt", fontWeight: 700, color: DARK }}>{exp.jobTitle}</div>
                        <div style={{ fontSize: "9pt", color: ACCENT, fontWeight: 500 }}>
                          {exp.companyName}
                          {exp.employmentType ? ` · ${exp.employmentType}` : ""}
                          {exp.location ? ` · ${exp.location}` : ""}
                        </div>
                      </div>
                      <div style={{ fontSize: "8.5pt", color: MUTED, whiteSpace: "nowrap", marginLeft: 12, paddingTop: 2 }}>
                        {formatDate(exp.startDate)} – {exp.currentlyWorking ? "Present" : formatDate(exp.endDate)}
                      </div>
                    </div>
                    <div style={{ fontSize: "9pt", color: BODY }}>
                      {exp.keyResponsibilities && renderContent(exp.keyResponsibilities)}
                      {exp.achievements && (
                        <div style={{ marginTop: exp.keyResponsibilities ? 4 : 0 }}>
                          {renderContent(exp.achievements)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Education */}
            {education.length > 0 && (
              <section style={{ marginBottom: 18 }}>
                <h2 className="cv-section-title">Education</h2>
                {education.map((edu: any, i: number) => (
                  <div key={i} style={{ marginBottom: i < education.length - 1 ? 14 : 0, pageBreakInside: "avoid" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: "10.5pt", fontWeight: 700, color: DARK }}>
                          {edu.degreeTitle || edu.degree || "Degree"}
                          {edu.degreeLevel ? ` (${edu.degreeLevel})` : ""}
                        </div>
                        <div style={{ fontSize: "9pt", color: ACCENT, fontWeight: 500 }}>
                          {edu.institute || edu.institutionName}
                        </div>
                      </div>
                      <div style={{ fontSize: "8.5pt", color: MUTED, whiteSpace: "nowrap", marginLeft: 12, paddingTop: 2 }}>
                        {edu.startYear} – {edu.currentlyStudying ? "Present" : edu.completionYear}
                      </div>
                    </div>
                    {(edu.majorSubjects || edu.percentage) && (
                      <div style={{ fontSize: "8.5pt", color: BODY, marginTop: 2 }}>
                        {edu.majorSubjects && <span>{edu.majorSubjects}</span>}
                        {edu.majorSubjects && edu.percentage && <span> · </span>}
                        {edu.percentage && <span style={{ fontWeight: 600 }}>{edu.percentage}{!/[%]/.test(edu.percentage) ? "%" : ""}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <section style={{ marginBottom: 18 }}>
                <h2 className="cv-section-title">Certifications</h2>
                {certifications.map((cert: any, i: number) => (
                  <div key={i} style={{ marginBottom: i < certifications.length - 1 ? 10 : 0, pageBreakInside: "avoid" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: "10pt", fontWeight: 700, color: DARK }}>{cert.certificationTitle || cert.certificationName}</div>
                        {cert.issuingOrganization && (
                          <div style={{ fontSize: "9pt", color: ACCENT, fontWeight: 500 }}>{cert.issuingOrganization}</div>
                        )}
                      </div>
                      {cert.issueDate && (
                        <div style={{ fontSize: "8.5pt", color: MUTED, whiteSpace: "nowrap", marginLeft: 12, paddingTop: 2 }}>{cert.issueDate}</div>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <section style={{ marginBottom: 18 }}>
                <h2 className="cv-section-title">Projects</h2>
                {projects.map((proj: any, i: number) => (
                  <div key={i} style={{ marginBottom: i < projects.length - 1 ? 12 : 0, pageBreakInside: "avoid" }}>
                    <div style={{ fontSize: "10pt", fontWeight: 700, color: DARK }}>{proj.projectTitle || proj.projectName}</div>
                    {proj.description && (
                      <p style={{ fontSize: "9pt", color: BODY, margin: "2px 0 0", lineHeight: 1.55 }}>{proj.description}</p>
                    )}
                    {(proj.toolsTechnologies || proj.technologiesUsed) && (
                      <p style={{ fontSize: "8.5pt", color: MUTED, margin: "3px 0 0" }}>
                        <span style={{ fontWeight: 600 }}>Tech:</span> {proj.toolsTechnologies || proj.technologiesUsed}
                      </p>
                    )}
                  </div>
                ))}
              </section>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
