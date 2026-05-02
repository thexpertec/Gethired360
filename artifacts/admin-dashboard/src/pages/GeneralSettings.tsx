import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, Globe, Phone, Mail, MapPin, Clock, Building2, Loader2, Info } from "lucide-react";

const TIMEZONES = [
  "Asia/Karachi", "Asia/Kolkata", "Asia/Dubai", "Asia/Singapore",
  "Europe/London", "Europe/Berlin", "Europe/Paris", "America/New_York",
  "America/Chicago", "America/Denver", "America/Los_Angeles", "UTC",
];

const CURRENCIES = [
  { code: "PKR", label: "PKR — Pakistani Rupee" },
  { code: "USD", label: "USD — US Dollar" },
  { code: "GBP", label: "GBP — British Pound" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "AED", label: "AED — UAE Dirham" },
  { code: "SAR", label: "SAR — Saudi Riyal" },
  { code: "CAD", label: "CAD — Canadian Dollar" },
  { code: "AUD", label: "AUD — Australian Dollar" },
];

const DATE_FORMATS = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY  (31/12/2024)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY  (12/31/2024)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD  (2024-12-31)" },
  { value: "D MMM YYYY", label: "D MMM YYYY  (31 Dec 2024)" },
];

const DEFAULTS = {
  platform_name: "GetHired360",
  platform_tagline: "Pakistan's intelligent recruitment platform connecting top talent with leading employers.",
  support_email: "info@gethired360.com",
  support_phone: "0325 5088848",
  support_phone2: "0326 5088848",
  whatsapp_support: "923334199233",
  company_address: "Islamabad, Pakistan",
  company_address2: "Hull, UK",
  company_city: "Islamabad",
  company_country: "Pakistan",
  default_timezone: "Asia/Karachi",
  default_currency: "PKR",
  date_format: "DD/MM/YYYY",
  social_facebook: "",
  social_twitter: "",
  social_linkedin: "",
  social_instagram: "",
};

type FormState = typeof DEFAULTS;

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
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

export default function GeneralSettings() {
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
        if (settings[k] !== undefined && settings[k] !== null) {
          merged[k] = String(settings[k]);
        }
      }
      setForm(merged);
      setDirty(false);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) => api.bulkUpdateCms(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cms-settings"] });
      toast({ title: "General settings saved" });
      setDirty(false);
    },
    onError: (e: any) => toast({ title: e.message || "Failed to save", variant: "destructive" }),
  });

  const set = (key: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading settings…
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">General Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Platform identity, contact details, and regional preferences</p>
        </div>
        <Button
          onClick={() => mutation.mutate(form)}
          disabled={!dirty || mutation.isPending}
          className="bg-emerald-600 hover:bg-emerald-700 gap-2 flex-shrink-0"
        >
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

      <SectionCard icon={Globe} title="Platform Identity" description="Your platform's name and tagline shown across the site.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Platform Name</Label>
            <Input value={form.platform_name} onChange={e => set("platform_name", e.target.value)} placeholder="GetHired360" />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Tagline</Label>
            <Input value={form.platform_tagline} onChange={e => set("platform_tagline", e.target.value)} placeholder="Your recruitment platform tagline" />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Phone} title="Contact Information" description="Support channels displayed to candidates and employers.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Support Email</Label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" type="email" value={form.support_email} onChange={e => set("support_email", e.target.value)} placeholder="info@yourplatform.com" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Primary Phone</Label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" value={form.support_phone} onChange={e => set("support_phone", e.target.value)} placeholder="+92 300 0000000" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Secondary Phone</Label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" value={form.support_phone2} onChange={e => set("support_phone2", e.target.value)} placeholder="+92 321 0000000" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">WhatsApp Number</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-green-600">WA</span>
              <Input className="pl-9" value={form.whatsapp_support} onChange={e => set("whatsapp_support", e.target.value)} placeholder="923334199233" />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Country code + number, no spaces or + sign</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Building2} title="Business Address" description="Physical location shown on contact pages and legal documents.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-3">
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Primary Address</Label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" value={form.company_address} onChange={e => set("company_address", e.target.value)} placeholder="Street, Area" />
            </div>
          </div>
          <div className="md:col-span-3">
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Secondary Address <span className="text-slate-400 font-normal">(optional)</span></Label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" value={form.company_address2} onChange={e => set("company_address2", e.target.value)} placeholder="e.g. international office" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">City</Label>
            <Input value={form.company_city} onChange={e => set("company_city", e.target.value)} placeholder="Islamabad" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Country</Label>
            <Input value={form.company_country} onChange={e => set("company_country", e.target.value)} placeholder="Pakistan" />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Clock} title="Regional Preferences" description="Timezone, currency, and date formatting used throughout the dashboard.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Default Timezone</Label>
            <Select value={form.default_timezone} onValueChange={v => set("default_timezone", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIMEZONES.map(tz => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Default Currency</Label>
            <Select value={form.default_currency} onValueChange={v => set("default_currency", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Date Format</Label>
            <Select value={form.date_format} onValueChange={v => set("date_format", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DATE_FORMATS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Globe} title="Social Media Links" description="Public social profiles linked in the platform footer and contact pages.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: "social_facebook" as keyof FormState, label: "Facebook", placeholder: "https://facebook.com/yourpage" },
            { key: "social_twitter" as keyof FormState, label: "Twitter / X", placeholder: "https://twitter.com/yourhandle" },
            { key: "social_linkedin" as keyof FormState, label: "LinkedIn", placeholder: "https://linkedin.com/company/yourco" },
            { key: "social_instagram" as keyof FormState, label: "Instagram", placeholder: "https://instagram.com/yourhandle" },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <Label className="text-xs font-medium text-slate-600 mb-1.5 block">{label}</Label>
              <Input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
