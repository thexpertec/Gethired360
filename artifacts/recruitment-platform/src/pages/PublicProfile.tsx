import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { useGetCandidate } from "@workspace/api-client-react";
import {
  MapPin, Mail, Briefcase, GraduationCap, Wrench, Award,
  FolderKanban, AlertCircle, Share2, ExternalLink, CheckCircle2,
} from "lucide-react";

export default function PublicProfile() {
  const [, params] = useRoute("/profile/:id");
  const id = params?.id ? parseInt(params.id, 10) : NaN;

  const { data, isLoading, error } = useGetCandidate(id, { query: { enabled: !isNaN(id) } });

  if (isNaN(id) || error || (!isLoading && !data)) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex items-center justify-center pt-32">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2 text-slate-900">Profile Not Found</h2>
            <p className="text-slate-500 mb-6">This candidate profile does not exist.</p>
            <Link href="/" className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-slate-500 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  const d = data as any;
  const profile = d.profile;
  const education = d.education || [];
  const experience = d.experience || [];
  const skills = d.skills || [];
  const certifications = d.certifications || [];
  const projects = d.projects || [];

  const shareUrl = window.location.href;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: `${profile.fullName} - Professional Profile`, url: shareUrl });
    } else {
      await navigator.clipboard.writeText(shareUrl);
      alert("Profile link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto space-y-6">

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <img
                src={profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                alt={profile.fullName}
                className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
              />
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-bold text-slate-900">{profile.fullName}</h1>
                {profile.professionalOverview && (
                  <p className="text-slate-600 mt-1 text-sm leading-relaxed max-w-2xl">{profile.professionalOverview}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 mt-3 justify-center sm:justify-start">
                  {profile.city && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="w-4 h-4" /> {profile.city}{profile.state ? `, ${profile.state}` : ""}
                    </span>
                  )}
                  {profile.email && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <Mail className="w-4 h-4" /> {profile.email}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3 justify-center sm:justify-start">
                  {profile.emailVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Email Verified
                    </span>
                  )}
                  {profile.phoneVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Phone Verified
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={handleShare}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
              >
                <Share2 className="w-4 h-4" /> Share Profile
              </button>
            </div>
          </div>

          {experience.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-primary" /> Work Experience
              </h2>
              <div className="space-y-4">
                {experience.map((exp: any, i: number) => (
                  <div key={i} className="border-l-2 border-primary/20 pl-4">
                    <h3 className="font-semibold text-slate-900">{exp.jobTitle || exp.job_title}</h3>
                    <p className="text-sm text-primary font-medium">{exp.company}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {exp.startDate || exp.start_date} — {exp.endDate || exp.end_date || "Present"}
                    </p>
                    {exp.description && <p className="text-sm text-slate-600 mt-1">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {education.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <GraduationCap className="w-5 h-5 text-primary" /> Education
              </h2>
              <div className="space-y-4">
                {education.map((edu: any, i: number) => (
                  <div key={i} className="border-l-2 border-primary/20 pl-4">
                    <h3 className="font-semibold text-slate-900">{edu.degree}</h3>
                    <p className="text-sm text-primary font-medium">{edu.institute}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {edu.startDate || edu.start_date} — {edu.endDate || edu.end_date || "Present"}
                    </p>
                    {edu.majorSubjects && <p className="text-sm text-slate-600 mt-1">{edu.majorSubjects || edu.major_subjects}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {skills.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Wrench className="w-5 h-5 text-primary" /> Skills & Expertise
              </h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((s: any, i: number) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium border border-primary/10"
                  >
                    {s.skillName || s.skill_name}
                    {(s.proficiencyLevel || s.proficiency_level) && (
                      <span className="text-xs text-primary/60">· {s.proficiencyLevel || s.proficiency_level}</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {certifications.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-primary" /> Certifications
              </h2>
              <div className="space-y-3">
                {certifications.map((cert: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <Award className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">{cert.certName || cert.cert_name}</h3>
                      <p className="text-xs text-slate-500">{cert.issuingOrg || cert.issuing_org}</p>
                      {cert.issueDate && <p className="text-xs text-slate-400 mt-0.5">Issued: {cert.issueDate || cert.issue_date}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {projects.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <FolderKanban className="w-5 h-5 text-primary" /> Portfolio / Projects
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <h3 className="font-semibold text-slate-900 text-sm">{proj.projectName || proj.project_name}</h3>
                    {proj.description && <p className="text-xs text-slate-600 mt-1 line-clamp-2">{proj.description}</p>}
                    {proj.projectUrl && (
                      <a href={proj.projectUrl || proj.project_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline">
                        <ExternalLink className="w-3 h-3" /> View Project
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center pt-4">
            <p className="text-sm text-slate-400">
              Profile powered by <Link href="/" className="text-primary font-medium hover:underline">GetHired360</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
