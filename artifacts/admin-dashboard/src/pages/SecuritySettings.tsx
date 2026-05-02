import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, ShieldCheck, KeyRound, Clock, AlertTriangle, Lock, UserCheck, Loader2, Info } from "lucide-react";

const DEFAULTS = {
  session_timeout_hours: "24",
  force_password_change_days: "0",
  password_min_length: "8",
  password_require_uppercase: "true",
  password_require_numbers: "true",
  password_require_special: "false",
  password_min_unique_chars: "0",
  max_login_attempts: "5",
  lockout_duration_minutes: "30",
  allow_candidate_self_register: "true",
  allow_employer_self_register: "true",
  email_verification_required: "true",
  admin_ip_whitelist: "",
  audit_log_retention_days: "90",
};

type FormState = typeof DEFAULTS;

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

export default function SecuritySettings() {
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
      toast({ title: "Security settings saved" });
      setDirty(false);
    },
    onError: (e: any) => toast({ title: e.message || "Failed to save", variant: "destructive" }),
  });

  const set = (key: keyof FormState, value: string) => { setForm(p => ({ ...p, [key]: value })); setDirty(true); };
  const toggle = (key: keyof FormState) => { setForm(p => ({ ...p, [key]: p[key] === "true" ? "false" : "true" })); setDirty(true); };
  const isOn = (key: keyof FormState) => form[key] === "true";

  if (isLoading) return <div className="p-8 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading settings…</div>;

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Security & Access</h1>
          <p className="text-sm text-slate-500 mt-0.5">Session management, password policy, login protection, and registration access controls</p>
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

      <SectionCard icon={Clock} title="Session Policy" description="Control how long admin and staff sessions remain active before requiring re-authentication.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Admin Session Timeout</Label>
            <Select value={form.session_timeout_hours} onValueChange={v => set("session_timeout_hours", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[
                  ["1", "1 hour"],
                  ["2", "2 hours"],
                  ["4", "4 hours"],
                  ["8", "8 hours"],
                  ["12", "12 hours"],
                  ["24", "24 hours (1 day)"],
                  ["48", "48 hours (2 days)"],
                  ["72", "72 hours (3 days)"],
                  ["168", "7 days"],
                ].map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400 mt-1">Admin users are automatically logged out after this idle period</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Force Password Change Every (days)</Label>
            <Input
              type="number" min={0} max={365}
              value={form.force_password_change_days}
              onChange={e => set("force_password_change_days", e.target.value)}
            />
            <p className="text-[11px] text-slate-400 mt-1">Users must reset their password after this many days (0 = disabled)</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Activity Log Retention (days)</Label>
            <Input
              type="number" min={7} max={3650}
              value={form.audit_log_retention_days}
              onChange={e => set("audit_log_retention_days", e.target.value)}
            />
            <p className="text-[11px] text-slate-400 mt-1">Logs older than this are eligible for archiving (0 = keep indefinitely)</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={KeyRound} title="Password Policy" description="Minimum requirements enforced whenever an admin or user sets or changes their password.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Minimum Password Length</Label>
            <Input type="number" min={6} max={64} value={form.password_min_length} onChange={e => set("password_min_length", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Recommended: 8 or more characters</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Minimum Unique Characters</Label>
            <Input type="number" min={0} max={20} value={form.password_min_unique_chars} onChange={e => set("password_min_unique_chars", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Set to 0 to disable (prevents repeating characters)</p>
          </div>
          <ToggleRow
            label="Require uppercase letter"
            sub="Password must contain at least one A–Z character"
            checked={isOn("password_require_uppercase")}
            onCheckedChange={() => toggle("password_require_uppercase")}
          />
          <ToggleRow
            label="Require number"
            sub="Password must contain at least one digit (0–9)"
            checked={isOn("password_require_numbers")}
            onCheckedChange={() => toggle("password_require_numbers")}
          />
          <ToggleRow
            label="Require special character"
            sub="Password must contain at least one of: ! @ # $ % ^ & *"
            checked={isOn("password_require_special")}
            onCheckedChange={() => toggle("password_require_special")}
          />
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
          <p className="text-xs font-semibold text-slate-600 mb-1">Current policy summary</p>
          <p className="text-xs text-slate-500">
            Minimum {form.password_min_length} characters
            {isOn("password_require_uppercase") ? ", one uppercase" : ""}
            {isOn("password_require_numbers") ? ", one number" : ""}
            {isOn("password_require_special") ? ", one special character" : ""}
            {parseInt(form.password_min_unique_chars) > 0 ? `, ${form.password_min_unique_chars} unique chars` : ""}
            .
          </p>
        </div>
      </SectionCard>

      <SectionCard icon={AlertTriangle} title="Login Protection" description="Brute-force detection and account lockout to protect against unauthorized access.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Max Failed Login Attempts</Label>
            <Input type="number" min={3} max={20} value={form.max_login_attempts} onChange={e => set("max_login_attempts", e.target.value)} />
            <p className="text-[11px] text-slate-400 mt-1">Account is locked after this many consecutive failures</p>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Lockout Duration</Label>
            <Select value={form.lockout_duration_minutes} onValueChange={v => set("lockout_duration_minutes", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[
                  ["5", "5 minutes"],
                  ["10", "10 minutes"],
                  ["15", "15 minutes"],
                  ["30", "30 minutes"],
                  ["60", "1 hour"],
                  ["1440", "24 hours"],
                ].map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400 mt-1">How long the account stays locked after too many failures</p>
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Admin IP Whitelist <span className="text-slate-400 font-normal">(optional)</span></Label>
            <Input
              value={form.admin_ip_whitelist}
              onChange={e => set("admin_ip_whitelist", e.target.value)}
              placeholder="e.g. 203.0.113.0, 198.51.100.0 (comma-separated, leave blank to allow all)"
            />
            <p className="text-[11px] text-slate-400 mt-1">Only these IPs can access the admin panel. Leave blank to allow all IPs.</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Lock} title="Registration Access" description="Control who can self-register on the candidate and employer platforms.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ToggleRow
            label="Candidate self-registration"
            sub="Allow candidates to create their own accounts"
            checked={isOn("allow_candidate_self_register")}
            onCheckedChange={() => toggle("allow_candidate_self_register")}
          />
          <ToggleRow
            label="Employer self-registration"
            sub="Allow employers to create their own accounts"
            checked={isOn("allow_employer_self_register")}
            onCheckedChange={() => toggle("allow_employer_self_register")}
          />
          <ToggleRow
            label="Email verification required"
            sub="New accounts must verify their email before logging in"
            checked={isOn("email_verification_required")}
            onCheckedChange={() => toggle("email_verification_required")}
          />
        </div>
      </SectionCard>

      <SectionCard icon={UserCheck} title="Two-Factor Authentication" description="Strengthen security for admin accounts with an additional verification step.">
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
          <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-500">2FA setup coming soon</p>
          <p className="text-xs text-slate-400 mt-1">TOTP authenticator app support (Google Authenticator, Authy) will be available in a future release.</p>
        </div>
      </SectionCard>
    </div>
  );
}
