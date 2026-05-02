import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Save, Plus, Trash2, Globe, LayoutTemplate, BarChart2, Users, MessageSquare, Package, Loader2, Search } from "lucide-react";

const DEFAULT_GENERAL = {
  phone1: "0325 5088848",
  phone2: "0326 5088848",
  email: "info@gethired360.com",
  address1: "Islamabad, Pakistan",
  address2: "Hull, UK",
  whatsapp: "923334199233",
  tagline: "Pakistan's intelligent recruitment platform connecting top talent with leading employers.",
};

const DEFAULT_HERO_SLIDES = [
  { badge: "AI-Powered Matching", headline: ["Find Your Perfect", "Career Match"], sub: "Smart algorithms connect you with jobs that fit your skills, experience, and aspirations. No more endless scrolling." },
  { badge: "Verified Candidates", headline: ["Hire Top Talent", "In Record Time"], sub: "Access 80,000+ verified professionals across Pakistan. Post a job and get matched candidates within hours." },
  { badge: "Complete Platform", headline: ["Build. Apply.", "Get Hired."], sub: "Create your professional profile, generate a polished CV, and apply to top companies — all in one platform." },
];

const DEFAULT_STATS = [
  { value: "80,000+", label: "Verified candidates in our network" },
  { value: "48 hr", label: "Average time to first shortlist" },
  { value: "92%", label: "Long-term retention of placed talent" },
  { value: "150+", label: "Companies hire with us every year" },
];

const DEFAULT_TRUST_BRANDS = [
  "Systems Limited", "10Pearls", "Arbisoft", "TRG Pakistan", "Netsol", "Confiz",
  "Jazz", "Daraz", "Folio3", "Tkxel", "HBL", "Contour Software",
];

const DEFAULT_TESTIMONIALS = [
  { name: "Adnan R.", title: "Founder, FinTech Startup", quote: "We needed a senior backend engineer in two weeks. GetHired360 sent us five strong candidates in 72 hours — we hired one of them and he's still our tech lead today." },
  { name: "Sara M.", title: "HR Head, E-commerce Group", quote: "Their HR-led interviews saved my team an entire month of work. The shortlisted candidates were already pre-screened and salary-aligned. Phenomenal experience." },
  { name: "Imran K.", title: "CEO, Logistics Firm", quote: "I tried three other agencies before. GetHired360 is the first one that actually understood my business. The replacement guarantee gave me confidence to commit." },
];

const DEFAULT_PACKAGES = [
  { name: "Starter Hiring Plan", price: "PKR 10,000", tagline: "Quick access to qualified candidates", bestFor: "Small businesses or quick hiring needs", note: "You manage interviews and final selection", popular: false, features: ["Job posting on our hiring platform", "Targeted ad campaigns to attract candidates", "Smart candidate sourcing based on your requirements", "Top 5 pre-screened CVs delivered to you"], bonus: [] },
  { name: "Professional Hiring Plan", price: "Half Salary Commission", tagline: "Expert shortlisting & interviewing support", bestFor: "Growing companies that need reliable hiring support", note: "We handle sourcing + interviews, you stay involved", popular: true, features: ["Job posting on our platform", "Targeted ad campaigns to reach the right audience", "Advanced candidate sourcing & screening", "HR-led interviews by our expert recruitment team", "Final selection of the most suitable candidate"], bonus: ["You can join as a panelist during interviews"] },
  { name: "Premium Hiring Plan", price: "Full Salary Commission", tagline: "Zero hassle, guaranteed results", bestFor: "Companies that want fully managed, stress-free hiring", note: "We handle everything from start to finish", popular: false, features: ["Job posting + targeted ad campaigns", "Deep candidate sourcing, screening & shortlisting", "End-to-end HR-managed interviews & hiring", "Option to join as a panelist", "Full documentation & verification handling"], bonus: ["2 FREE replacements within 30 days", "Risk-free hiring experience"] },
];

const DEFAULT_SEO = {
  siteName: "GetHired360",
  titleTemplate: "%s | GetHired360",
  defaultTitle: "GetHired360 — Find Your Perfect Career Match in Pakistan",
  defaultDescription: "Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.",
  defaultKeywords: "jobs in Pakistan, recruitment Pakistan, hiring platform, AI job matching, career portal, employer hiring, candidate profile, Lahore jobs, Karachi jobs, Islamabad jobs",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  canonicalBase: "https://gethired360.com",
  ogImage: "https://gethired360.com/opengraph.jpg",
  twitterHandle: "@gethired360",
  twitterCard: "summary_large_image",
  googleVerification: "",
  bingVerification: "",
  schema: {
    orgName: "GetHired360",
    orgUrl: "https://gethired360.com",
    orgLogo: "https://gethired360.com/favicon.svg",
    foundingYear: "2024",
    description: "Recruitment platform connecting skilled professionals in Pakistan with top employers through AI-powered job matching.",
    sameAs: [] as string[],
  },
  pages: {
    home: { title: "GetHired360 — Find Your Perfect Career Match in Pakistan", description: "Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.", keywords: "jobs in Pakistan, recruitment Pakistan, job search, career portal, Islamabad jobs, Lahore jobs, Karachi jobs" },
    jobs: { title: "Browse Jobs in Pakistan", description: "Explore the latest job openings across Pakistan — software, marketing, sales, finance and more. AI-matched roles from top employers, updated daily.", keywords: "jobs in Pakistan, job openings, Islamabad jobs, Karachi jobs, Lahore jobs, tech jobs Pakistan, job search" },
    forEmployers: { title: "Hire Smarter With GetHired360 — Recruitment Agency for Business Owners", description: "GetHired360 is the smart hiring partner for Pakistani business owners. We source industry leaders, screen, interview and assess so you only meet the right candidates.", keywords: "hire in Pakistan, recruitment agency Pakistan, employer hiring platform, HR outsourcing Pakistan, staffing Pakistan" },
    services: { title: "Recruitment Services for Employers", description: "End-to-end recruitment solutions: candidate sourcing, vetting, interview scheduling, hiring reports and on-boarding support — built for employers in Pakistan.", keywords: "recruitment services Pakistan, hiring packages, HR services, staffing agency Pakistan, recruitment plans" },
    contact: { title: "Contact Us", description: "Get in touch with the GetHired360 team — we're here to help with hiring, candidate support, partnerships and product questions.", keywords: "contact GetHired360, recruitment agency contact, hiring support Pakistan" },
  },
};

export default function CMS() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: cmsData, isLoading } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => api.getCmsSettings(),
  });

  const [general, setGeneral] = useState(DEFAULT_GENERAL);
  const [heroSlides, setHeroSlides] = useState(DEFAULT_HERO_SLIDES);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [trustBrands, setTrustBrands] = useState<string[]>(DEFAULT_TRUST_BRANDS);
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);

  useEffect(() => {
    if (!cmsData) return;
    if (cmsData.general) setGeneral({ ...DEFAULT_GENERAL, ...cmsData.general });
    if (cmsData.hero_slides?.length) setHeroSlides(cmsData.hero_slides);
    if (cmsData.stats?.length) setStats(cmsData.stats);
    if (cmsData.trust_brands?.length) setTrustBrands(cmsData.trust_brands);
    if (cmsData.testimonials?.length) setTestimonials(cmsData.testimonials);
    if (cmsData.packages?.length) setPackages(cmsData.packages);
  }, [cmsData]);

  const saveMutation = useMutation({
    mutationFn: (settings: Record<string, any>) => api.bulkUpdateCms(settings),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cms-settings"] });
      toast({ title: "Saved!", description: "Changes are now live on the website." });
    },
    onError: (e: any) => toast({ variant: "destructive", title: "Save failed", description: e.message }),
  });

  const save = (settings: Record<string, any>) => saveMutation.mutate(settings);
  const saving = saveMutation.isPending;

  const updateSlide = (i: number, field: string, val: string) => {
    const s = [...heroSlides];
    if (field === "headline0") s[i] = { ...s[i], headline: [val, s[i].headline[1]] };
    else if (field === "headline1") s[i] = { ...s[i], headline: [s[i].headline[0], val] };
    else s[i] = { ...s[i], [field]: val };
    setHeroSlides(s);
  };

  const updateStat = (i: number, field: string, val: string) => {
    const s = [...stats]; s[i] = { ...s[i], [field]: val }; setStats(s);
  };

  const updateTestimonial = (i: number, field: string, val: string) => {
    const t = [...testimonials]; t[i] = { ...t[i], [field]: val }; setTestimonials(t);
  };

  const updatePackage = (i: number, field: string, val: any) => {
    const p = [...packages]; p[i] = { ...p[i], [field]: val }; setPackages(p);
  };

  const updateFeature = (pi: number, fi: number, val: string) => {
    const p = [...packages];
    const feats = [...p[pi].features]; feats[fi] = val;
    p[pi] = { ...p[pi], features: feats };
    setPackages(p);
  };

  const updateBonus = (pi: number, bi: number, val: string) => {
    const p = [...packages];
    const bon = [...p[pi].bonus]; bon[bi] = val;
    p[pi] = { ...p[pi], bonus: bon };
    setPackages(p);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <Globe className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Website CMS</h1>
        </div>
        <p className="text-muted-foreground text-sm">Edit content shown on the public-facing website. Changes go live immediately after saving.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="flex flex-wrap h-auto gap-1 mb-6 bg-muted p-1">
          <TabsTrigger value="general" className="flex items-center gap-1.5 text-xs sm:text-sm"><Globe className="w-3.5 h-3.5" /> General</TabsTrigger>
          <TabsTrigger value="hero" className="flex items-center gap-1.5 text-xs sm:text-sm"><LayoutTemplate className="w-3.5 h-3.5" /> Hero Slides</TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-1.5 text-xs sm:text-sm"><BarChart2 className="w-3.5 h-3.5" /> Stats</TabsTrigger>
          <TabsTrigger value="brands" className="flex items-center gap-1.5 text-xs sm:text-sm"><Users className="w-3.5 h-3.5" /> Trust Brands</TabsTrigger>
          <TabsTrigger value="testimonials" className="flex items-center gap-1.5 text-xs sm:text-sm"><MessageSquare className="w-3.5 h-3.5" /> Testimonials</TabsTrigger>
          <TabsTrigger value="packages" className="flex items-center gap-1.5 text-xs sm:text-sm"><Package className="w-3.5 h-3.5" /> Packages</TabsTrigger>
        </TabsList>

        {/* ─── GENERAL ─── */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Contact details shown in the footer, contact page, and WhatsApp button.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Phone 1</Label>
                  <Input value={general.phone1} onChange={e => setGeneral(p => ({ ...p, phone1: e.target.value }))} placeholder="0325 5088848" />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone 2</Label>
                  <Input value={general.phone2} onChange={e => setGeneral(p => ({ ...p, phone2: e.target.value }))} placeholder="0326 5088848" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Email Address</Label>
                <Input type="email" value={general.email} onChange={e => setGeneral(p => ({ ...p, email: e.target.value }))} placeholder="info@gethired360.com" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Address 1</Label>
                  <Input value={general.address1} onChange={e => setGeneral(p => ({ ...p, address1: e.target.value }))} placeholder="Islamabad, Pakistan" />
                </div>
                <div className="space-y-1.5">
                  <Label>Address 2</Label>
                  <Input value={general.address2} onChange={e => setGeneral(p => ({ ...p, address2: e.target.value }))} placeholder="Hull, UK" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>WhatsApp Number <span className="text-muted-foreground text-xs font-normal">(digits only, with country code — e.g. 923334199233)</span></Label>
                <Input value={general.whatsapp} onChange={e => setGeneral(p => ({ ...p, whatsapp: e.target.value }))} placeholder="923334199233" />
              </div>
              <div className="space-y-1.5">
                <Label>Site Tagline <span className="text-muted-foreground text-xs font-normal">(shown in footer under logo)</span></Label>
                <Textarea rows={2} value={general.tagline} onChange={e => setGeneral(p => ({ ...p, tagline: e.target.value }))} />
              </div>
              <Button onClick={() => save({ general })} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save General Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── HERO SLIDES ─── */}
        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>Hero Slides</CardTitle>
              <CardDescription>The 3 rotating slides on the homepage hero section. Each slide has a badge, two-line headline, and sub-text.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {heroSlides.map((slide, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <h3 className="font-semibold text-sm text-slate-700">Slide {i + 1}</h3>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Badge Text</Label>
                    <Input value={slide.badge} onChange={e => updateSlide(i, "badge", e.target.value)} placeholder="e.g. AI-Powered Matching" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Headline — Line 1</Label>
                      <Input value={slide.headline[0]} onChange={e => updateSlide(i, "headline0", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Headline — Line 2 <span className="text-muted-foreground text-xs font-normal">(highlighted in colour)</span></Label>
                      <Input value={slide.headline[1]} onChange={e => updateSlide(i, "headline1", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sub-text</Label>
                    <Textarea rows={2} value={slide.sub} onChange={e => updateSlide(i, "sub", e.target.value)} />
                  </div>
                </div>
              ))}
              <Button onClick={() => save({ hero_slides: heroSlides })} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Hero Slides
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── STATS ─── */}
        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle>Stats Bar</CardTitle>
              <CardDescription>The 4 numbers shown on the For Employers page stats bar (dark background section).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                {stats.map((stat, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                    <h3 className="font-semibold text-sm text-slate-700">Stat {i + 1}</h3>
                    <div className="space-y-1.5">
                      <Label>Value</Label>
                      <Input value={stat.value} onChange={e => updateStat(i, "value", e.target.value)} placeholder="80,000+" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Label</Label>
                      <Input value={stat.label} onChange={e => updateStat(i, "label", e.target.value)} placeholder="Verified candidates in our network" />
                    </div>
                  </div>
                ))}
              </div>
              <Button onClick={() => save({ stats })} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Stats
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TRUST BRANDS ─── */}
        <TabsContent value="brands">
          <Card>
            <CardHeader>
              <CardTitle>Trust Brands</CardTitle>
              <CardDescription>Company names displayed in the scrolling marquee on the homepage ("Trusted by Pakistan's top employers").</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {trustBrands.map((brand, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={brand}
                      onChange={e => { const b = [...trustBrands]; b[i] = e.target.value; setTrustBrands(b); }}
                      placeholder="Company name"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setTrustBrands(trustBrands.filter((_, j) => j !== i))}
                      className="text-destructive hover:text-destructive shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={() => setTrustBrands([...trustBrands, ""])}>
                <Plus className="w-4 h-4 mr-1" /> Add Company
              </Button>
              <div className="pt-2">
                <Button onClick={() => save({ trust_brands: trustBrands.filter(b => b.trim()) })} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Trust Brands
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TESTIMONIALS ─── */}
        <TabsContent value="testimonials">
          <Card>
            <CardHeader>
              <CardTitle>Testimonials</CardTitle>
              <CardDescription>Client quotes displayed on the For Employers page. You can add, edit, or remove testimonials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {testimonials.map((t, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-slate-700">Testimonial {i + 1}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setTestimonials(testimonials.filter((_, j) => j !== i))}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Name</Label>
                      <Input value={t.name} onChange={e => updateTestimonial(i, "name", e.target.value)} placeholder="John D." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Title / Company</Label>
                      <Input value={t.title} onChange={e => updateTestimonial(i, "title", e.target.value)} placeholder="CEO, Acme Corp" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quote</Label>
                    <Textarea rows={3} value={t.quote} onChange={e => updateTestimonial(i, "quote", e.target.value)} />
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setTestimonials([...testimonials, { name: "", title: "", quote: "" }])}>
                <Plus className="w-4 h-4 mr-1" /> Add Testimonial
              </Button>
              <div className="pt-2">
                <Button onClick={() => save({ testimonials })} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Testimonials
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── PACKAGES ─── */}
        <TabsContent value="packages">
          <div className="space-y-6">
            {packages.map((pkg, i) => (
              <Card key={i}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{pkg.name || `Package ${i + 1}`}</CardTitle>
                    {pkg.popular && <Badge className="bg-primary/10 text-primary border-primary/20">Most Popular</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Package Name</Label>
                      <Input value={pkg.name} onChange={e => updatePackage(i, "name", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Price</Label>
                      <Input value={pkg.price} onChange={e => updatePackage(i, "price", e.target.value)} placeholder="PKR 10,000 or Half Salary Commission" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Tagline</Label>
                      <Input value={pkg.tagline} onChange={e => updatePackage(i, "tagline", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Best For</Label>
                      <Input value={pkg.bestFor} onChange={e => updatePackage(i, "bestFor", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Note <span className="text-muted-foreground text-xs font-normal">(shown at bottom of card)</span></Label>
                    <Input value={pkg.note} onChange={e => updatePackage(i, "note", e.target.value)} />
                  </div>

                  <div className="space-y-2">
                    <Label>Features</Label>
                    {pkg.features.map((f: string, fi: number) => (
                      <div key={fi} className="flex items-center gap-2">
                        <Input
                          value={f}
                          onChange={e => updateFeature(i, fi, e.target.value)}
                          placeholder="Feature description"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updatePackage(i, "features", pkg.features.filter((_: string, j: number) => j !== fi))}
                          className="text-destructive hover:text-destructive shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => updatePackage(i, "features", [...pkg.features, ""])}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Feature
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Bonus Items <span className="text-muted-foreground text-xs font-normal">(optional perks shown in a highlighted box)</span></Label>
                    {pkg.bonus.map((b: string, bi: number) => (
                      <div key={bi} className="flex items-center gap-2">
                        <Input
                          value={b}
                          onChange={e => updateBonus(i, bi, e.target.value)}
                          placeholder="Bonus perk"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updatePackage(i, "bonus", pkg.bonus.filter((_: string, j: number) => j !== bi))}
                          className="text-destructive hover:text-destructive shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => updatePackage(i, "bonus", [...pkg.bonus, ""])}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Bonus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button onClick={() => save({ packages })} disabled={saving} size="lg">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Packages
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
