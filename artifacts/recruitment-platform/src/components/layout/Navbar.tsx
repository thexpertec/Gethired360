import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import {
  Briefcase, UserPlus, LayoutDashboard, LogIn, LogOut,
  Bell, CheckCheck, Info, Sparkles, X, Send, Bookmark, Settings, MessageCircle,
} from "lucide-react";

interface NavbarProps {
  candidateId?: number;
}

function getStoredCandidate(): { id: number; name: string } | null {
  try {
    const id = localStorage.getItem("candidateId");
    const name = localStorage.getItem("candidateName") || "";
    if (id && !isNaN(Number(id))) return { id: Number(id), name };
  } catch {}
  return null;
}

/* ─── Notification Bell ────────────────────────────────────────────────── */
function NotificationBell({ candidateId }: { candidateId: number }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  const fetchNotifications = () => {
    fetch(`/api/jobs/candidates/${candidateId}/notifications`)
      .then(r => r.json())
      .then(d => setNotifications(d.notifications ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [candidateId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markRead = async (notifId: number) => {
    await fetch(`/api/jobs/candidates/${candidateId}/notifications/${notifId}/read`, { method: "PUT" });
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    await Promise.all(notifications.filter(n => !n.isRead).map(n => markRead(n.id)));
  };

  const notifIcon = (type: string) => {
    if (type === "job_match") return <Sparkles className="w-3.5 h-3.5 text-primary" />;
    return <Info className="w-3.5 h-3.5 text-blue-500" />;
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center w-9 h-9 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-[100] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" /> Notifications
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-bold">{unreadCount}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs text-primary hover:underline flex items-center gap-1">
                  <CheckCheck className="w-3 h-3" /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No notifications yet
              </div>
            ) : (
              notifications.map(n => (
                <button
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors flex items-start gap-3 ${!n.isRead ? "bg-blue-50/40" : ""}`}
                >
                  <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${n.type === "job_match" ? "bg-primary/10" : "bg-blue-50"}`}>
                    {notifIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 leading-tight">{n.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</div>
                  </div>
                  {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────────────────── */
export function Navbar({ candidateId }: NavbarProps) {
  const stored = getStoredCandidate();
  const effectiveId = candidateId ?? stored?.id;
  const candidateName = stored?.name;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("candidateId");
    localStorage.removeItem("candidateName");
    window.location.href = "/";
  };

  const isGuest = !effectiveId;
  const showMobileStickyButtons = isGuest && scrolled;

  const scrollToSection = (sectionId: string) => {
    const dashPath = `/candidate/${effectiveId}`;
    const currentPath = window.location.pathname.replace(import.meta.env.BASE_URL?.replace(/\/$/, "") || "", "");
    if (currentPath !== dashPath) {
      window.location.href = `${import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}${dashPath}#${sectionId}`;
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const logoBar = (
    <div className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 group">
        <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-10 sm:h-12 group-hover:scale-105 transition-transform" />
      </Link>

      {effectiveId && (
        <div className="hidden md:flex items-center gap-1">
          <button
            onClick={() => scrollToSection("applications")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <Send className="w-4 h-4" /> My Applications
          </button>
          <button
            onClick={() => scrollToSection("jobs")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Jobs for You
          </button>
          <button
            onClick={() => scrollToSection("saved-jobs")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <Bookmark className="w-4 h-4" /> Saved Jobs
          </button>
          <Link
            href="/jobs"
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <Briefcase className="w-4 h-4" /> View All Jobs
          </Link>
          <button
            onClick={() => scrollToSection("account")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-1 sm:gap-2">
        {effectiveId ? (
          <>
            <button
              onClick={() => {
                const chatBtn = document.querySelector('[title="Chat with AI"]') as HTMLButtonElement;
                if (chatBtn) chatBtn.click();
              }}
              className="relative flex items-center justify-center w-9 h-9 rounded-full text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
              title="AI Chat & Support"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <NotificationBell candidateId={effectiveId} />
            <Link
              href={`/candidate/${effectiveId}`}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">{candidateName ? candidateName.split(" ")[0] : "My Dashboard"}</span>
            </Link>
            <button
              onClick={handleLogout}
              title="Logout"
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Login</span>
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Register</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );

  if (showMobileStickyButtons) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50">
        <div className="sm:hidden flex">
          <Link href="/register" className="flex-1 py-2 bg-primary text-white text-xs font-semibold text-center">
            Register
          </Link>
          <Link href="/login" className="flex-1 py-2 bg-slate-900 text-white text-xs font-semibold text-center">
            Sign In
          </Link>
        </div>
        <div className="hidden sm:block">
          {logoBar}
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      {logoBar}
    </nav>
  );
}
