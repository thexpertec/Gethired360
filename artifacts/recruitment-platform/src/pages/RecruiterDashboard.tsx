import { useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { useListCandidates } from "@workspace/api-client-react";
import { Search, MapPin, Building2, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function RecruiterDashboard() {
  const [search, setSearch] = useState("");
  const { data, isLoading, error } = useListCandidates({ search });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-4">Discover Talent</h1>
          <p className="text-slate-600 text-lg">Search, filter, and review candidates matching your requirements.</p>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-10 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Search by name, skills, or job title..." 
              className="pl-12 py-6 text-base bg-slate-50 border-none ring-0 focus-visible:ring-2 focus-visible:ring-primary/20"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-slate-600">Failed to load candidates.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.candidates.map((candidate) => (
              <Link key={candidate.id} href={`/recruiter/${candidate.id}`} className="group block">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300">
                  <div className="flex items-start gap-4 mb-4">
                    <img 
                      src={candidate.profilePhotoUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                      alt={candidate.fullName}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors">{candidate.fullName}</h3>
                      <p className="text-sm text-slate-500 mb-1 truncate max-w-[180px]">{candidate.professionalSummary || "Professional Candidate"}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="w-3 h-3" /> {candidate.city || "Location unspecified"}
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      <span className="inline-block px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">Tech</span>
                      <span className="inline-block px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">Leadership</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
