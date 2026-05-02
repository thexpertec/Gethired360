import { Link } from "wouter";
import { CheckCircle, ArrowRight, Star, Clock, Shield, Users, Zap, FileCheck, Award, Phone } from "lucide-react";
import { SEO } from "@/components/SEO";
import { useSEO } from "@/hooks/useSEO";
import { useCMS } from "@/hooks/useCMS";

const PACKAGE_STYLES = [
  { color: "from-slate-50 to-white", border: "border-slate-200", badge: "bg-slate-100 text-slate-700" },
  { color: "from-primary/5 to-white", border: "border-primary/30", badge: "bg-primary/10 text-primary" },
  { color: "from-amber-50/60 to-white", border: "border-amber-200", badge: "bg-amber-100 text-amber-800" },
];

const DEFAULT_PACKAGES = [
  {
    name: "Starter Hiring Plan",
    price: "PKR 10,000",
    tagline: "Quick access to qualified candidates",
    bestFor: "Small businesses or quick hiring needs",
    note: "You manage interviews and final selection",
    color: "from-slate-50 to-white",
    border: "border-slate-200",
    badge: "bg-slate-100 text-slate-700",
    features: [
      "Job posting on our hiring platform",
      "Targeted ad campaigns to attract candidates",
      "Smart candidate sourcing based on your requirements",
      "Top 5 pre-screened CVs delivered to you",
    ],
    bonus: [],
  },
  {
    name: "Professional Hiring Plan",
    price: "Half Salary Commission",
    tagline: "Expert shortlisting & interviewing support",
    bestFor: "Growing companies that need reliable hiring support",
    note: "We handle sourcing + interviews, you stay involved",
    color: "from-primary/5 to-white",
    border: "border-primary/30",
    badge: "bg-primary/10 text-primary",
    popular: true,
    features: [
      "Job posting on our platform",
      "Targeted ad campaigns to reach the right audience",
      "Advanced candidate sourcing & screening",
      "HR-led interviews by our expert recruitment team",
      "Final selection of the most suitable candidate",
    ],
    bonus: ["You can join as a panelist during interviews"],
  },
  {
    name: "Premium Hiring Plan",
    price: "Full Salary Commission",
    tagline: "Zero hassle, guaranteed results",
    bestFor: "Companies that want fully managed, stress-free hiring",
    note: "We handle everything from start to finish",
    color: "from-amber-50/60 to-white",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-800",
    features: [
      "Job posting + targeted ad campaigns",
      "Deep candidate sourcing, screening & shortlisting",
      "End-to-end HR-managed interviews & hiring",
      "Option to join as a panelist",
      "Full documentation & verification handling",
    ],
    bonus: [
      "2 FREE replacements within 30 days",
      "Risk-free hiring experience",
    ],
  },
];

const WHY_CHOOSE = [
  { icon: Clock, text: "Fast hiring turnaround (as quick as 48 hours)" },
  { icon: Users, text: "Access to pre-screened, job-ready candidates" },
  { icon: Zap, text: "Industry-focused recruitment approach" },
  { icon: Shield, text: "Transparent process with no hidden costs" },
  { icon: Phone, text: "Dedicated support throughout hiring" },
];

const STEPS = [
  { step: 1, title: "Share Your Requirements", desc: "Tell us what role you need filled and the skills you're looking for." },
  { step: 2, title: "We Source & Attract", desc: "Our team runs campaigns and sources the right candidates for your job." },
  { step: 3, title: "Shortlisting & Interviews", desc: "Based on your package, we screen, shortlist, and interview candidates." },
  { step: 4, title: "You Hire the Best Fit", desc: "Select the perfect candidate for your business with confidence." },
];

export default function Services() {
  const seo = useSEO("services");
  const { cms } = useCMS();
  const packages = ((cms.packages && cms.packages.length > 0) ? cms.packages : DEFAULT_PACKAGES).map(
    (pkg: any, i: number) => ({ ...pkg, ...(PACKAGE_STYLES[i] || PACKAGE_STYLES[0]) })
  );

  return (
    <div className="bg-white">
      <SEO
        title={seo.title}
        path="/services"
        description={seo.description}
        keywords={seo.keywords}
        image={seo.ogImage}
        googleVerification={seo.googleVerification}
        bingVerification={seo.bingVerification}
        twitterHandle={seo.twitterHandle}
      />
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-20 sm:py-28">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
            <Award className="w-3.5 h-3.5" /> Recruitment Solutions
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            Smart Hiring. Faster Results.{" "}
            <span className="text-primary">Better Talent.</span>
          </h1>
          <p className="mt-5 text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            At Gethired360, we simplify hiring for businesses by delivering the right talent — quickly, efficiently, and reliably. Our packages are designed to fit your needs and budget.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact">
              <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center gap-2">
                Book a Free Consultation <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <a href="#packages">
              <button className="px-6 py-3 border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-primary hover:text-primary transition-all">
                View Packages
              </button>
            </a>
          </div>
        </div>
      </section>

      <section id="packages" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Our Hiring Packages</h2>
            <p className="mt-3 text-slate-500 max-w-xl mx-auto">Choose the plan that fits your hiring needs. From quick CV delivery to fully managed recruitment.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {packages.map((pkg, i) => (
              <div
                key={i}
                className={`relative rounded-2xl border-2 ${pkg.border} bg-gradient-to-b ${pkg.color} p-6 flex flex-col transition-all hover:shadow-xl hover:-translate-y-1 duration-300`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full bg-primary text-white text-xs font-bold shadow-lg shadow-primary/30">
                      <Star className="w-3 h-3 fill-current" /> Most Popular
                    </span>
                  </div>
                )}
                <div className="mb-5">
                  <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${pkg.badge}`}>
                    {i === 0 ? "Starter" : i === 1 ? "Professional" : "Premium"}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{pkg.name}</h3>
                <p className="text-sm text-slate-500 mb-4">{pkg.tagline}</p>
                <div className="mb-5">
                  <span className="text-2xl font-extrabold text-slate-900">{pkg.price}</span>
                </div>
                <ul className="space-y-3 mb-6 flex-1">
                  {pkg.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {pkg.bonus.length > 0 && (
                  <div className="mb-5 p-3 rounded-xl bg-primary/5 border border-primary/10">
                    <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">
                      {i === 2 ? "Exclusive Benefits" : "Bonus"}
                    </p>
                    {pkg.bonus.map((b, j) => (
                      <p key={j} className="text-sm text-slate-700 flex items-center gap-2">
                        <Star className="w-3 h-3 text-primary flex-shrink-0" /> {b}
                      </p>
                    ))}
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 mb-3">
                    <span className="font-semibold text-slate-700">Best For:</span> {pkg.bestFor}
                  </p>
                  <p className="text-xs text-primary font-semibold">{pkg.note}</p>
                </div>
                <Link href="/contact">
                  <button className={`w-full mt-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                    pkg.popular
                      ? "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}>
                    Get Started
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Why Choose Gethired360?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE.map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-start gap-4 bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-medium text-slate-700 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">How It Works</h2>
            <p className="mt-3 text-slate-500">Four simple steps to your next great hire.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ step, title, desc }) => (
              <div key={step} className="text-center group">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  <span className="text-xl font-extrabold text-primary group-hover:text-white transition-colors">{step}</span>
                </div>
                <h3 className="font-bold text-slate-900 mb-1.5">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-slate-900 to-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-extrabold text-white mb-3">Start Hiring Today</h2>
          <p className="text-slate-300 text-lg mb-8 leading-relaxed">
            Stop wasting time on slow recruitment processes. Let Gethired360 connect you with the right talent — fast.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/employer-register">
              <button className="px-8 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/30 flex items-center gap-2">
                Get Started Now <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/contact">
              <button className="px-8 py-3.5 border-2 border-white/20 text-white font-semibold rounded-xl hover:border-white/40 transition-all flex items-center gap-2">
                <FileCheck className="w-4 h-4" /> Book a Free Consultation
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
