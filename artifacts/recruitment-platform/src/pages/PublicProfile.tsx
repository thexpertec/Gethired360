import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { useGetCandidate } from "@workspace/api-client-react";
import {
  MapPin, Briefcase, GraduationCap, Wrench, Award,
  FolderKanban, AlertCircle, Share2, ExternalLink, CheckCircle2,
  Globe, Calendar, TrendingUp, Star, Copy, Check,
} from "lucide-react";

const proficiencyColor = (level: string) => {
  const l = (level || "").toLowerCase();
  if (l === "expert") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (l === "advanced") return "bg-blue-100 text-blue-700 border-blue-200";
  if (l === "intermediate") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
};

export default function PublicProfile() {
  const [, params] = useRoute("/profile/:id");
  const id = params?.id ? parseInt(params.id, 10) : NaN;
  const [copied, setCopied] = useState(false);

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
  const insights = d.insights || {};

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: `${profile.fullName} - Professional Profile`, url });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const totalYears = experience.reduce((acc: number, exp: any) => {
    const startStr = exp.startDate || exp.start_date || "";
    if (!startStr) return acc;
    const start = new Date(startStr);
    if (isNaN(start.getTime())) return acc;
    const endStr = exp.endDate || exp.end_date || "";
    const end = endStr ? new Date(endStr) : new Date();
    if (isNaN(end.getTime())) return acc;
    return acc + Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365));
  }, 0);

  const expertSkills = skills.filter((s: any) => (s.proficiencyLevel || s.proficiency_level || "").toLowerCase() === "expert");
  const advancedSkills = skills.filter((s: any) => (s.proficiencyLevel || s.proficiency_level || "").toLowerCase() === "advanced");

  const strengths: { icon: string; title: string; description: string }[] = [];

  if (expertSkills.length >= 3) {
    strengths.push({
      icon: "code",
      title: "Multi-Technology Expert",
      description: `Demonstrated expert-level proficiency across ${expertSkills.length} technologies including ${expertSkills.slice(0, 3).map((s: any) => s.skillName || s.skill_name).join(", ")}, showing deep technical mastery.`,
    });
  } else if (expertSkills.length > 0) {
    strengths.push({
      icon: "code",
      title: "Technical Specialist",
      description: `Expert-level command of ${expertSkills.map((s: any) => s.skillName || s.skill_name).join(" and ")}, with a proven track record of delivering results using these technologies.`,
    });
  }

  if (Math.round(totalYears) >= 5) {
    strengths.push({
      icon: "clock",
      title: "Seasoned Professional",
      description: `With ${Math.round(totalYears)}+ years of hands-on industry experience across ${experience.length} roles, brings mature problem-solving skills and deep domain understanding.`,
    });
  } else if (Math.round(totalYears) >= 2) {
    strengths.push({
      icon: "clock",
      title: "Growing Professional",
      description: `${Math.round(totalYears)}+ years of progressive experience across ${experience.length} role${experience.length > 1 ? "s" : ""}, demonstrating consistent career growth and dedication.`,
    });
  }

  const hasLeadRole = experience.some((e: any) => {
    const title = (e.jobTitle || e.job_title || "").toLowerCase();
    return title.includes("senior") || title.includes("lead") || title.includes("manager") || title.includes("head") || title.includes("director") || title.includes("principal");
  });
  if (hasLeadRole) {
    strengths.push({
      icon: "users",
      title: "Leadership Experience",
      description: "Has held senior or leadership positions, bringing team management, mentorship, and strategic decision-making capabilities to the table.",
    });
  }

  if (skills.length >= 8) {
    const expertCount = expertSkills.length;
    const advCount = advancedSkills.length;
    strengths.push({
      icon: "layers",
      title: "Versatile Skill Set",
      description: `Commands a broad technology stack of ${skills.length} skills — ${expertCount} at expert level and ${advCount} at advanced level — enabling effective contributions across the full development lifecycle.`,
    });
  }

  if (certifications.length >= 2) {
    strengths.push({
      icon: "award",
      title: "Industry-Certified",
      description: `Holds ${certifications.length} professional certifications, reflecting commitment to continuous learning and validation of expertise by recognized organizations.`,
    });
  } else if (certifications.length === 1) {
    const certName = certifications[0].certificationTitle || certifications[0].certName || "";
    strengths.push({
      icon: "award",
      title: "Certified Professional",
      description: `Holds the ${certName} certification, demonstrating validated expertise and commitment to professional development.`,
    });
  }

  if (projects.length >= 2) {
    const types = [...new Set(projects.map((p: any) => p.projectType).filter(Boolean))];
    strengths.push({
      icon: "rocket",
      title: "Proven Builder",
      description: `Delivered ${projects.length} impactful projects${types.length > 1 ? ` spanning ${types.join(", ").toLowerCase()} work` : ""}, demonstrating ability to ship real-world solutions from concept to completion.`,
    });
  }


  const strengthIcons: Record<string, any> = {
    code: Wrench,
    clock: Calendar,
    users: Briefcase,
    layers: TrendingUp,
    award: Award,
    rocket: FolderKanban,
    globe: Globe,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/50">
      <Navbar />
      <main className="pt-20 pb-16">

        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-emerald-50/30 to-blue-50/20" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-100/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              <div className="shrink-0">
                <div className="relative">
                  <img
                    src={profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                    alt={profile.fullName}
                    className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-lg"
                  />
                  {insights.completionPercentage >= 80 && (
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white shadow-md">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  {profile.fullName}
                </h1>
                {profile.professionalSummary && (
                  <p className="text-base text-slate-600 font-medium mt-1.5">{profile.professionalSummary}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-4 justify-center md:justify-start">
                  {profile.city && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200/50 shadow-sm">
                      <MapPin className="w-3.5 h-3.5 text-primary" /> {profile.city}{profile.state ? `, ${profile.state}` : ""}
                    </span>
                  )}
                  {Math.round(totalYears) > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 bg-white/80 px-3 py-1.5 rounded-full border border-slate-200/50 shadow-sm">
                      <Briefcase className="w-3.5 h-3.5 text-primary" /> {Math.round(totalYears)}+ Years Experience
                    </span>
                  )}
                  {projects.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-violet-600 bg-violet-50/80 px-3 py-1.5 rounded-full border border-violet-100 shadow-sm">
                      <FolderKanban className="w-3.5 h-3.5" /> {projects.length} Portfolio Project{projects.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3 justify-center md:justify-start">
                  {profile.emailVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Email Verified
                    </span>
                  )}
                  {profile.phoneVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Phone Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-md hover:bg-primary/90 transition"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  {copied ? "Link Copied!" : "Share Profile"}
                </button>
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </button>
              </div>
            </div>
          </div>
        </div>

        {profile.professionalOverview && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-3">About Me</h2>
              <p className="text-slate-600 leading-relaxed text-[15px]">{profile.professionalOverview}</p>
            </div>
          </div>
        )}

        {(experience.length > 0 || skills.length > 0) && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{Math.round(totalYears) > 0 ? `${Math.round(totalYears)}+` : experience.length > 0 ? `${experience.length}` : "—"}</p>
                <p className="text-xs text-slate-500 font-medium">{Math.round(totalYears) > 0 ? "Years Experience" : experience.length > 0 ? `Role${experience.length > 1 ? "s" : ""}` : "Experience"}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{skills.length}</p>
                <p className="text-xs text-slate-500 font-medium">Technical Skills</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{certifications.length}</p>
                <p className="text-xs text-slate-500 font-medium">Certifications</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
                <FolderKanban className="w-6 h-6 text-violet-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{projects.length}</p>
                <p className="text-xs text-slate-500 font-medium">Projects</p>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {experience.length > 0 && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Work Experience</h2>
                  </div>
                  <div className="space-y-6">
                    {experience.map((exp: any, i: number) => {
                      const company = exp.companyName || exp.company_name || exp.company || "";
                      const startDt = exp.startDate || exp.start_date || "";
                      const endDt = exp.endDate || exp.end_date || "";
                      const currentlyWorking = exp.currentlyWorking || exp.currently_working;
                      const empType = exp.employmentType || exp.employment_type || "";
                      const location = exp.location || "";
                      const responsibilities = exp.keyResponsibilities || exp.key_responsibilities || "";
                      const achievements = exp.achievements || "";
                      return (
                        <div key={i} className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-3 before:h-3 before:rounded-full before:bg-primary/20 before:border-2 before:border-primary after:absolute after:left-[5px] after:top-5 after:bottom-0 after:w-0.5 after:bg-slate-100 last:after:hidden">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                            <div>
                              <h3 className="font-bold text-slate-900">{exp.jobTitle || exp.job_title}</h3>
                              <p className="text-sm text-primary font-semibold">{company}</p>
                              {(empType || location) && (
                                <p className="text-xs text-slate-400 mt-0.5">
                                  {[empType, location].filter(Boolean).join(" · ")}
                                </p>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full shrink-0">
                              <Calendar className="w-3 h-3" />
                              {startDt || "—"} — {currentlyWorking ? "Present" : endDt || "—"}
                            </span>
                          </div>
                          {responsibilities && (
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{responsibilities}</p>
                          )}
                          {achievements && (
                            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                              <span className="font-medium text-slate-600">Achievements:</span> {achievements}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {education.length > 0 && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-blue-500" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Education</h2>
                  </div>
                  <div className="space-y-5">
                    {education.map((edu: any, i: number) => {
                      const degree = edu.degreeTitle || edu.degree_title || "";
                      const level = edu.degreeLevel || edu.degree_level || "";
                      const displayDegree = degree || level;
                      const displaySub = degree && level ? level : "";
                      const startYr = edu.startYear || edu.start_year || "";
                      const endYr = edu.completionYear || edu.completion_year || "";
                      const currentlyStudying = edu.currentlyStudying || edu.currently_studying;
                      const percentage = edu.percentage;
                      return (
                        <div key={i} className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-3 before:h-3 before:rounded-full before:bg-blue-100 before:border-2 before:border-blue-400 after:absolute after:left-[5px] after:top-5 after:bottom-0 after:w-0.5 after:bg-slate-100 last:after:hidden">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                            <div>
                              <h3 className="font-bold text-slate-900">{displayDegree}</h3>
                              {displaySub && <p className="text-xs text-slate-500">{displaySub}</p>}
                              <p className="text-sm text-blue-600 font-semibold">{edu.institute}</p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full shrink-0">
                              <Calendar className="w-3 h-3" />
                              {startYr || "—"} — {currentlyStudying ? "Present" : endYr || "—"}
                            </span>
                          </div>
                          {(edu.majorSubjects || edu.major_subjects) && (
                            <p className="text-sm text-slate-500 mt-1.5">
                              <span className="font-medium text-slate-600">Subjects:</span> {edu.majorSubjects || edu.major_subjects}
                            </p>
                          )}
                          {percentage && (
                            <p className="text-sm text-slate-500 mt-0.5">
                              <span className="font-medium text-slate-600">Grade/Percentage:</span> {percentage}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {projects.length > 0 && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                      <FolderKanban className="w-5 h-5 text-violet-500" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Portfolio & Projects</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {projects.map((proj: any, i: number) => (
                      <div key={i} className="group p-5 rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-100 hover:border-primary/20 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors">
                              {proj.projectTitle || proj.projectName || proj.project_name}
                            </h3>
                            {proj.projectType && (
                              <span className="inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary mt-1">{proj.projectType}</span>
                            )}
                            {proj.roleInProject && (
                              <p className="text-xs text-slate-500 mt-1 font-medium">Role: {proj.roleInProject}</p>
                            )}
                            {proj.description && (
                              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{proj.description}</p>
                            )}
                            {(proj.toolsTechnologies || proj.technologies || proj.tech_stack) && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {(proj.toolsTechnologies || proj.technologies || proj.tech_stack || "").split(",").map((t: string, j: number) => (
                                  <span key={j} className="text-xs px-2 py-0.5 rounded-md bg-primary/5 text-primary font-medium">{t.trim()}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">

              {skills.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Wrench className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Skills</h2>
                  </div>
                  <div className="space-y-2.5">
                    {skills.map((s: any, i: number) => {
                      const level = s.proficiencyLevel || s.proficiency_level || "";
                      const pct = level.toLowerCase() === "expert" ? 95 : level.toLowerCase() === "advanced" ? 80 : level.toLowerCase() === "intermediate" ? 60 : 40;
                      return (
                        <div key={i}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-slate-800">{s.skillName || s.skill_name}</span>
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${proficiencyColor(level)}`}>
                              {level || "Basic"}
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {certifications.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                      <Award className="w-5 h-5 text-amber-500" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Certifications</h2>
                  </div>
                  <div className="space-y-3">
                    {certifications.map((cert: any, i: number) => (
                      <div key={i} className="p-4 rounded-xl bg-gradient-to-br from-amber-50/50 to-white border border-amber-100/50">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                            <Star className="w-4 h-4 text-amber-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 text-sm leading-tight">{cert.certificationTitle || cert.certName || cert.cert_name}</h3>
                            {(cert.issuingOrganization || cert.issuingOrg || cert.issuing_org) && (
                              <p className="text-xs text-slate-500 mt-0.5">{cert.issuingOrganization || cert.issuingOrg || cert.issuing_org}</p>
                            )}
                            {(cert.issueDate || cert.issue_date) && (
                              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> {cert.issueDate || cert.issue_date}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {expertSkills.length > 0 && (
                <div className="bg-gradient-to-br from-primary/5 to-emerald-50/50 rounded-2xl p-6 border border-primary/10">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-slate-900 text-sm">Top Expertise</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {expertSkills.map((s: any, i: number) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-primary text-sm font-semibold border border-primary/10 shadow-sm">
                        <Star className="w-3 h-3 fill-primary" /> {s.skillName || s.skill_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {strengths.length > 0 && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Key Strengths</h2>
                  <p className="text-xs text-slate-400">What makes this candidate stand out</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {strengths.map((s, i) => {
                  const Icon = strengthIcons[s.icon] || TrendingUp;
                  const colors = [
                    "from-primary/10 to-emerald-50 border-primary/15",
                    "from-blue-50 to-indigo-50/50 border-blue-100",
                    "from-violet-50 to-purple-50/50 border-violet-100",
                    "from-amber-50 to-orange-50/50 border-amber-100",
                    "from-rose-50 to-pink-50/50 border-rose-100",
                    "from-cyan-50 to-teal-50/50 border-cyan-100",
                    "from-emerald-50 to-green-50/50 border-emerald-100",
                  ];
                  const iconColors = [
                    "bg-primary/15 text-primary",
                    "bg-blue-100 text-blue-600",
                    "bg-violet-100 text-violet-600",
                    "bg-amber-100 text-amber-600",
                    "bg-rose-100 text-rose-600",
                    "bg-cyan-100 text-cyan-600",
                    "bg-emerald-100 text-emerald-600",
                  ];
                  return (
                    <div key={i} className={`p-5 rounded-xl bg-gradient-to-br border ${colors[i % colors.length]} transition-all hover:shadow-md`}>
                      <div className="flex items-start gap-3.5">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconColors[i % iconColors.length]}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm">{s.title}</h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 flex justify-center">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl bg-gradient-to-r from-primary to-emerald-500 text-white text-lg font-bold shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Briefcase className="w-5 h-5" /> Hire Me
          </button>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm">
            <img src={`${import.meta.env.BASE_URL}images/logo-mark.png`} alt="" className="w-5 h-5" />
            <p className="text-sm text-slate-500">
              Profile powered by <Link href="/" className="text-primary font-semibold hover:underline">GetHired360</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
