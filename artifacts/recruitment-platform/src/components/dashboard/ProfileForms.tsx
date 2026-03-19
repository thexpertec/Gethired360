import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUpdateCandidate } from "@workspace/api-client-react";
import type { CandidateProfile } from "@workspace/api-client-react/src/generated/api.schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Check, Loader2 } from "lucide-react";
import { PAKISTAN_STATES, getCitiesForState } from "@/data/pakistan-locations";

export function BasicInfoForm({ profile }: { profile: CandidateProfile }) {
  const { mutate, isPending } = useUpdateCandidate();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [formData, setFormData] = useState({
    fullName: profile.fullName || "",
    email: profile.email || "",
    phone: profile.phone || "",
    cnic: profile.cnic || "",
    socialProfile: profile.socialProfile || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ id: profile.id, data: { ...profile, ...formData } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}`] });
        qc.invalidateQueries({ queryKey: [`/api/candidates/${profile.id}/insights`] });
        toast({ title: "Profile updated", description: "Basic information saved successfully." });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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
          <Input id="phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required className="bg-slate-50" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cnic">CNIC / ID Number <span className="text-red-500">*</span></Label>
          <Input id="cnic" value={formData.cnic} onChange={e => setFormData({ ...formData, cnic: e.target.value })} required className="bg-slate-50" />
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
