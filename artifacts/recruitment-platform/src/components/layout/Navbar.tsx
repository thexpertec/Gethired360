import { Link } from "wouter";
import { Briefcase, Building2, UserPlus, LayoutDashboard, LogIn, LogOut } from "lucide-react";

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

export function Navbar({ candidateId }: NavbarProps) {
  const stored = getStoredCandidate();
  const effectiveId = candidateId ?? stored?.id;
  const candidateName = stored?.name;

  const handleLogout = () => {
    localStorage.removeItem("candidateId");
    localStorage.removeItem("candidateName");
    window.location.href = "/";
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
          <Briefcase className="w-5 h-5" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight text-slate-900">
          Elevate<span className="text-primary">Hire</span>
        </span>
      </Link>

      <div className="flex items-center gap-1 sm:gap-2">
        {effectiveId ? (
          <>
            <Link
              href={`/candidate/${effectiveId}`}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">My Dashboard</span>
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
        <Link
          href="/candidates"
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md hover:shadow-lg transition-all"
        >
          <Building2 className="w-4 h-4" />
          <span className="hidden sm:inline">Recruiter View</span>
        </Link>
      </div>
    </nav>
  );
}
