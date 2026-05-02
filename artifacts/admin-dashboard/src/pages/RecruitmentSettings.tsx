import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Save, Briefcase, Users, GitBranch, ClipboardList, Loader2, Info } from "lucide-react";

const DEFAULTS = {
  job_expiry_days: "30",
  default_visibility: "public",
  default_work_mode: "On-site",
  default_job_type: "Full-time",
  auto_close_expired: "true",
  max_active_applications: "10",
  allow_reapply_days: "90",
  cv_required: "true",
  cover_letter_required: "false",
  min_experience_required: "false",
  pipeline_applied: "Applied",
  pipeline_screening: "Screening",
  pipeline_interview: "Interview",
  pipeline_offer: "Offer",
  pipeline_hired: "Hired",
  pipeline_rejected: "Rejected",
  candidates_per_page: "20",
  jobs_per_page: "15",
  shortlist_limit: "10",
  scoring_job_skills_weight: "50",
  scoring_profile_weight: "20",
  scoring_soft_skills_weight: "30",
};

type FormState = typeof DEFAULTS;

const PIPELINE_STAGES: { key: keyof FormState; label: string; color: string; badgeClass: string }[] = [
  { key: "pipeline_applied",   label: "Stage 1 — Entry",     color: "text-slate-600",   badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
  { key: "pipeline_screening", label: "Stage 2 — Screening", color: "text-blue-600",    badgeClass: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "pipeline_interview", label: "Stage 3 — Interview", color: "text-violet-600",  badgeClass: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "pipeline_offer",     label: "Stage 4 — Offer",     color: "text-amber-600",   badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  { key: "pipeline_hired",     label: "Stage 5 — Success",   color: "text-emerald-600", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { key: "pipeline_rejected",  label: "Stage 6 — End",       color: "text-red-600",     badgeClass: "bg-red-50 text-red-700 border-red-200" },
];

function SectionCard({ icon: Icon, title, description, children }: { icon: React.ElementType; title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-emerald-600" />
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        </div>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ToggleRow({ label, sub, checked, onCheckedChange }: { label: string; sub: string; checked: boolean; onCheckedChange: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function RecruitmentSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(DEFAULTS);
  const [dirty, setDirty] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => api.getCmsSettings(),
  });

  useEffect(() => {
    if (settings) {
      const merged: FormState = { ...DEFAULTS };
      for (const k of Object.keys(DEFAULTS) as (keyof FormState)[]) {
        if (settings[k] !== undefined && settings[k] !== null) merged[k] = String(settings[k]);
      }
      setForm(merged);
      setDirty(false);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) => api.bulkUpdateCms(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cms-settings"] });
      toast({ title: "Recruitment settings saved" });
      setDirty(false);
    },
    onError: (e: any) => toast({ title: e.message || "Failed to save", variant: "destructive" }),
  });

  const set = (key: keyof FormState, value: string) => { setForm(p => ({ ...p, [key]: value })); setDirty(true); };
  const toggle = (key: keyof FormState) => { setForm(p => ({ ...p, [key]: p[key] === "true" ? "false" : "true" })); setDirty(true); };
  const isOn = (key: keyof FormState) => form[key] === "true";

  const totalWeight =
    (parseInt(form.scoring_job_skills_weight) || 0) +
    (parseInt(form.scoring_profile_weight) || 0) +
    (parseInt(form.scoring_soft_skills_weight) || 0);

  if (isLoading) return <div className="p-8 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading settings…</div>;

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Recruitment Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Job posting defaults, application rules, pipeline stages, and scoring weights</p>
        </div>
        <Button onClick={() => mutation.mutate(form)} disabled={!dirty || mutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 gap-2 flex-shrink-0">
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </Button>
      </div>

      {dirty && (
        <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <Info className="w-3.5 h-3.5 flex-shrink-0" />
          You have unsaved changes. Click "Save Changes" to apply them.
        </div>
      )}

      <SectionCard icon={Briefcase} title="Job Posting Defaults" description="Default values pre-filled when a new job is created.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Job Expiry (days)</Label>
            <Input type="number" min={1} max={365} value={form.job_expiry_days} onChange={e => set("job_expiry_days", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Days until a posted job automatically expires</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Shortlist Limit per Job</Label>
            <Input type="number" min={1} max={200} value={form.shortlist_limit} onChange={e => set("shortlist_limit", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Maximum candidates to shortlist for a single job</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Default Visibility</Label>
            <Select value={form.default_visibility} onValueChange={v => set("default_visibility", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public — visible to all candidates</SelectItem>
                <SelectItem value="internal">Internal — admin / team only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Default Work Mode</Label>
            <Select value={form.default_work_mode} onValueChange={v => set("default_work_mode", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["On-site", "Remote", "Hybrid"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Default Job Type</Label>
            <Select value={form.default_job_type} onValueChange={v => set("default_job_type", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Full-time", "Part-time", "Contract", "Internship", "Freelance"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
            <div>
              <p className="text-sm font-medium text-slate-700">Auto-close expired jobs</p>
              <p className="text-xs text-slate-500">Mark jobs as closed once past the expiry date</p>
            </div>
            <Switch checked={isOn("auto_close_expired")} onCheckedChange={() => toggle("auto_close_expired")} />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={ClipboardList} title="Application Rules" description="Control candidate application behavior and submission requirements.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Max Concurrent Applications per Candidate</Label>
            <Input type="number" min={1} max={100} value={form.max_active_applications} onChange={e => set("max_active_applications", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Blocks new applications once this limit is reached</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Re-apply Cooldown (days)</Label>
            <Input type="number" min={0} max={365} value={form.allow_reapply_days} onChange={e => set("allow_reapply_days", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Wait time before re-applying to the same job (0 = no restriction)</p>
          </div>
          <ToggleRow
            label="CV / Resume required"
            sub="Block submissions without an uploaded document"
            checked={isOn("cv_required")}
            onCheckedChange={() => toggle("cv_required")}
          />
          <ToggleRow
            label="Cover letter required"
            sub="Require a written cover letter for every application"
            checked={isOn("cover_letter_required")}
            onCheckedChange={() => toggle("cover_letter_required")}
          />
          <ToggleRow
            label="Enforce minimum experience"
            sub="Reject applications that don't meet the job's min. experience"
            checked={isOn("min_experience_required")}
            onCheckedChange={() => toggle("min_experience_required")}
          />
        </div>
      </SectionCard>

      <SectionCard icon={GitBranch} title="Pipeline Stage Labels" description="Customise the display name for each hiring stage. Changes are cosmetic and don't affect existing data.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
          {PIPELINE_STAGES.map(({ key, label, badgeClass }) => (
            <div key={key}>
              <div className="flex items-center gap-2 mb-1.5">
                <Label className="text-xs font-medium text-slate-600">{label}</Label>
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 ${badgeClass}`}>{form[key] || "—"}</Badge>
              </div>
              <Input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={DEFAULTS[key]} />
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-400 mt-2">The badge preview above updates as you type.</p>
      </SectionCard>

      <SectionCard icon={Users} title="Candidate Scoring Weights" description="Percentage weights used to compute composite hire scores. Must add up to 100%.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Job Skills Weight (%)</Label>
            <Input type="number" min={0} max={100} value={form.scoring_job_skills_weight} onChange={e => set("scoring_job_skills_weight", e.target.value)} />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Profile / Experience Weight (%)</Label>
            <Input type="number" min={0} max={100} value={form.scoring_profile_weight} onChange={e => set("scoring_profile_weight", e.target.value)} />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Soft Skills Weight (%)</Label>
            <Input type="number" min={0} max={100} value={form.scoring_soft_skills_weight} onChange={e => set("scoring_soft_skills_weight", e.target.value)} />
          </div>
        </div>
        <div className={`mt-3 flex items-center gap-2 text-xs rounded-lg px-3 py-2 ${totalWeight === 100 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          <span className="font-semibold">Total: {totalWeight}%</span>
          {totalWeight === 100 ? "✓ Weights are balanced." : "⚠ Weights must sum to exactly 100%."}
        </div>
      </SectionCard>

      <SectionCard icon={Users} title="Display Preferences" description="Pagination defaults used on list pages throughout the dashboard.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Candidates per page</Label>
            <Select value={form.candidates_per_page} onValueChange={v => set("candidates_per_page", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["10", "15", "20", "25", "50"].map(n => <SelectItem key={n} value={n}>{n} per page</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Jobs per page</Label>
            <Select value={form.jobs_per_page} onValueChange={v => set("jobs_per_page", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["10", "15", "20", "25", "50"].map(n => <SelectItem key={n} value={n}>{n} per page</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
