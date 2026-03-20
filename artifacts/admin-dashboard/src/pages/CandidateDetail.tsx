import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowLeft, User, Mail, Phone, MapPin, Globe, Linkedin, Briefcase,
  GraduationCap, Award, FolderOpen, Target, Heart, Calendar, FileText,
  ChevronDown, ExternalLink, Building, Clock, Star, TrendingUp, BookOpen
} from "lucide-react";
import { useState } from "react";

const STAGES = [
  "new", "reviewed", "screening", "shortlisted",
  "interview_scheduled", "interview_completed", "evaluation",
  "recommended", "hired", "rejected", "on_hold",
];
const STAGE_LABELS: Record<string, string> = {
  new: "New", reviewed: "Reviewed", screening: "Screening",
  shortlisted: "Shortlisted", interview_scheduled: "Interview Scheduled",
  interview_completed: "Interview Completed", evaluation: "Evaluation",
  recommended: "Recommended", hired: "Hired", rejected: "Rejected",
  on_hold: "On Hold", pending: "New",
};
const STAGE_COLORS: Record<string, string> = {
  new: "bg-slate-100 text-slate-700", reviewed: "bg-blue-100 text-blue-700",
  screening: "bg-cyan-100 text-cyan-700", shortlisted: "bg-indigo-100 text-indigo-700",
  interview_scheduled: "bg-purple-100 text-purple-700", interview_completed: "bg-violet-100 text-violet-700",
  evaluation: "bg-amber-100 text-amber-700", recommended: "bg-emerald-100 text-emerald-700",
  hired: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-700",
  on_hold: "bg-orange-100 text-orange-700", pending: "bg-slate-100 text-slate-700",
};

function Section({ title, icon: Icon, children, defaultOpen = true }: { title: string; icon: any; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors">
        <div className="flex items-center gap-2.5">
          <Icon className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-5 pb-4 border-t pt-4">{children}</div>}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: any }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2 py-1.5">
      <span className="text-xs font-medium text-slate-500 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm text-slate-800">{value}</span>
    </div>
  );
}

export default function CandidateDetail() {
  const [matched, params] = useRoute("/candidates/:id");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const id = parseInt(params?.id || "0");

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", id],
    queryFn: () => api.getCandidate(id),
    enabled: !!id,
  });

  const stageMutation = useMutation({
    mutationFn: ({ stage, applicationId }: { stage: string; applicationId?: number }) =>
      api.updateCandidateStage(id, stage, applicationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["candidate", id] }),
  });

  const [stageOpen, setStageOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 max-w-5xl">
        <div className="h-8 w-48 bg-slate-100 rounded animate-pulse" />
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="p-6">
        <Button variant="ghost" onClick={() => setLocation("/candidates")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="mt-8 text-center text-muted-foreground">Candidate not found</div>
      </div>
    );
  }

  const { profile, education, experience, skills, certifications, projects, strengths, preferences, insights, documents, appliedJobs } = data;

  const latestStage = appliedJobs?.length > 0 ? appliedJobs[0].status : "new";
  const completion = insights?.completionPercentage ?? 0;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "education", label: "Education", count: education?.length },
    { id: "experience", label: "Experience", count: experience?.length },
    { id: "skills", label: "Skills", count: skills?.length },
    { id: "certifications", label: "Certifications", count: certifications?.length },
    { id: "projects", label: "Projects", count: projects?.length },
    { id: "applications", label: "Applications", count: appliedJobs?.length },
  ];

  return (
    <div className="p-6 space-y-5 max-w-5xl">
      <Button variant="ghost" size="sm" onClick={() => setLocation("/candidates")}>
        <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Candidates
      </Button>

      <div className="bg-white rounded-xl border shadow-sm p-5">
        <div className="flex items-start gap-4">
          <Avatar className="w-16 h-16 flex-shrink-0">
            {profile.profilePhotoUrl && <AvatarImage src={profile.profilePhotoUrl} />}
            <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
              {profile.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{profile.fullName}</h1>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{profile.email}</span>
                  {profile.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{profile.phone}</span>}
                  {profile.city && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{[profile.city, profile.state, profile.country].filter(Boolean).join(", ")}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button variant="outline" size="sm" onClick={() => window.open(`/profile/${profile.id}`, "_blank")}>
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Public Profile
                </Button>
                <div className="relative">
                  <button
                    onClick={() => setStageOpen(!stageOpen)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${STAGE_COLORS[latestStage] || STAGE_COLORS.new}`}
                  >
                    {STAGE_LABELS[latestStage] || "New"} <ChevronDown className="w-3 h-3" />
                  </button>
                  {stageOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setStageOpen(false)} />
                      <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-50 w-48 py-1 max-h-60 overflow-y-auto">
                        {STAGES.map(s => (
                          <button key={s} className={`w-full px-3 py-1.5 text-left text-xs hover:bg-slate-50 flex items-center gap-2 ${latestStage === s ? "font-semibold text-primary" : ""}`}
                            onClick={() => { stageMutation.mutate({ stage: s, applicationId: appliedJobs?.[0]?.applicationId }); setStageOpen(false); }}>
                            <span className={`w-2 h-2 rounded-full ${STAGE_COLORS[s]?.split(" ")[0] || "bg-slate-200"}`} />
                            {STAGE_LABELS[s]}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${completion >= 80 ? "bg-emerald-500" : completion >= 50 ? "bg-amber-500" : "bg-red-400"}`} style={{ width: `${completion}%` }} />
                </div>
                <span className="text-xs font-medium text-slate-600">{completion}% complete</span>
              </div>
              {insights?.aiJobMatchScore != null && (
                <span className="text-xs text-slate-500 flex items-center gap-1"><Star className="w-3 h-3" /> Match: {insights.aiJobMatchScore}%</span>
              )}
              <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Joined {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b pb-0">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${activeTab === t.id ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {t.label} {t.count != null && t.count > 0 && <span className="ml-1 text-xs text-slate-400">({t.count})</span>}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-4">
          <Section title="Basic Information" icon={User}>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <InfoRow label="Full Name" value={profile.fullName} />
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="Phone" value={profile.phone} />
              <InfoRow label="CNIC / ID" value={profile.cnic} />
              <InfoRow label="Date of Birth" value={profile.dateOfBirth} />
              <InfoRow label="Gender" value={profile.gender} />
              <InfoRow label="Profile Status" value={<Badge variant="secondary" className="capitalize">{profile.profileStatus}</Badge>} />
            </div>
          </Section>

          <Section title="Address" icon={MapPin}>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <InfoRow label="Country" value={profile.country} />
              <InfoRow label="State / Province" value={profile.state} />
              <InfoRow label="City" value={profile.city} />
              <InfoRow label="Area" value={profile.area} />
              <InfoRow label="Current Address" value={profile.currentAddress} />
            </div>
          </Section>

          <Section title="Professional Overview" icon={Briefcase}>
            {profile.professionalSummary && (
              <div className="mb-3">
                <p className="text-xs font-medium text-slate-500 mb-1">Summary</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{profile.professionalSummary}</p>
              </div>
            )}
            {profile.professionalOverview && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Overview</p>
                <div className="text-sm text-slate-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: profile.professionalOverview.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/on\w+\s*=/gi, "") }} />
              </div>
            )}
            {!profile.professionalSummary && !profile.professionalOverview && (
              <p className="text-sm text-slate-400 italic">No professional overview added yet</p>
            )}
          </Section>

          <Section title="Online Presence" icon={Globe}>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <InfoRow label="Social Profile" value={profile.socialProfile ? <a href={profile.socialProfile} target="_blank" className="text-primary hover:underline">{profile.socialProfile}</a> : null} />
              <InfoRow label="Portfolio Website" value={profile.portfolioWebsite ? <a href={profile.portfolioWebsite} target="_blank" className="text-primary hover:underline">{profile.portfolioWebsite}</a> : null} />
            </div>
            {!profile.socialProfile && !profile.portfolioWebsite && (
              <p className="text-sm text-slate-400 italic">No online profiles added yet</p>
            )}
          </Section>

          {strengths && strengths.length > 0 && (
            <Section title="Strengths & Areas of Improvement" icon={TrendingUp}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-emerald-700 uppercase mb-2">Strengths</h4>
                  {strengths.filter((s: any) => s.type === "strength").map((s: any) => (
                    <div key={s.id} className="mb-2 p-2.5 bg-emerald-50 rounded-lg">
                      <p className="text-sm font-medium text-slate-800">{s.title}</p>
                      {s.description && <p className="text-xs text-slate-600 mt-0.5">{s.description}</p>}
                    </div>
                  ))}
                  {strengths.filter((s: any) => s.type === "strength").length === 0 && <p className="text-xs text-slate-400 italic">None added</p>}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-amber-700 uppercase mb-2">Areas of Improvement</h4>
                  {strengths.filter((s: any) => s.type === "improvement").map((s: any) => (
                    <div key={s.id} className="mb-2 p-2.5 bg-amber-50 rounded-lg">
                      <p className="text-sm font-medium text-slate-800">{s.title}</p>
                      {s.description && <p className="text-xs text-slate-600 mt-0.5">{s.description}</p>}
                    </div>
                  ))}
                  {strengths.filter((s: any) => s.type === "improvement").length === 0 && <p className="text-xs text-slate-400 italic">None added</p>}
                </div>
              </div>
            </Section>
          )}

          {preferences && (
            <Section title="Job Preferences" icon={Target}>
              <div className="grid sm:grid-cols-2 gap-x-8">
                <InfoRow label="Expected Salary" value={preferences.expectedSalary} />
                <InfoRow label="Current Salary" value={preferences.currentSalary} />
                <InfoRow label="Availability" value={preferences.availability} />
                <InfoRow label="Available to Join" value={preferences.availableToJoin} />
                <InfoRow label="Willing to Relocate" value={preferences.willingToRelocate ? "Yes" : "No"} />
                <InfoRow label="Preferred Shift" value={preferences.preferredShiftTiming} />
              </div>
              {(preferences.preferredIndustries as any[])?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Preferred Industries</p>
                  <div className="flex flex-wrap gap-1.5">{(preferences.preferredIndustries as string[]).map((i: string) => <Badge key={i} variant="outline" className="text-xs">{i}</Badge>)}</div>
                </div>
              )}
              {(preferences.preferredLocations as any[])?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Preferred Locations</p>
                  <div className="flex flex-wrap gap-1.5">{(preferences.preferredLocations as string[]).map((l: string) => <Badge key={l} variant="outline" className="text-xs">{l}</Badge>)}</div>
                </div>
              )}
              {(preferences.preferredJobTypes as any[])?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Preferred Job Types</p>
                  <div className="flex flex-wrap gap-1.5">{(preferences.preferredJobTypes as string[]).map((t: string) => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}</div>
                </div>
              )}
              {(preferences.preferredWorkModes as any[])?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Preferred Work Modes</p>
                  <div className="flex flex-wrap gap-1.5">{(preferences.preferredWorkModes as string[]).map((m: string) => <Badge key={m} variant="outline" className="text-xs">{m}</Badge>)}</div>
                </div>
              )}
            </Section>
          )}

          {documents && documents.length > 0 && (
            <Section title="Documents" icon={FileText}>
              <div className="space-y-2">
                {documents.map((d: any) => (
                  <div key={d.id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{d.fileName}</p>
                      <p className="text-xs text-slate-500">{d.documentType} · {d.fileSize ? `${(d.fileSize / 1024).toFixed(0)} KB` : ""}</p>
                    </div>
                    {d.fileUrl && <a href={d.fileUrl} target="_blank" className="text-primary text-xs hover:underline">View</a>}
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}

      {activeTab === "education" && (
        <Section title="Education" icon={GraduationCap} defaultOpen>
          {education?.length > 0 ? (
            <div className="space-y-3">
              {education.map((e: any) => (
                <div key={e.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{e.degreeTitle || e.degreeLevel}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{e.institute}</p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">{e.degreeLevel}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                    {e.majorSubjects && <span><BookOpen className="w-3 h-3 inline mr-1" />{e.majorSubjects}</span>}
                    <span><Calendar className="w-3 h-3 inline mr-1" />{e.startYear} – {e.currentlyStudying ? "Present" : e.completionYear}</span>
                    {e.percentage && <span>Grade: {e.percentage}%</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No education records added</p>}
        </Section>
      )}

      {activeTab === "experience" && (
        <Section title="Work Experience" icon={Briefcase} defaultOpen>
          {experience?.length > 0 ? (
            <div className="space-y-3">
              {experience.map((e: any) => (
                <div key={e.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{e.jobTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><Building className="w-3 h-3" />{e.companyName}</p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">{e.employmentType || "full-time"}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                    {e.industry && <span>{e.industry}</span>}
                    {e.location && <span><MapPin className="w-3 h-3 inline mr-1" />{e.location}</span>}
                    <span><Calendar className="w-3 h-3 inline mr-1" />{e.startDate} – {e.currentlyWorking ? "Present" : e.endDate}</span>
                  </div>
                  {e.keyResponsibilities && (
                    <div className="mt-2">
                      <p className="text-xs font-medium text-slate-500 mb-0.5">Responsibilities</p>
                      <p className="text-xs text-slate-600 whitespace-pre-wrap">{e.keyResponsibilities}</p>
                    </div>
                  )}
                  {e.achievements && (
                    <div className="mt-2">
                      <p className="text-xs font-medium text-slate-500 mb-0.5">Achievements</p>
                      <p className="text-xs text-slate-600 whitespace-pre-wrap">{e.achievements}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No experience records added</p>}
        </Section>
      )}

      {activeTab === "skills" && (
        <Section title="Skills" icon={Star} defaultOpen>
          {skills?.length > 0 ? (
            <div className="space-y-2">
              {skills.map((s: any) => (
                <div key={s.id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{s.skillName}</p>
                      {s.isPrimary && <Badge className="text-[10px] bg-primary/10 text-primary border-0">Primary</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                      {s.skillCategory && <span>{s.skillCategory}</span>}
                      {s.proficiencyLevel && <span className="capitalize">{s.proficiencyLevel}</span>}
                      {s.yearsOfExperience && <span>{s.yearsOfExperience}y exp</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No skills added</p>}
        </Section>
      )}

      {activeTab === "certifications" && (
        <Section title="Certifications" icon={Award} defaultOpen>
          {certifications?.length > 0 ? (
            <div className="space-y-2">
              {certifications.map((c: any) => (
                <div key={c.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-sm font-medium">{c.certificationTitle}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{c.issuingOrganization}</p>
                  <div className="flex gap-3 mt-1.5 text-xs text-slate-500">
                    {c.issueDate && <span>Issued: {c.issueDate}</span>}
                    {c.expiryDate && <span>Expires: {c.expiryDate}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No certifications added</p>}
        </Section>
      )}

      {activeTab === "projects" && (
        <Section title="Portfolio / Projects" icon={FolderOpen} defaultOpen>
          {projects?.length > 0 ? (
            <div className="space-y-3">
              {projects.map((p: any) => (
                <div key={p.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium">{p.projectTitle}</p>
                    <Badge variant="outline" className="text-xs capitalize">{p.projectType}</Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5">{p.description}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                    {p.roleInProject && <span>Role: {p.roleInProject}</span>}
                    {p.toolsTechnologies && <span>Tools: {p.toolsTechnologies}</span>}
                    {p.projectLink && <a href={p.projectLink} target="_blank" className="text-primary hover:underline flex items-center gap-1"><ExternalLink className="w-3 h-3" />View</a>}
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No projects added</p>}
        </Section>
      )}

      {activeTab === "applications" && (
        <Section title="Applied Jobs" icon={Briefcase} defaultOpen>
          {appliedJobs?.length > 0 ? (
            <div className="space-y-2">
              {appliedJobs.map((app: any) => (
                <div key={app.applicationId} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{app.jobTitle}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                      {app.company && <span className="flex items-center gap-1"><Building className="w-3 h-3" />{app.company}</span>}
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(app.appliedAt).toLocaleDateString()}</span>
                    </div>
                    {app.recruiterNotes && <p className="text-xs text-slate-500 mt-1 italic">Note: {app.recruiterNotes}</p>}
                  </div>
                  <Badge className={`${STAGE_COLORS[app.status] || STAGE_COLORS.new} border-0 text-xs`}>{STAGE_LABELS[app.status] || app.status}</Badge>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 italic">No applications yet</p>}
        </Section>
      )}
    </div>
  );
}
