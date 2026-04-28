import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import siteLogoUrl from "@assets/Gethired360_Logo_1777399733449.png";

function getStoredCandidate(): { id: number; name: string } | null {
  try {
    const id = localStorage.getItem("candidateId");
    const name = localStorage.getItem("candidateName") || "";
    if (id && !isNaN(Number(id))) return { id: Number(id), name };
  } catch {}
  return null;
}

function TopBar() {
  return (
    <div className="bg-slate-900 text-white text-center py-2 text-xs font-medium tracking-wide">
      <span className="block sm:inline opacity-80">Pakistan's fastest-growing recruitment platform</span>
      <span className="hidden sm:inline mx-2 opacity-40">|</span>
      <Link href="/register" className="block sm:inline text-primary hover:underline font-semibold">Join 80,000+ candidates today</Link>
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const stored = getStoredCandidate();
  const isGuest = !stored;
  const showMobileStickyButtons = isGuest && scrolled;
  const [location] = useLocation();
  const isHome = location === "/" || location === "";

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const [, navigate] = useLocation();

  const handleHashNav = useCallback((e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    if (isHome) {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [isHome, navigate]);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Jobs", href: "/jobs" },
    { label: "CV Builder", href: "#cv-builder", isHash: true, hash: "cv-builder" },
    { label: "For Employers", href: "/for-employers" },
    { label: "Services", href: "/services" },
  ];

  const logoBar = (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
      <Link href="/" className="flex items-center gap-2 group">
        <img src={siteLogoUrl} alt="GetHired360" className="h-10 sm:h-12 w-auto group-hover:scale-105 transition-transform" />
      </Link>

      <nav className="hidden md:flex items-center gap-1">
        {navLinks.map(link => (
          (link as any).isHash ? (
            <a key={link.label} href={link.href} onClick={(e) => handleHashNav(e, (link as any).hash)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary rounded-lg hover:bg-primary/5 transition-colors cursor-pointer">
              {link.label}
            </a>
          ) : (
            <Link key={link.label} href={link.href} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${location === link.href ? "text-primary bg-primary/5" : "text-slate-600 hover:text-primary hover:bg-primary/5"}`}>
              {link.label}
            </Link>
          )
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {stored ? (
          <Link href={`/candidate/${stored.id}`} className="px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition-colors">
            {stored.name ? stored.name.split(" ")[0] : "Dashboard"}
          </Link>
        ) : (
          <Link href="/login" className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-primary transition-colors">
            Sign In
          </Link>
        )}
        <Link href="/employer-register" className="hidden sm:flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white font-semibold text-sm shadow-md shadow-primary/20 hover:bg-primary/90 hover:-translate-y-0.5 transition-all">
          Post a Job <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  if (showMobileStickyButtons) {
    return (
      <>
        <TopBar />
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100">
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
        </header>
      </>
    );
  }

  return (
    <>
      <TopBar />
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100" : "bg-white"}`}>
        {logoBar}
      </header>
    </>
  );
}
