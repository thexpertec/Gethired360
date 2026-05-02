import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { LayoutDashboard, Briefcase, Users, LogOut, ChevronLeft, ChevronRight, Menu, Layers, Building2, ClipboardList, Globe, Mail, Target, Shield, UserCog, FileText, BarChart3, Inbox, MessageSquare, ScrollText, MonitorSmartphone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import navLogoUrl from "@assets/Gethired360_Nav_1777399733448.png";

// permKey maps to the module keys defined in Roles.tsx MODULES.
// Every item has a permKey; restricted users only see items their role explicitly permits.
const navItems = [
  { path: "/",                    label: "Dashboard",       icon: LayoutDashboard, permKey: "dashboard" },
  { path: "/jobs",                label: "Jobs",            icon: Briefcase,       permKey: "jobs" },
  { path: "/candidates",          label: "Candidates",      icon: Users,           permKey: "candidates" },
  { path: "/employers",           label: "Employers",       icon: Building2,       permKey: "employers" },
  { path: "/leads",               label: "Leads",           icon: Target,          permKey: "leads" },
  { path: "/inbox",               label: "Inbox",           icon: Inbox,           permKey: "inbox" },
  { path: "/channels",            label: "Channels",        icon: MessageSquare,   permKey: "inbox" },
  { path: "/requirements",        label: "Requirements",    icon: ClipboardList,   permKey: "requirements" },
  { path: "/skills",              label: "Skills",          icon: Layers,          permKey: "skills" },
  { path: "/reports/interviews",  label: "Interview Report",icon: BarChart3,       permKey: "interviews" },
  { path: "/reports/hiring",      label: "Hiring Report",   icon: BarChart3,       permKey: "interviews" },
  { path: "/documents",           label: "Documents",       icon: FileText,        permKey: "documents" },
  { path: "/terms-conditions",    label: "T&C Templates",   icon: ScrollText,      permKey: "documents" },
  { path: "/cms",                 label: "Website CMS",     icon: MonitorSmartphone, permKey: "documents" },
  { path: "/email",               label: "Email",           icon: Mail,            permKey: "email" },
  { path: "/roles",               label: "User Roles",      icon: Shield,          permKey: "roles" },
  { path: "/users",               label: "Users",           icon: UserCog,         permKey: "roles" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout, can } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [, navigate] = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.fullName?.split(" ").map(n => n[0]).join("").slice(0, 2) || "AD";

  const isActive = (path: string) => {
    if (path === "/") return location === "/" || location === "";
    return location.startsWith(path);
  };

  // Superadmin/admin: always see everything.
  // Users with no rolePermissions (no role assigned): see everything.
  // Users with a rolePermissions object: only show items their role explicitly allows.
  const isRestricted = !!(user && user.role !== "superadmin" && user.role !== "admin" && user.rolePermissions);
  const visibleNavItems = isRestricted
    ? navItems.filter(item => can(item.permKey))
    : navItems;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-sidebar-border
        transition-all duration-200
        ${collapsed ? "w-[68px]" : "w-[240px]"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className={`flex items-center h-14 px-4 border-b border-sidebar-border ${collapsed ? "justify-center" : "gap-3"}`}>
          <img
            src={navLogoUrl}
            alt="GetHired360"
            className="w-8 h-8 object-contain flex-shrink-0"
          />
          {!collapsed && <span className="font-semibold text-sidebar-foreground text-sm truncate">GetHired360 ATS</span>}
        </div>

        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {visibleNavItems.map(item => (
            <Link key={item.path} href={item.path} onClick={() => setMobileOpen(false)}>
              <div className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors
                ${isActive(item.path)
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }
                ${collapsed ? "justify-center" : ""}
              `}>
                <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </div>
            </Link>
          ))}
          <div className="pt-2 mt-2 border-t border-sidebar-border">
            <a href="/" target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground ${collapsed ? "justify-center" : ""}`}>
              <Globe className="w-[18px] h-[18px] flex-shrink-0" />
              {!collapsed && <span>Website</span>}
            </a>
          </div>
        </nav>

        <div className="border-t border-sidebar-border p-2">
          <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 text-sidebar-foreground/60 hover:text-sidebar-foreground rounded-lg hover:bg-sidebar-accent/50 transition-colors text-xs">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
          </button>
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3 px-3"} py-2`}>
            <Avatar className="w-8 h-8 flex-shrink-0">
              <AvatarFallback className="bg-sidebar-primary/20 text-sidebar-primary text-xs font-medium">{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-sidebar-foreground truncate">{user?.fullName}</p>
                <p className="text-[10px] text-sidebar-foreground/50 truncate capitalize">{user?.role}</p>
              </div>
            )}
            {!collapsed && (
              <button onClick={handleLogout} className="text-sidebar-foreground/50 hover:text-destructive transition-colors" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 border-b border-border flex items-center px-4 gap-3 bg-card flex-shrink-0">
          <button className="lg:hidden text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground hidden sm:block">{user?.email}</span>
        </header>
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
