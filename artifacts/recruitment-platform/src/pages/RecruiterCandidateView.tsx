import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { useGetCandidate } from "@workspace/api-client-react";
import { MapPin, Mail, Phone, ExternalLink, Download, Sparkles, ChevronLeft } from "lucide-react";

export default function RecruiterCandidateView() {
  const [, params] = useRoute("/recruiter/:id");
  const id = params?.id ? parseInt(params.id, 10) : 1;
  const { data, isLoading } = useGetCandidate(id);

  if (isLoading || !data) return <div className="min-h-screen bg-slate-50 pt-24 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="pt-24 pb-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/candidates" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to Search
        </Link>
        
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 mb-8 animate-slide-up">
          <div className="h-32 bg-gradient-to-r from-primary to-accent relative"></div>
          <div className="px-8 pb-8 -mt-12 relative z-10 flex flex-col md:flex-row gap-6 items-end md:items-start">
            <img 
              src={data.profile.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
              alt="Profile"
              className="w-32 h-32 rounded-2xl border-4 border-white shadow-lg bg-white object-cover"
            />
            <div className="flex-1 text-center md:text-left mt-4 md:mt-16">
              <h1 className="text-3xl font-display font-bold text-slate-900">{data.profile.fullName}</h1>
              <p className="text-lg text-slate-600 mb-4">{data.profile.professionalSummary || "Professional"}</p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {data.profile.city || "Unknown Location"}</span>
                <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {data.profile.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> {data.profile.phone}</span>
                {data.profile.socialProfile && (
                  <a href={data.profile.socialProfile} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <ExternalLink className="w-4 h-4" /> LinkedIn
                  </a>
                )}
              </div>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-3 mt-6 md:mt-16">
              <button className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors shadow-sm">
                <Download className="w-4 h-4" /> Download CV
              </button>
              {data.insights?.resumeScore && (
                <div className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-700 font-medium rounded-xl border border-indigo-100">
                  <Sparkles className="w-4 h-4" /> AI Match: {data.insights.resumeScore}%
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8 animate-slide-up" style={{ animationDelay: "100ms" }}>
            
            {data.profile.professionalOverview && (
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-display font-bold text-slate-900 mb-4">Professional Overview</h2>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{data.profile.professionalOverview}</p>
              </section>
            )}

            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-6">Experience</h2>
              <div className="space-y-6">
                {data.experience?.length ? data.experience.map(exp => (
                  <div key={exp.id} className="relative pl-6 border-l-2 border-slate-100 pb-2">
                    <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1.5 ring-4 ring-white" />
                    <h3 className="font-bold text-slate-800">{exp.jobTitle}</h3>
                    <p className="text-slate-500 text-sm mb-2">{exp.companyName} • {exp.startDate} - {exp.currentlyWorking ? "Present" : exp.endDate}</p>
                    <p className="text-slate-600 text-sm leading-relaxed">{exp.keyResponsibilities}</p>
                  </div>
                )) : <p className="text-slate-500 italic">No experience listed.</p>}
              </div>
            </section>
          </div>

          <div className="space-y-8 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-4">Top Skills</h2>
              <div className="flex flex-wrap gap-2">
                {data.skills?.length ? data.skills.map(skill => (
                  <span key={skill.id} className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg">
                    {skill.skillName}
                  </span>
                )) : <p className="text-slate-500 italic">No skills listed.</p>}
              </div>
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-4">Education</h2>
              <div className="space-y-4">
                {data.education?.length ? data.education.map(edu => (
                  <div key={edu.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <h3 className="font-bold text-slate-800">{edu.degreeTitle}</h3>
                    <p className="text-slate-600 text-sm">{edu.institute}</p>
                    <p className="text-slate-400 text-xs mt-1">{edu.startYear} - {edu.currentlyStudying ? "Present" : edu.completionYear}</p>
                  </div>
                )) : <p className="text-slate-500 italic">No education listed.</p>}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
