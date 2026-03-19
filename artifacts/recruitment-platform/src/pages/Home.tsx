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
              <Link href="/candidate/1" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
                Candidate Portal <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/candidates" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-900 border-2 border-slate-200 font-semibold shadow-sm hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                Recruiter Access
              </Link>
            </div>
          </div>
        </section>

        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 shadow-sm">
                  <Target className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">14-Point Profile System</h3>
                <p className="text-slate-600">Comprehensive data collection from basic info to deep skill gap analysis.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-6 shadow-sm">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">AI Insights & Scoring</h3>
                <p className="text-slate-600">Automated resume scoring and personalized improvement suggestions.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">Recruiter Dashboard</h3>
                <p className="text-slate-600">Powerful search and filtering tools to find exactly who you're looking for.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
