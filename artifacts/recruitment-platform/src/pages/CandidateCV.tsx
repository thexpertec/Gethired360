import { useEffect } from "react";
import { useRoute } from "wouter";
import { useGetCandidate } from "@workspace/api-client-react";

export default function CandidateCV() {
  const [matched, params] = useRoute("/candidate/:id/cv");
  const id = matched ? parseInt(params!.id, 10) : NaN;
  const { data, isLoading } = useGetCandidate(id, { query: { enabled: !isNaN(id) } });

  useEffect(() => {
    if (data && !isLoading) {
      setTimeout(() => window.print(), 600);
    }
  }, [data, isLoading]);

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-500">
        Preparing your CV…
      </div>
    );
  }

  const p: any = (data as any).profile ?? data;
  const education: any[] = (data as any).education ?? [];
  const experience: any[] = (data as any).experience ?? [];
  const skills: any[] = (data as any).skills ?? [];
  const certifications: any[] = (data as any).certifications ?? [];
  const projects: any[] = (data as any).projects ?? [];
  const allStrengths: any[] = (data as any).strengths ?? [];
  const strengths = allStrengths.filter((s: any) => s.type === "strength");
  const improvements = allStrengths.filter((s: any) => s.type === "improvement");

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-6">
      <div className="border-b-2 border-slate-800 pb-1 mb-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800">{title}</h2>
      </div>
      {children}
    </div>
  );

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4; margin: 15mm 15mm 15mm 15mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
        }
        body { font-family: 'Georgia', serif; color: #1e293b; background: white; }
      `}</style>

      <div className="no-print fixed top-4 right-4 flex gap-2 z-50">
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 shadow"
        >
          Print / Save as PDF
        </button>
        <button
          onClick={() => window.close()}
          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200"
        >
          Close
        </button>
      </div>

      <div className="max-w-[750px] mx-auto px-8 py-10 text-sm leading-relaxed">
        {/* Header */}
        <div className="mb-6 text-center border-b-2 border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">{p.fullName}</h1>
          <div className="text-slate-600 mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            {p.email && <span>{p.email}</span>}
            {p.phone && <span>{p.phone}</span>}
            {p.city && <span>{p.city}</span>}
            {p.cnic && <span>CNIC: {p.cnic}</span>}
            {p.socialProfile && <span>{p.socialProfile}</span>}
          </div>
        </div>

        {/* Professional Overview */}
        {p.professionalOverview && (
          <Section title="Professional Summary">
            <p className="text-slate-700">{p.professionalOverview}</p>
          </Section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <Section title="Work Experience">
            {experience.map((exp: any, i: number) => (
              <div key={i} className="mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-slate-800">{exp.jobTitle}</div>
                    <div className="text-slate-600">{exp.companyName}{exp.location ? ` · ${exp.location}` : ""}</div>
                  </div>
                  <div className="text-xs text-slate-500 text-right shrink-0 ml-4">
                    {exp.startDate} – {exp.currentlyWorking ? "Present" : exp.endDate}
                  </div>
                </div>
                {exp.jobDescription && <p className="text-slate-600 mt-1">{exp.jobDescription}</p>}
                {exp.achievements && <p className="text-slate-600 mt-1 italic">{exp.achievements}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <Section title="Education">
            {education.map((edu: any, i: number) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-slate-800">{edu.degree} — {edu.fieldOfStudy}</div>
                    <div className="text-slate-600">{edu.institutionName}{edu.location ? `, ${edu.location}` : ""}</div>
                  </div>
                  <div className="text-xs text-slate-500 text-right shrink-0 ml-4">
                    {edu.startYear} – {edu.currentlyStudying ? "Present" : edu.completionYear}
                    {edu.grade ? ` · ${edu.grade}` : ""}
                  </div>
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <Section title="Skills">
            <div className="flex flex-wrap gap-2">
              {skills.map((sk: any, i: number) => (
                <span key={i} className="border border-slate-300 rounded px-2 py-0.5 text-xs text-slate-700">
                  {sk.skillName}{sk.proficiencyLevel ? ` (${sk.proficiencyLevel})` : ""}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <Section title="Certifications">
            {certifications.map((cert: any, i: number) => (
              <div key={i} className="mb-2">
                <span className="font-semibold text-slate-800">{cert.certificationName}</span>
                {cert.issuingOrganization && <span className="text-slate-600"> — {cert.issuingOrganization}</span>}
                {cert.issueDate && <span className="text-slate-500 text-xs ml-2">{cert.issueDate}</span>}
              </div>
            ))}
          </Section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <Section title="Projects">
            {projects.map((proj: any, i: number) => (
              <div key={i} className="mb-3">
                <div className="font-bold text-slate-800">{proj.projectName}</div>
                {proj.description && <p className="text-slate-600">{proj.description}</p>}
                {proj.technologiesUsed && <p className="text-xs text-slate-500 mt-0.5">Technologies: {proj.technologiesUsed}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Strengths */}
        {(strengths.length > 0 || improvements.length > 0) && (
          <Section title="Strengths & Areas for Growth">
            <div className="grid grid-cols-2 gap-4">
              {strengths.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Strengths</div>
                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                    {strengths.map((s: any, i: number) => <li key={i}>{s.title}</li>)}
                  </ul>
                </div>
              )}
              {improvements.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Areas of Improvement</div>
                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                    {improvements.map((s: any, i: number) => <li key={i}>{s.title}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </Section>
        )}

        <div className="text-center text-xs text-slate-400 mt-8 border-t pt-4">
          Generated by ElevateHire · {new Date().toLocaleDateString()}
        </div>
      </div>
    </>
  );
}
