import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowRight, CheckCircle2, Sparkles, Target, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
      <Navbar />

      <main className="pt-16">
        <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-48 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
              alt="Professional Background"
              className="w-full h-full object-cover opacity-20 object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background to-background" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              <span>Next Generation Recruitment</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-slate-900 tracking-tight mb-8 animate-slide-up">
              Where Talent Meets <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Opportunity</span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 mb-10 animate-slide-up" style={{ animationDelay: "100ms" }}>
              The most intelligent candidate profile system. Build a standout profile with AI insights, or discover top talent with precision matching.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                Create Your Profile <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/candidates"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-900 border-2 border-slate-200 font-semibold shadow-sm hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                Recruiter Access
              </Link>
            </div>

            <p className="mt-6 text-sm text-slate-400 animate-slide-up" style={{ animationDelay: "300ms" }}>
              Already have a profile?{" "}
              <Link href="/candidates" className="text-primary hover:underline font-medium">
                Browse all candidates
              </Link>
            </p>
          </div>
        </section>

        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Everything You Need to Stand Out</h2>
              <p className="text-slate-500 max-w-xl mx-auto">A comprehensive platform built for Pakistan's job market — from fresh graduates to seasoned professionals.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 shadow-sm">
                  <Target className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">12-Point Profile System</h3>
                <p className="text-slate-600">Comprehensive data collection from basic info to job preferences, education, experience, and more.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-6 shadow-sm">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">AI Insights & Scoring</h3>
                <p className="text-slate-600">Automated resume scoring, profile completion tracking, and personalized improvement suggestions.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">Recruiter Dashboard</h3>
                <p className="text-slate-600">Powerful search and filtering tools for recruiters to find exactly who they're looking for.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-20 bg-gradient-to-r from-primary to-accent">
          <div className="max-w-3xl mx-auto text-center px-4">
            <h2 className="text-3xl font-display font-bold text-white mb-4">Ready to Get Hired?</h2>
            <p className="text-white/80 mb-8">Create your free candidate profile in under 2 minutes. No credit card required.</p>
            <Link href="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-primary font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Get Started — It's Free <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
