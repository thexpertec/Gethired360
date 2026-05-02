import { useLocation, useSearch } from "wouter";
import { Shield, UserCog, ScrollText, Mail, Globe, Briefcase, Lock, ClipboardList } from "lucide-react";
import Roles from "@/pages/Roles";
import Users from "@/pages/Users";
import TermsConditions from "@/pages/TermsConditions";
import EmailManagement from "@/pages/EmailManagement";
import GeneralSettings from "@/pages/GeneralSettings";
import RecruitmentSettings from "@/pages/RecruitmentSettings";
import SecuritySettings from "@/pages/SecuritySettings";
import ActivityLog from "@/pages/ActivityLog";

const TABS = [
  { id: "general",     label: "General",        icon: Globe,          component: GeneralSettings },
  { id: "recruitment", label: "Recruitment",    icon: Briefcase,      component: RecruitmentSettings },
  { id: "security",    label: "Security",       icon: Lock,           component: SecuritySettings },
  { id: "roles",       label: "User Roles",     icon: Shield,         component: Roles },
  { id: "users",       label: "Users",          icon: UserCog,        component: Users },
  { id: "terms",       label: "T&C Templates",  icon: ScrollText,     component: TermsConditions },
  { id: "email",       label: "Email",          icon: Mail,           component: EmailManagement },
  { id: "activity",    label: "Activity Log",   icon: ClipboardList,  component: ActivityLog },
];

export default function SettingsModule() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const activeId = new URLSearchParams(search).get("tab") || TABS[0].id;
  const active = TABS.find(t => t.id === activeId) || TABS[0];

  return (
    <div className="flex flex-col h-full">
      <div className="bg-card border-b border-border flex-shrink-0 sticky top-0 z-10">
        <nav className="flex px-6 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => navigate(`/settings?tab=${tab.id}`)}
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
