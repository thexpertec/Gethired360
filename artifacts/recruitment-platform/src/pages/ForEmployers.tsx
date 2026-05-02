import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useCMS } from "@/hooks/useCMS";
import { useSEO } from "@/hooks/useSEO";
import { SEO } from "@/components/SEO";
import { LeadInquiryDialog } from "@/components/LeadInquiryDialog";
import {
  ArrowRight, CheckCircle2, Sparkles, Target, Zap, Users, Shield, Clock,
  Search, UserCheck, MessageSquareText, ClipboardCheck, FileSignature, Award,
  TrendingDown, AlertTriangle, Hourglass, DollarSign, Headphones, Star,
  Briefcase, Phone, RefreshCw, ChevronDown, ChevronUp,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Lead-inquiry modal context — every CTA button on this page opens it.       */
/* ─────────────────────────────────────────────────────────────────────────── */
type LeadModalCtx = { open: (source?: string) => void };
const LeadModalContext = createContext<LeadModalCtx>({ open: () => {} });
const useLeadModal = () => useContext(LeadModalContext);

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Reusable inline CTA component                                             */
/* ─────────────────────────────────────────────────────────────────────────── */
function SectionCTA({ label = "Hire Your Next Champion", source, subtle = false }: { label?: string; source?: string; subtle?: boolean }) {
  const { open } = useLeadModal();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${subtle ? "" : "mt-8"} justify-center`}>
      <button
        type="button"
        onClick={() => open(source || label)}
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 hover:-translate-y-0.5 transition-all"
      >
        {label} <ArrowRight className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => open(`${source || label} (call)`)}
        className="inline-flex items-center gap-2 px-5 py-3.5 text-primary font-semibold hover:underline underline-offset-4"
      >
        <Phone className="w-4 h-4" /> Talk to a Hiring Expert
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  HERO                                                                      */
/* ─────────────────────────────────────────────────────────────────────────── */
function Hero() {
  const { open } = useLeadModal();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-green-50/40 py-20 sm:py-28">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "32px 32px" }} />
      </div>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" /> For Business Owners & Hiring Managers
        </span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
          Hire Smarter. Hire Faster.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-600">Hire the Right One.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          We do the heavy lifting — sourcing industry leaders, screening, interviewing, and assessing — so you only meet the candidates worth your time.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => open("Hero — Submit Your Hiring Need")}
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-xl shadow-primary/25 hover:bg-primary/90 hover:-translate-y-0.5 transition-all text-base"
          >
            Submit Your Hiring Need <ArrowRight className="w-5 h-5" />
          </button>
          <a href="#how-it-works">
            <button className="inline-flex items-center gap-2 px-8 py-4 bg-white border-2 border-slate-200 text-slate-800 font-semibold rounded-xl hover:border-primary hover:text-primary transition-all">
              See How It Works
            </button>
          </a>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-500">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> First shortlist in 48 hours</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> 30-day replacement guarantee</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> No hire, no fee on most plans</span>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  STATS BAR                                                                 */
/* ─────────────────────────────────────────────────────────────────────────── */
const DEFAULT_STATS = [
  { value: "80,000+", label: "Verified candidates in our network" },
  { value: "48 hr", label: "Average time to first shortlist" },
  { value: "92%", label: "Long-term retention of placed talent" },
  { value: "150+", label: "Companies hire with us every year" },
];

function StatsBar() {
  const { cms } = useCMS();
  const stats = (cms.stats && cms.stats.length > 0) ? cms.stats : DEFAULT_STATS;
  return (
    <section className="bg-slate-900 py-12 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-3xl sm:text-4xl font-extrabold text-primary">{s.value}</div>
            <div className="mt-2 text-xs sm:text-sm text-slate-400">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  PAIN POINTS — "Why hiring on your own is hard"                            */
/* ─────────────────────────────────────────────────────────────────────────── */
function PainPoints() {
  const pains = [
    { icon: Hourglass, title: "Recruitment eats your week", body: "Sifting through 200+ irrelevant CVs, replying to no-shows, scheduling interviews — that's time you could spend running your business." },
    { icon: TrendingDown, title: "A wrong hire is expensive", body: "Industry data shows a bad mid-level hire costs 3–6x their monthly salary in lost productivity, severance, and re-hire cost." },
    { icon: AlertTriangle, title: "Job boards are noisy", body: "Posting on a board gets you volume — not quality. Your team still has to filter, screen, verify, and chase candidates." },
  ];
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold uppercase tracking-wider mb-4">
            <AlertTriangle className="w-3.5 h-3.5" /> The Hidden Cost of DIY Hiring
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Hiring shouldn't drain your business.</h2>
          <p className="mt-3 text-slate-600">Most business owners discover the cost of hiring only after they've made the wrong call. Let's fix that.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {pains.map(({ icon: Icon, title, body }) => (
            <div key={title} className="p-6 rounded-2xl border border-slate-200 hover:border-primary/40 hover:shadow-lg transition-all bg-white">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
        <SectionCTA label="Let Us Handle Your Next Hire" source="Pain Points" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  HOW IT WORKS — 6 step procedure                                           */
/* ─────────────────────────────────────────────────────────────────────────── */
function HowItWorks() {
  const steps = [
    { icon: Search, title: "We Collect Industry Leaders", desc: "Our recruiters tap a vetted network of 80,000+ professionals across IT, sales, finance, ops, and engineering — including the passive candidates you'll never find on a job board." },
    { icon: Target, title: "Match to Your Exact Requirements", desc: "Our AI-powered matching engine ranks candidates against your role's must-haves, nice-to-haves, location, package, and culture fit — so we shortlist only the strongest fits." },
    { icon: UserCheck, title: "Deep Background & Skills Screening", desc: "Every shortlisted candidate is screened for past employment, qualifications, salary expectations, notice period, and red flags — before they ever reach you." },
    { icon: MessageSquareText, title: "HR-Led Structured Interviews", desc: "Our senior HR team runs structured competency interviews and behavioural assessments — you can sit in as a panelist on any plan." },
    { icon: ClipboardCheck, title: "Technical & Cultural Assessment", desc: "Role-specific technical tests, work samples, and a cultural fit profile are delivered with each shortlist so you know exactly what you're getting." },
    { icon: FileSignature, title: "Detailed Hiring & Onboarding Procedure", desc: "Offer drafting, negotiation, document verification, joining coordination — and a 30-day replacement guarantee if it doesn't work out." },
  ];
  return (
    <section id="how-it-works" className="py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Zap className="w-3.5 h-3.5" /> Our 6-Step Hiring Procedure
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">From requirement to offer letter — handled.</h2>
          <p className="mt-3 text-slate-600">A transparent, repeatable process that turns your hiring brief into a confident yes.</p>
        </div>

        <div className="relative">
          {/* connector line on desktop */}
          <div className="hidden md:block absolute left-8 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary/40 via-primary/20 to-transparent" />
          <div className="space-y-6">
            {steps.map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="relative md:pl-24">
                <div className="hidden md:flex absolute left-0 top-2 w-16 h-16 rounded-2xl bg-white border-2 border-primary text-primary items-center justify-center shadow-md">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="hidden md:flex absolute left-12 -top-1 w-8 h-8 rounded-full bg-primary text-white text-xs font-extrabold items-center justify-center ring-4 ring-white">
                  {i + 1}
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 hover:shadow-lg hover:border-primary/30 transition-all">
                  <div className="flex md:hidden items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-extrabold text-primary tracking-wider">STEP {i + 1}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-slate-600 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SectionCTA label="Start Your Hiring Process" source="6-Step Procedure" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  WHAT YOU SAVE                                                             */
/* ─────────────────────────────────────────────────────────────────────────── */
function WhatYouSave() {
  const cards = [
    { icon: Clock, color: "from-emerald-500 to-primary", title: "Save Time", value: "30+ hours per role", body: "We handle sourcing, screening, scheduling and follow-ups. You spend 1 hour reviewing the final 3 candidates we send." },
    { icon: DollarSign, color: "from-amber-500 to-orange-500", title: "Save Money", value: "Up to 60%", body: "Avoid the cost of a wrong hire (3–6x monthly salary) and skip the recurring job-board fees, ad spend, and HR overheads." },
    { icon: Shield, color: "from-blue-500 to-indigo-500", title: "Reduce Risk", value: "30-day guarantee", body: "If a placed candidate doesn't work out within 30 days, we replace them — free. On Premium plans you get 2 free replacements." },
  ];
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Award className="w-3.5 h-3.5" /> Why Owners Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Smart hiring. Real savings. Zero stress.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map(({ icon: Icon, color, title, value, body }) => (
            <div key={title} className="relative rounded-2xl p-7 bg-white border border-slate-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all">
              <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full bg-gradient-to-br ${color} opacity-10`} />
              <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${color} text-white flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="relative">
                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</div>
                <div className="text-3xl font-extrabold text-slate-900 mt-1">{value}</div>
                <p className="mt-3 text-slate-600 leading-relaxed">{body}</p>
              </div>
            </div>
          ))}
        </div>
        <SectionCTA label="Calculate My Hiring Savings" source="What You Save" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  SMART FEATURES                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */
function SmartFeatures() {
  const features = [
    { icon: Sparkles, title: "AI-Powered Matching", body: "Our 2-tier match scoring engine ranks candidates by skills, subject area, experience and preferences — so the best fits surface to the top automatically." },
    { icon: Headphones, title: "Dedicated Account Manager", body: "One point of contact who knows your business, your culture and your hiring history. No call-centre runaround." },
    { icon: ClipboardCheck, title: "Transparent Hiring Reports", body: "A live shareable proposal page shows every candidate's stage, comments and feedback — no more black-box recruitment." },
    { icon: RefreshCw, title: "Replacement Guarantee", body: "If a placement doesn't work out, we replace them within the guarantee window — free. We're invested in your success, not just the placement." },
  ];
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Zap className="w-3.5 h-3.5" /> What Makes Us Different
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Recruitment, re-engineered for results.</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4 p-6 rounded-2xl bg-white border border-slate-200 hover:border-primary/30 hover:shadow-lg transition-all">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-slate-600 leading-relaxed">{body}</p>
              </div>
            </div>
          ))}
        </div>
        <SectionCTA label="Talk to a Hiring Expert" source="Smart Features" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  TESTIMONIALS                                                              */
/* ─────────────────────────────────────────────────────────────────────────── */
const DEFAULT_QUOTES = [
  { name: "Adnan R.", title: "Founder, FinTech Startup", quote: "We needed a senior backend engineer in two weeks. GetHired360 sent us five strong candidates in 72 hours — we hired one of them and he's still our tech lead today." },
  { name: "Sara M.", title: "HR Head, E-commerce Group", quote: "Their HR-led interviews saved my team an entire month of work. The shortlisted candidates were already pre-screened and salary-aligned. Phenomenal experience." },
  { name: "Imran K.", title: "CEO, Logistics Firm", quote: "I tried three other agencies before. GetHired360 is the first one that actually understood my business. The replacement guarantee gave me confidence to commit." },
];

function Testimonials() {
  const { cms } = useCMS();
  const quotes = (cms.testimonials && cms.testimonials.length > 0) ? cms.testimonials : DEFAULT_QUOTES;
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Star className="w-3.5 h-3.5" /> Trusted by Business Owners
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Owners who stopped worrying about hiring.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {quotes.map((q) => (
            <div key={q.name} className="p-7 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white hover:shadow-lg transition-all">
              <div className="flex gap-0.5 mb-4 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-slate-700 leading-relaxed italic">"{q.quote}"</p>
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="font-bold text-slate-900">{q.name}</div>
                <div className="text-xs text-slate-500">{q.title}</div>
              </div>
            </div>
          ))}
        </div>
        <SectionCTA label="Become Our Next Success Story" source="Testimonials" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  PRICING TEASE                                                             */
/* ─────────────────────────────────────────────────────────────────────────── */
function PricingTease() {
  const tiers = [
    { name: "Starter", price: "PKR 10,000", desc: "Top 5 pre-screened CVs delivered. You run interviews.", best: "Quick hires & SMBs" },
    { name: "Professional", price: "Half-Salary Commission", popular: true, desc: "Sourcing + HR-led interviews + final shortlist. You stay involved.", best: "Growing teams" },
    { name: "Premium", price: "Full-Salary Commission", desc: "Fully managed end-to-end with 2 free replacements in 30 days.", best: "Zero-hassle hiring" },
  ];
  return (
    <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Briefcase className="w-3.5 h-3.5" /> Plans That Fit Every Business
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Pay only for the level of help you need.</h2>
          <p className="mt-3 text-slate-600">Three transparent tiers. No hidden fees, no long-term lock-ins.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-2">
          {tiers.map((t) => (
            <div key={t.name} className={`relative rounded-2xl p-7 border-2 bg-white ${t.popular ? "border-primary shadow-xl shadow-primary/10" : "border-slate-200"}`}>
              {t.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-white text-xs font-bold uppercase tracking-wider">Most Popular</span>
              )}
              <div className="text-sm font-bold text-primary uppercase tracking-wider">{t.name}</div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">{t.price}</div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{t.desc}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-500"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Best for: {t.best}</div>
            </div>
          ))}
        </div>
        <SectionCTA label="See Full Pricing & Inclusions" source="Pricing Tease" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  FAQ                                                                       */
/* ─────────────────────────────────────────────────────────────────────────── */
function FAQ() {
  const items = [
    { q: "How fast can you send my first shortlist?", a: "For most roles we send a first shortlist within 48 hours of receiving your requirement. Niche or senior roles may take 4–7 days for a curated shortlist." },
    { q: "What happens if the candidate doesn't work out?", a: "Every placement comes with a 30-day replacement guarantee. Premium plan customers get 2 free replacements in the same window — at no extra cost." },
    { q: "Do I have to pay upfront?", a: "Starter has a flat fee. Professional and Premium plans are commission-based: you pay only when you successfully hire someone we sourced. No hire = no fee." },
    { q: "What roles do you specialise in?", a: "We hire across IT & engineering, sales, marketing, finance, operations, customer support and executive leadership — for SMBs through to enterprise teams in Pakistan and the GCC." },
    { q: "Will I get to interview candidates myself?", a: "Absolutely. On every plan you can sit in as a panelist on our HR-led interviews, or run a final round on your own with the 3-candidate shortlist we send." },
    { q: "How do you keep my hiring data private?", a: "Every candidate signs a confidentiality agreement before sharing their CV. Your shortlists, comments and offer details live in a private proposal page only you and your team can access." },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
            <Users className="w-3.5 h-3.5" /> Common Owner Questions
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Everything you wanted to ask.</h2>
        </div>
        <div className="space-y-3">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={it.q} className={`rounded-2xl border bg-white transition-all ${isOpen ? "border-primary shadow-md" : "border-slate-200"}`}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-semibold text-slate-900">{it.q}</span>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-primary flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-slate-600 leading-relaxed">
                    {it.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <SectionCTA label="Have Another Question? Talk to Us" source="FAQ" />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  FINAL CTA                                                                 */
/* ─────────────────────────────────────────────────────────────────────────── */
function FinalCTA() {
  const { open } = useLeadModal();
  return (
    <section className="py-20 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-emerald-500/15 blur-3xl" />
      </div>
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-primary text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur">
          <Sparkles className="w-3.5 h-3.5" /> Ready When You Are
        </span>
        <h2 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
          Hire your next champion <span className="text-primary">this week.</span>
        </h2>
        <p className="mt-5 text-lg text-slate-300 max-w-2xl mx-auto">
          Tell us what role you're hiring for. You'll get your first qualified shortlist in 48 hours — no upfront commitment.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => open("Final CTA — Submit My Hiring Need")}
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-2xl shadow-primary/30 hover:bg-primary/90 hover:-translate-y-0.5 transition-all text-base"
          >
            Submit My Hiring Need <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => open("Final CTA — Book a Consultation")}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 text-white border border-white/20 font-semibold rounded-xl hover:bg-white/20 backdrop-blur transition-all"
          >
            <Phone className="w-4 h-4" /> Book a Free Consultation
          </button>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> No upfront fee on commission plans</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> Reply within the same business day</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" /> Confidential & no spam</span>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  PAGE                                                                      */
/* ─────────────────────────────────────────────────────────────────────────── */
export default function ForEmployers() {
  const seo = useSEO("forEmployers");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSource, setModalSource] = useState<string | undefined>(undefined);

  const open = useCallback((source?: string) => {
    setModalSource(source);
    setModalOpen(true);
  }, []);

  // Tiny perf nicety: prefetch the requirement form route
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = "/employer-register";
        document.head.appendChild(link);
      } catch {}
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  // Auto-open the lead-inquiry popup after the visitor spends 10s on this page.
  // Fires at most ONCE per browser session (sessionStorage), only counts time
  // when the tab is visible (so background tabs don't trigger), and skips
  // firing if the visitor already opened the popup themselves.
  useEffect(() => {
    const STORAGE_KEY = "for-employers-auto-popup-shown";
    const REQUIRED_MS = 10_000;

    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {}
    if (alreadyShown) return;

    let visibleMs = 0;
    let lastTick = document.visibilityState === "visible" ? Date.now() : null;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const trigger = () => {
      if (cancelled) return;
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch {}
      // Don't override an already-open popup (visitor opened it themselves)
      setModalOpen((cur) => {
        if (cur) return cur;
        setModalSource("for-employers-auto-10s");
        return true;
      });
    };

    const tick = () => {
      if (cancelled) return;
      if (lastTick !== null) {
        const now = Date.now();
        visibleMs += now - lastTick;
        lastTick = now;
        if (visibleMs >= REQUIRED_MS) trigger();
      }
    };

    const onVisibility = () => {
      if (cancelled) return;
      if (document.visibilityState === "visible") {
        lastTick = Date.now();
      } else {
        if (lastTick !== null) visibleMs += Date.now() - lastTick;
        lastTick = null;
      }
    };

    intervalId = setInterval(tick, 500);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <LeadModalContext.Provider value={{ open }}>
      <div className="bg-white">
        <SEO
          title={seo.title}
          path="/for-employers"
          description={seo.description}
          keywords={seo.keywords}
          image={seo.ogImage}
          googleVerification={seo.googleVerification}
          bingVerification={seo.bingVerification}
          twitterHandle={seo.twitterHandle}
        />
        <Hero />
        <StatsBar />
        <PainPoints />
        <HowItWorks />
        <WhatYouSave />
        <SmartFeatures />
        <Testimonials />
        <PricingTease />
        <FAQ />
        <FinalCTA />
        <LeadInquiryDialog
          open={modalOpen}
          onOpenChange={setModalOpen}
          source={modalSource}
        />
      </div>
    </LeadModalContext.Provider>
  );
}
