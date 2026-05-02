import { useLocation } from "wouter";
import { ClipboardCheck, Users } from "lucide-react";
import InterviewsReport from "@/pages/InterviewsReport";
import HiringReport from "@/pages/HiringReport";

const TABS = [
  { id: "interviews", label: "Interview Report", icon: ClipboardCheck, component: InterviewsReport },
  { id: "hiring",     label: "Hiring Report",    icon: Users,          component: HiringReport },
];

export default function ReportsModule() {
  const [, navigate] = useLocation();
  const search = typeof window !== "undefined" ? window.location.search : "";
  const activeId = new URLSearchParams(search).get("tab") || TABS[0].id;
  const active = TABS.find(t => t.id === activeId) || TABS[0];

  return (
    <div className="flex flex-col h-full">
      <div className="bg-card border-b border-border flex-shrink-0 sticky top-0 z-10">
        <nav className="flex px-6 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => navigate(`/reports?tab=${tab.id}`)}
              className={`relative flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap border-b-2 -mb-[1px] transition-colors
                ${active.id === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="flex-1 overflow-y-auto">
        <active.component />
      </div>
    </div>
  );
}
