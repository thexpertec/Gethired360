import { Link } from "wouter";
import { Facebook, Instagram, Phone, Mail, MapPinned } from "lucide-react";
import { useCMS } from "@/hooks/useCMS";

function getStoredCandidate(): { id: number; name: string } | null {
  try {
    const id = localStorage.getItem("candidateId");
    const name = localStorage.getItem("candidateName") || "";
    if (id && !isNaN(Number(id))) return { id: Number(id), name };
  } catch {}
  return null;
}

function getStoredEmployer(): { id: number } | null {
  try {
    const id = localStorage.getItem("employerId");
    if (id && !isNaN(Number(id))) return { id: Number(id) };
  } catch {}
  return null;
}

export function Footer() {
  const stored = getStoredCandidate();
  const employerStored = getStoredEmployer();
  const { cms } = useCMS();
  const g = cms.general || {};
  const phone1 = g.phone1 || "0325 5088848";
  const phone2 = g.phone2 || "0326 5088848";
  const email = g.email || "info@gethired360.com";
  const address1 = g.address1 || "Islamabad, Pakistan";
  const address2 = g.address2 || "Hull, UK";
  const tagline = g.tagline || "Pakistan's intelligent recruitment platform connecting top talent with leading employers.";

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 mb-12">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-12 brightness-0 invert" />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">{tagline}</p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">For Candidates</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/jobs" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
              <li><Link href={stored ? `/candidate/${stored.id}` : "/login"} className="hover:text-primary transition-colors">My Dashboard</Link></li>
              <li><Link href={stored ? `/candidate/${stored.id}` : "/register"} className="hover:text-primary transition-colors">{stored ? "My Profile" : "Create Profile"}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">For Employers</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/employer-register" className="hover:text-primary transition-colors">Post a Job</Link></li>
              {employerStored && (
                <li><Link href={`/employer/${employerStored.id}`} className="hover:text-primary transition-colors">Employer Dashboard</Link></li>
              )}
              <li><Link href="/services" className="hover:text-primary transition-colors">Hiring Packages</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/help" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2"><Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>{phone1}<br/>{phone2}</span></li>
              <li className="flex items-start gap-2"><Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" /><a href={`mailto:${email}`} className="hover:text-primary transition-colors">{email}</a></li>
              <li className="flex items-start gap-2"><MapPinned className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>{address1}</span></li>
              <li className="flex items-start gap-2"><MapPinned className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>{address2}</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col items-center gap-6">
          <div className="flex items-center justify-center gap-4">
            <a href="https://www.tiktok.com/@gethired360?is_from_webapp=1&sender_device=pc" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-slate-800 transition-colors">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.71a8.21 8.21 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.14z"/></svg>
            </a>
            <a href="https://web.facebook.com/gethired360/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-blue-600 transition-colors"><Facebook className="w-6 h-6" /></a>
            <a href="https://www.instagram.com/gethired360/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-pink-600 transition-colors"><Instagram className="w-6 h-6" /></a>
            <a href="https://share.google/amvFLTDGsk6K3rOXe" target="_blank" rel="noopener noreferrer" aria-label="Google Profile" className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center hover:bg-blue-500 transition-colors">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            </a>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4">
            <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} GetHired360. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <Link href="/login" className="hover:text-primary transition-colors">Sign In</Link>
              <Link href="/register" className="hover:text-primary transition-colors">Register</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
