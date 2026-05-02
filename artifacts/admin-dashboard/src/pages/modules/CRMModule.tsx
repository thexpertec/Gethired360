import { useLocation } from "wouter";
import { Target, Building2, ClipboardList, Inbox, MessageSquare } from "lucide-react";
import Leads from "@/pages/Leads";
import Employers from "@/pages/Employers";
import Requirements from "@/pages/Requirements";
import InboxPage from "@/pages/Inbox";
import ChannelSettings from "@/pages/ChannelSettings";

const TABS = [
  { id: "leads",        label: "Leads",           icon: Target,        component: Leads },
  { id: "employers",    label: "Employers",        icon: Building2,     component: Employers },
  { id: "requirements", label: "Requirements",     icon: ClipboardList, component: Requirements },
  { id: "inbox",        label: "Inbox",            icon: Inbox,         component: InboxPage },
  { id: "channels",     label: "Channels",         icon: MessageSquare, component: ChannelSettings },
];

export default function CRMModule() {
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
              onClick={() => navigate(`/crm?tab=${tab.id}`)}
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
