import { 
  User, FileText, GraduationCap, Briefcase, 
  Wrench, Award, FolderKanban, TrendingUp, 
  Settings, Shield, ShieldCheck, PieChart, FileDown 
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "basic-info", label: "Basic Profile", icon: User },
  { id: "overview", label: "Professional Overview", icon: FileText },
  { id: "education", label: "Education Details", icon: GraduationCap },
  { id: "experience", label: "Work Experience", icon: Briefcase },
  { id: "skills", label: "Skills & Expertise", icon: Wrench },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "projects", label: "Portfolio / Projects", icon: FolderKanban },
  { id: "strengths", label: "Strengths & Improvements", icon: TrendingUp },
  { id: "preferences", label: "Job Preferences", icon: Settings },
  { id: "privacy", label: "Visibility & Privacy", icon: Shield },
  { id: "security", label: "Account & Security", icon: ShieldCheck },
  { id: "insights", label: "Profile Insights", icon: PieChart },
  { id: "documents", label: "Download CV", icon: FileDown },
];

export function Sidebar({ activeSection }: { activeSection: string }) {
  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block border-r border-slate-200 bg-white min-h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <div className="p-6">
        <div className="mb-6 px-2">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Profile Sections</h2>
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-slate-400")} />
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
