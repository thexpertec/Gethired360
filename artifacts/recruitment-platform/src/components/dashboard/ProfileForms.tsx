import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUpdateCandidate } from "@workspace/api-client-react";
import type { CandidateProfile } from "@workspace/api-client-react/src/generated/api.schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Check, Loader2, ChevronDown, Phone } from "lucide-react";
import { PAKISTAN_STATES, getCitiesForState } from "@/data/pakistan-locations";

const COUNTRY_CODES = [
  { code: "+92", label: "PK +92" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+971", label: "AE +971" },
  { code: "+966", label: "SA +966" },
  { code: "+91", label: "IN +91" },
  { code: "+61", label: "AU +61" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+86", label: "CN +86" },
  { code: "+81", label: "JP +81" },
  { code: "+82", label: "KR +82" },
  { code: "+90", label: "TR +90" },
  { code: "+20", label: "EG +20" },
  { code: "+234", label: "NG +234" },
  { code: "+27", label: "ZA +27" },
  { code: "+55", label: "BR +55" },
  { code: "+52", label: "MX +52" },
  { code: "+60", label: "MY +60" },
  { code: "+65", label: "SG +65" },
];

function parsePhone(phone: string) {
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  const trimmed = phone.replace(/^\s+/, "");
  for (const c of sorted) {
    if (trimmed.startsWith(c.code)) {
      return { countryCode: c.code, number: trimmed.slice(c.code.length).replace(/\D/g, "").slice(0, 10) };
    }
  }
  return { countryCode: "+92", number: trimmed.replace(/\D/g, "").slice(0, 10) };
}

export function BasicInfoForm({ profile }: { profile: CandidateProfile }) {
  const { mutate, isPending } = useUpdateCandidate();
  const { toast } = useToast();
  const qc = useQueryClient();

  const parsed = parsePhone(profile.phone || "");
  const [formData, setFormData] = useState({
    fullName: profile.fullName || "",
    email: profile.email || "",
    phone: parsed.number,
    countryCode: parsed.countryCode,
    cnic: profile.cnic || "",
    socialProfile: profile.socialProfile || "",
  });
  const [phoneError, setPhoneError] = useState("");
  const [cnicError, setCnicError] = useState("");
  const phoneDigits = formData.phone.replace(/\D/g, "");
  const phoneIsValid = phoneDigits.length === 10;

  const cnicRegex = /^\d{5}-\d{7}-\d$/;
  const cnicIsValid = !formData.cnic || cnicRegex.test(formData.cnic);

  const handleBasicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneIsValid) {
      setPhoneError("Phone number must be exactly 10 digits");
      return;
    }
    if (formData.cnic && !cnicIsValid) {
      setCnicError("CNIC must be in format: 33333-9893333-7 (5-7-1 digits)");
      return;
    }
    const submitData = { ...formData, phone: `${formData.countryCode} ${formData.phone}` };
    delete (submitData as any).countryCode;
    mutate({ id: profile.id, data: { ...profile, ...submitData } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}`] });
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}/insights`] });
        toast({ title: "Profile updated", description: "Basic information saved successfully." });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  return (
    <form onSubmit={handleBasicSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name <span className="text-red-500">*</span></Label>
          <Input id="fullName" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required className="bg-slate-50" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
          <Input id="email" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required className="bg-slate-50" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
          <div className="flex gap-2">
            <div className="relative shrink-0">
              <select
                value={formData.countryCode}
                onChange={e => setFormData({ ...formData, countryCode: e.target.value })}
                className="appearance-none w-[110px] h-10 pl-3 pr-7 rounded-md border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              >
                {COUNTRY_CODES.map(c => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={e => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                setFormData({ ...formData, phone: val });
                if (val && val.length !== 10) setPhoneError("Phone number must be exactly 10 digits");
                else setPhoneError("");
              }}
              placeholder="3334199233"
              maxLength={10}
              required
              className="bg-slate-50 flex-1"
            />
          </div>
          <p className="text-xs text-slate-400">Format: {formData.countryCode} + 10 digits</p>
          {phoneError && formData.phone && <p className="text-xs text-red-500">{phoneError}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="cnic">CNIC / ID Number <span className="text-red-500">*</span></Label>
          <Input
            id="cnic"
            value={formData.cnic}
            onChange={e => {
              const raw = e.target.value.replace(/[^0-9-]/g, "");
              const digits = raw.replace(/-/g, "");
              if (digits.length > 13) return;
              let formatted = "";
              for (let i = 0; i < digits.length; i++) {
                if (i === 5 || i === 12) formatted += "-";
                formatted += digits[i];
              }
              setFormData({ ...formData, cnic: formatted });
              if (formatted && !/^\d{5}-\d{7}-\d$/.test(formatted)) {
                setCnicError("Format: XXXXX-XXXXXXX-X (5-7-1 digits)");
              } else {
                setCnicError("");
              }
            }}
            placeholder="33333-9893333-7"
            maxLength={15}
            required
            className="bg-slate-50"
          />
          <p className="text-xs text-slate-400">Format: XXXXX-XXXXXXX-X (5 digits - 7 digits - 1 digit)</p>
          {cnicError && formData.cnic && <p className="text-xs text-red-500">{cnicError}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="socialProfile">LinkedIn Profile URL</Label>
          <Input id="socialProfile" value={formData.socialProfile} onChange={e => setFormData({ ...formData, socialProfile: e.target.value })} className="bg-slate-50" placeholder="https://linkedin.com/in/..." />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} className="px-6 rounded-xl">
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>
    </form>
  );
}

export function OverviewForm({ profile }: { profile: CandidateProfile }) {
  const { mutate, isPending } = useUpdateCandidate();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [overview, setOverview] = useState(profile.professionalOverview || "");

  const wordCount = overview.trim() ? overview.trim().split(/\s+/).length : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ id: profile.id, data: { ...profile, professionalOverview: overview } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}`] });
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}/insights`] });
        toast({ title: "Overview saved" });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="overview">Professional Summary (50–150 words recommended)</Label>
        <Textarea
          id="overview"
          value={overview}
          onChange={e => setOverview(e.target.value)}
          className="min-h-[150px] bg-slate-50 text-base"
          placeholder="Highlight your key achievements, skills, and career goals..."
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Be concise and impactful.</span>
          <span className={wordCount > 150 ? "text-amber-600" : wordCount >= 50 ? "text-green-600" : "text-slate-400"}>
            {wordCount} / 150 words
          </span>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} className="px-6 rounded-xl">
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
          Save Overview
        </Button>
      </div>
    </form>
  );
}

export function AddressForm({ profile }: { profile: CandidateProfile }) {
  const { mutate, isPending } = useUpdateCandidate();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [formData, setFormData] = useState({
    country: (profile as any).country || "Pakistan",
    state: (profile as any).state || "",
    city: profile.city || "",
    area: (profile as any).area || "",
    currentAddress: (profile as any).currentAddress || "",
  });

  const isPakistan = formData.country === "Pakistan";
  const availableStates = isPakistan ? PAKISTAN_STATES : [];
  const availableCities = isPakistan ? getCitiesForState(formData.state) : [];

  const handleCountryChange = (value: string) => {
    setFormData({ ...formData, country: value, state: "", city: "" });
  };

  const handleStateChange = (value: string) => {
    setFormData({ ...formData, state: value, city: "" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ id: profile.id, data: { ...profile, ...formData } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}`] });
        toast({ title: "Address updated", description: "Address information saved successfully." });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <select
            id="country"
            value={formData.country}
            onChange={e => handleCountryChange(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
          >
            <option value="">Select Country</option>
            <option value="Pakistan">🇵🇰 Pakistan</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State / Province</Label>
          {isPakistan ? (
            <select
              id="state"
              value={formData.state}
              onChange={e => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
            >
              <option value="">Select State / Province</option>
              {availableStates.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          ) : (
            <Input id="state" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} className="bg-slate-50" placeholder="State / Province" />
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          {isPakistan && availableCities.length > 0 ? (
            <select
              id="city"
              value={formData.city}
              onChange={e => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
            >
              <option value="">Select City</option>
              {availableCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          ) : (
            <Input id="city" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} className="bg-slate-50" placeholder="City" />
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">Area / Town</Label>
          <Input id="area" value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })} className="bg-slate-50" placeholder="Gulberg III" />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="currentAddress">Full Address</Label>
          <Input id="currentAddress" value={formData.currentAddress} onChange={e => setFormData({ ...formData, currentAddress: e.target.value })} className="bg-slate-50" placeholder="House #123, Street 45, Gulberg III, Lahore" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} className="px-6 rounded-xl">
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
          Save Address
        </Button>
      </div>
    </form>
  );
}
