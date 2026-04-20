import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useRoute, useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowLeft, User, Mail, Phone, MapPin, Globe, Linkedin, Briefcase,
  GraduationCap, Award, FolderOpen, Target, Heart, Calendar, FileText,
  ChevronDown, ExternalLink, Building, Clock, Star, TrendingUp, BookOpen,
  Eye, ClipboardList, Save, Loader2, Ban, AlertTriangle, ShieldCheck,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const STAGES = [
  "applied", "screening", "shortlisted", "interview",
  "offered", "hired", "rejected",
];
const STAGE_LABELS: Record<string, string> = {
  applied: "Applied", screening: "Screening", shortlisted: "Shortlisted",
  interview: "Interview", offered: "Offered", hired: "Hired", rejected: "Rejected",
  new: "Applied", reviewed: "Applied", pending: "Applied",
  interviewed: "Interview", recommended: "Offered",
  interview_scheduled: "Interview", interview_completed: "Interview",
  evaluation: "Interview", on_hold: "Applied",
};
const STAGE_COLORS: Record<string, string> = {
  applied: "bg-slate-100 text-slate-700", screening: "bg-amber-100 text-amber-700",
  shortlisted: "bg-indigo-100 text-indigo-700", interview: "bg-purple-100 text-purple-700",
  offered: "bg-cyan-100 text-cyan-700", hired: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
  new: "bg-slate-100 text-slate-700", pending: "bg-slate-100 text-slate-700",
  reviewed: "bg-blue-100 text-blue-700",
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

function ExpandableExperienceRow({ exp: e }: { exp: any }) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = e.keyResponsibilities || e.achievements;
  return (
    <>
      <tr className="border-t border-slate-100 hover:bg-slate-50/50">
        <td className="px-4 py-3 font-medium text-slate-800">{e.jobTitle}</td>
        <td className="px-4 py-3 text-slate-600">{e.companyName || "—"}</td>
        <td className="px-4 py-3 text-slate-600">{e.industry || "—"}</td>
        <td className="px-4 py-3 text-slate-600">{e.location || "—"}</td>
        <td className="px-4 py-3"><Badge variant="outline" className="text-xs capitalize">{e.employmentType || "Full-time"}</Badge></td>
        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{e.startDate || "—"}</td>
        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{e.currentlyWorking ? "Present" : e.endDate || "—"}</td>
        <td className="px-4 py-3">
          {hasDetails ? (
            <button onClick={() => setExpanded(!expanded)} className="text-primary hover:text-primary/80 text-xs font-medium flex items-center gap-1">
              <Eye className="w-3 h-3" /> {expanded ? "Hide" : "View"}
            </button>
          ) : <span className="text-slate-400 text-xs">—</span>}
        </td>
      </tr>
      {expanded && hasDetails && (
        <tr className="bg-slate-50/80">
          <td colSpan={8} className="px-4 py-3 border-t border-slate-100">
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              {e.keyResponsibilities && (
                <div>
                  <p className="font-semibold text-slate-600 mb-1">Key Responsibilities</p>
                  <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{e.keyResponsibilities}</p>
                </div>
              )}
              {e.achievements && (
                <div>
                  <p className="font-semibold text-slate-600 mb-1">Achievements</p>
                  <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{e.achievements}</p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function ExpandableProjectRow({ project: p }: { project: any }) {
  const [expanded, setExpanded] = useState(false);
  const hasDescription = p.description && p.description.length > 60;
  return (
    <>
      <tr className="border-t border-slate-100 hover:bg-slate-50/50">
        <td className="px-4 py-3 font-medium text-slate-800">{p.projectTitle}</td>
        <td className="px-4 py-3"><Badge variant="outline" className="text-xs capitalize">{p.projectType || "—"}</Badge></td>
        <td className="px-4 py-3 text-slate-600">{p.roleInProject || "—"}</td>
        <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate" title={p.toolsTechnologies}>{p.toolsTechnologies || "—"}</td>
        <td className="px-4 py-3">
          {p.projectLink ? (
            <a href={p.projectLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-xs flex items-center gap-1">
              <ExternalLink className="w-3 h-3" /> View
            </a>
          ) : <span className="text-slate-400 text-xs">—</span>}
        </td>
        <td className="px-4 py-3 text-slate-600">
          {p.description ? (
            hasDescription ? (
              <button onClick={() => setExpanded(!expanded)} className="text-primary hover:text-primary/80 text-xs font-medium flex items-center gap-1">
                <Eye className="w-3 h-3" /> {expanded ? "Hide" : "View"}
              </button>
            ) : <span className="text-xs">{p.description}</span>
          ) : <span className="text-slate-400 text-xs">—</span>}
        </td>
      </tr>
      {expanded && p.description && (
        <tr className="bg-slate-50/80">
          <td colSpan={6} className="px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed">{p.description}</p>
          </td>
        </tr>
      )}
    </>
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
  const { toast } = useToast();
  const [adminNotes, setAdminNotes] = useState("");
  const [adminStrengths, setAdminStrengths] = useState("");
  const [adminImprovements, setAdminImprovements] = useState("");
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesInitialized, setNotesInitialized] = useState(false);
  const [showBlacklistModal, setShowBlacklistModal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [blacklistReasonInput, setBlacklistReasonInput] = useState("");
  const [blacklistSaving, setBlacklistSaving] = useState(false);

  useEffect(() => {
    if (data?.profile && !notesInitialized) {
      setAdminNotes(data.profile.adminNotes || "");
      setAdminStrengths(data.profile.adminAreasOfStrength || "");
      setAdminImprovements(data.profile.adminAreasOfImprovement || "");
      setNotesInitialized(true);
    }
  }, [data, notesInitialized]);

  const handleSaveAdminNotes = async () => {
    setNotesSaving(true);
    try {
      await api.updateCandidateAdminNotes(id, {
        adminNotes,
        adminAreasOfStrength: adminStrengths,
        adminAreasOfImprovement: adminImprovements,
      });
      toast({ title: "Admin notes saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["candidate", id] });
    } catch {
      toast({ title: "Failed to save notes", variant: "destructive" });
    } finally {
      setNotesSaving(false);
    }
  };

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
      <Button variant="ghost" size="sm" onClick={() => window.history.length > 1 ? window.history.back() : setLocation("/candidates")}>
        <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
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

      {profile.profileStatus === "blacklisted" && profile.blacklistReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <Ban className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-red-800 text-sm">This candidate is blacklisted</span>
              {profile.blacklistedAt && (
                <span className="text-xs text-red-600">
                  on {new Date(profile.blacklistedAt).toLocaleDateString()}
                  {profile.blacklistedBy ? ` by ${profile.blacklistedBy}` : ""}
                </span>
              )}
            </div>
            <p className="text-sm text-red-900 whitespace-pre-wrap"><span className="font-medium">Reason: </span>{profile.blacklistReason}</p>
          </div>
        </div>
      )}

      {activeTab === "overview" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b bg-slate-50/50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-slate-800">Profile Status</span>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {(["new", "reviewed", "verified", "blacklisted"] as const).map(s => {
                  const active = profile.profileStatus === s;
                  const labels: Record<string, string> = { new: "New", reviewed: "Reviewed", verified: "Verified", blacklisted: "Blacklisted" };
                  const styles: Record<string, string> = {
                    new: active ? "bg-slate-200 text-slate-800 border-slate-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
                    reviewed: active ? "bg-blue-100 text-blue-800 border-blue-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
                    verified: active ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
                    blacklisted: active ? "bg-red-100 text-red-800 border-red-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
                  };
                  return (
                    <button
                      key={s}
                      onClick={async () => {
                        if (s === profile.profileStatus) return;
                        if (s === "blacklisted") {
                          setBlacklistReasonInput(profile.blacklistReason || "");
                          setPendingStatus("blacklisted");
                          setShowBlacklistModal(true);
                          return;
                        }
                        try {
                          await api.updateCandidateProfileStatus(id, s);
                          toast({ title: `Profile marked as ${labels[s]}` });
                          queryClient.invalidateQueries({ queryKey: ["candidate", id] });
                        } catch {
                          toast({ title: "Failed to update status", variant: "destructive" });
                        }
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors flex items-center gap-1.5 ${styles[s]}`}
                    >
                      {s === "blacklisted" && <Ban className="w-3 h-3" />}
                      {labels[s]}
                    </button>
                  );
                })}
              </div>
              {profile.profileStatus === "blacklisted" && (
                <div className="border border-red-200 bg-red-50/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-red-800 uppercase tracking-wide">Blacklist Reason</span>
                    <button
                      className="text-xs text-red-700 hover:text-red-900 font-medium"
                      onClick={() => { setBlacklistReasonInput(profile.blacklistReason || ""); setPendingStatus("update"); setShowBlacklistModal(true); }}
                    >
                      Edit reason
                    </button>
                  </div>
                  <p className="text-sm text-red-900 whitespace-pre-wrap">{profile.blacklistReason || <span className="italic text-red-500">No reason recorded</span>}</p>
                  {profile.blacklistedAt && (
                    <p className="text-[11px] text-red-600 mt-2">
                      Blacklisted on {new Date(profile.blacklistedAt).toLocaleString()}
                      {profile.blacklistedBy ? ` by ${profile.blacklistedBy}` : ""}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b bg-slate-50/50">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-slate-800">Admin Evaluation Notes</span>
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">Internal</span>
              </div>
              <Button
                size="sm"
                onClick={handleSaveAdminNotes}
                disabled={notesSaving}
                className="gap-1.5 h-8"
              >
                {notesSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {notesSaving ? "Saving..." : "Save Notes"}
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">General Notes</label>
                <textarea
                  value={adminNotes}
                  onChange={e => setAdminNotes(e.target.value)}
                  placeholder="Add internal notes about this candidate..."
                  className="w-full border rounded-lg px-3 py-2.5 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Areas of Strength</label>
                  <textarea
                    value={adminStrengths}
                    onChange={e => setAdminStrengths(e.target.value)}
                    placeholder="Candidate's key strengths..."
                    className="w-full border rounded-lg px-3 py-2.5 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Areas of Improvement</label>
                  <textarea
                    value={adminImprovements}
                    onChange={e => setAdminImprovements(e.target.value)}
                    placeholder="Areas where candidate can improve..."
                    className="w-full border rounded-lg px-3 py-2.5 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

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
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <GraduationCap className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Education</h3>
            <span className="text-xs text-slate-400 ml-auto">{education?.length || 0} record{education?.length !== 1 ? "s" : ""}</span>
          </div>
          {education?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Degree Level</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Degree Title</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Institute</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Subjects</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Start Year</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">End Year</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Percentage</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {education.map((e: any) => (
                    <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs capitalize">{e.degreeLevel || "—"}</Badge></td>
                      <td className="px-4 py-3 font-medium text-slate-800">{e.degreeTitle || "—"}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate" title={e.institute}>{e.institute || "—"}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate" title={e.majorSubjects}>{e.majorSubjects || "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{e.startYear || "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{e.currentlyStudying ? "Present" : e.completionYear || "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{e.percentage ? `${e.percentage}${!/[%]/.test(e.percentage) ? "%" : ""}` : "—"}</td>
                      <td className="px-4 py-3">
                        <Badge variant={e.currentlyStudying ? "default" : "secondary"} className="text-xs">
                          {e.currentlyStudying ? "Ongoing" : "Completed"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No education records added</div>
          )}
        </div>
      )}

      {activeTab === "experience" && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <Briefcase className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Work Experience</h3>
            <span className="text-xs text-slate-400 ml-auto">{experience?.length || 0} record{experience?.length !== 1 ? "s" : ""}</span>
          </div>
          {experience?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Job Title</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Company</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Industry</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Location</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Type</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Start Date</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">End Date</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {experience.map((e: any) => (
                    <ExpandableExperienceRow key={e.id} exp={e} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No experience records added</div>
          )}
        </div>
      )}

      {activeTab === "skills" && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <Star className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Skills</h3>
            <span className="text-xs text-slate-400 ml-auto">{skills?.length || 0} skill{skills?.length !== 1 ? "s" : ""}</span>
          </div>
          {skills?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Skill Name</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Category</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Level</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Experience</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s: any) => (
                    <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-800">{s.skillName}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate" title={s.skillCategory}>{s.skillCategory || "—"}</td>
                      <td className="px-4 py-3">
                        {s.proficiencyLevel ? (
                          <Badge variant="outline" className={`text-xs capitalize ${
                            s.proficiencyLevel === "Expert" ? "border-purple-300 text-purple-700 bg-purple-50" :
                            s.proficiencyLevel === "Advanced" ? "border-emerald-300 text-emerald-700 bg-emerald-50" :
                            s.proficiencyLevel === "Intermediate" ? "border-amber-300 text-amber-700 bg-amber-50" :
                            "border-blue-300 text-blue-700 bg-blue-50"
                          }`}>{s.proficiencyLevel}</Badge>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.yearsOfExperience ? `${s.yearsOfExperience} Year${s.yearsOfExperience !== 1 ? "s" : ""}` : "—"}</td>
                      <td className="px-4 py-3">
                        {s.isPrimary ? (
                          <Badge className="text-xs bg-primary/10 text-primary border-0">Primary</Badge>
                        ) : (
                          <span className="text-xs text-slate-400">Secondary</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No skills added</div>
          )}
        </div>
      )}

      {activeTab === "certifications" && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <Award className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Certifications</h3>
            <span className="text-xs text-slate-400 ml-auto">{certifications?.length || 0} record{certifications?.length !== 1 ? "s" : ""}</span>
          </div>
          {certifications?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Certification Title</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Issuing Organization</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Issue Date</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Expiry Date</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {certifications.map((c: any) => {
                    const isExpired = c.expiryDate && new Date(c.expiryDate) < new Date();
                    return (
                      <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-medium text-slate-800">{c.certificationTitle}</td>
                        <td className="px-4 py-3 text-slate-600">{c.issuingOrganization || "—"}</td>
                        <td className="px-4 py-3 text-slate-600">{c.issueDate || "—"}</td>
                        <td className="px-4 py-3 text-slate-600">{c.expiryDate || "—"}</td>
                        <td className="px-4 py-3">
                          <Badge variant={isExpired ? "destructive" : "default"} className={`text-xs ${!isExpired ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}`}>
                            {isExpired ? "Expired" : c.expiryDate ? "Valid" : "No Expiry"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No certifications added</div>
          )}
        </div>
      )}

      {activeTab === "projects" && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <FolderOpen className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Portfolio / Projects</h3>
            <span className="text-xs text-slate-400 ml-auto">{projects?.length || 0} project{projects?.length !== 1 ? "s" : ""}</span>
          </div>
          {projects?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Project Title</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Type</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Role</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Tools / Technologies</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Link</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p: any) => (
                    <ExpandableProjectRow key={p.id} project={p} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No projects added</div>
          )}
        </div>
      )}

      {activeTab === "applications" && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-3.5 border-b">
            <Briefcase className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Applied Jobs</h3>
            <span className="text-xs text-slate-400 ml-auto">{appliedJobs?.length || 0} application{appliedJobs?.length !== 1 ? "s" : ""}</span>
          </div>
          {appliedJobs?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Job Title</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Company</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Applied Date</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Status</th>
                    <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs whitespace-nowrap">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {appliedJobs.map((app: any) => (
                    <tr key={app.applicationId} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-800">{app.jobId ? <Link href={`/jobs/${app.jobId}`}><span className="hover:text-primary hover:underline cursor-pointer">{app.jobTitle}</span></Link> : app.jobTitle}</td>
                      <td className="px-4 py-3 text-slate-600">{app.company || "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3">
                        <Badge className={`${STAGE_COLORS[app.status] || STAGE_COLORS.new} border-0 text-xs`}>{STAGE_LABELS[app.status] || app.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs max-w-[200px] truncate" title={app.recruiterNotes}>{app.recruiterNotes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-slate-400 italic">No applications yet</div>
          )}
        </div>
      )}

      {showBlacklistModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => !blacklistSaving && setShowBlacklistModal(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-5 py-4 border-b bg-red-50">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-900">
                {pendingStatus === "update" ? "Update Blacklist Reason" : "Blacklist Candidate"}
              </h3>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-slate-600">
                {pendingStatus === "update"
                  ? "Update the reason this candidate is blacklisted."
                  : <>You are about to blacklist <span className="font-semibold text-slate-900">{profile.fullName}</span>. Please provide a reason — this will be stored on the candidate's profile.</>}
              </p>
              <div>
                <label className="text-xs font-medium text-slate-700 mb-1.5 block">Reason <span className="text-red-600">*</span></label>
                <textarea
                  value={blacklistReasonInput}
                  onChange={e => setBlacklistReasonInput(e.target.value)}
                  placeholder="e.g. Misrepresented experience, unprofessional conduct during interview, failed background check…"
                  rows={4}
                  autoFocus
                  className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t bg-slate-50">
              <Button variant="ghost" size="sm" disabled={blacklistSaving} onClick={() => setShowBlacklistModal(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={blacklistSaving || !blacklistReasonInput.trim()}
                onClick={async () => {
                  setBlacklistSaving(true);
                  try {
                    if (pendingStatus === "update") {
                      await api.updateCandidateBlacklistReason(id, blacklistReasonInput.trim());
                      toast({ title: "Blacklist reason updated" });
                    } else {
                      await api.updateCandidateProfileStatus(id, "blacklisted", blacklistReasonInput.trim());
                      toast({ title: "Candidate blacklisted" });
                    }
                    queryClient.invalidateQueries({ queryKey: ["candidate", id] });
                    setShowBlacklistModal(false);
                    setPendingStatus(null);
                  } catch (e: any) {
                    toast({ title: e?.message || "Failed to save", variant: "destructive" });
                  } finally {
                    setBlacklistSaving(false);
                  }
                }}
              >
                {blacklistSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Ban className="w-3.5 h-3.5 mr-1.5" />}
                {pendingStatus === "update" ? "Update reason" : "Blacklist candidate"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
