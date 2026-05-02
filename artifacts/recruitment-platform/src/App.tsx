import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { useEffect, useRef, lazy, Suspense } from "react";
import { SEO } from "@/components/SEO";
import { useCMS } from "@/hooks/useCMS";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

// Home is eager — it's the most-visited landing page and we want it to paint
// without an extra network round trip (best FCP/LCP on slow mobile).
import Home from "@/pages/Home";
import { WhatsAppButton } from "@/components/WhatsAppButton";

// Every other route is code-split so first-time visitors download only the JS
// they need. Each page becomes its own chunk and is fetched on navigation.
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const CandidateDashboard = lazy(() => import("@/pages/CandidateDashboard"));
const CandidateCV = lazy(() => import("@/pages/CandidateCV"));
const JobDetail = lazy(() => import("@/pages/JobDetail"));
const RecruiterCandidateView = lazy(() => import("@/pages/RecruiterCandidateView"));
const PublicProfile = lazy(() => import("@/pages/PublicProfile"));
const HelpCenter = lazy(() => import("@/pages/HelpCenter"));
const ContactUs = lazy(() => import("@/pages/ContactUs"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("@/pages/TermsOfService"));
const Jobs = lazy(() => import("@/pages/Jobs"));
const Services = lazy(() => import("@/pages/Services"));
const ForEmployers = lazy(() => import("@/pages/ForEmployers"));
const AdminLogin = lazy(() => import("@/pages/AdminLogin"));
const EmployerRegister = lazy(() => import("@/pages/EmployerRegister"));
const EmployerLogin = lazy(() => import("@/pages/EmployerLogin"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const EmployerDashboard = lazy(() => import("@/pages/EmployerDashboard"));
const EmployerRequirements = lazy(() => import("@/pages/EmployerRequirements"));
const Proposal = lazy(() => import("@/pages/Proposal"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Tiny fallback shown while a lazy route is fetching. We keep it visually
// empty (just reserves vertical space) so it never causes a layout flash.
function RouteFallback() {
  return <div className="min-h-[60vh]" aria-busy="true" />;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ScrollToTop() {
  const [location] = useLocation();
  const prevLocation = useRef(location);

  useEffect(() => {
    const currentPath = location.split("#")[0];
    const prevPath = prevLocation.current.split("#")[0];

    if (currentPath !== prevPath) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }

    prevLocation.current = location;
  }, [location]);

  return null;
}

function SiteLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isCV = /^\/candidate\/\d+\/cv$/.test(location);
  const isAdminLogin = location === "/admin-login";
  const isEmployerPortal =
    location === "/employer-login" ||
    location === "/employer-register" ||
    location === "/employer-forgot-password" ||
    location === "/employer-reset-password" ||
    /^\/employer\/\d+/.test(location);
  const isBareAuth = location === "/forgot-password" || location === "/reset-password";

  if (isCV || isAdminLogin || isEmployerPortal || isBareAuth) {
    return <>{children}</>;
  }

  const isHome = location === "/" || location === "";

  const isCandidatePortal =
    location === "/login" ||
    location === "/register" ||
    /^\/candidate\/\d+$/.test(location) ||
    /^\/profile\/\d+$/.test(location) ||
    /^\/recruiter\/\d+$/.test(location);

  if (isCandidatePortal) {
    return (
      <>
        <Navbar />
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {!isHome && <Header />}
      <main className="flex-1">{children}</main>
      {!isHome && <Footer />}
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/admin-login" component={AdminLogin} />
        <Route path="/register" component={Register} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/job/:idOrSlug" component={JobDetail} />
        <Route path="/profile/:id" component={PublicProfile} />
        <Route path="/candidate/:id/cv" component={CandidateCV} />
        <Route path="/candidate/:id" component={CandidateDashboard} />
        <Route path="/recruiter/:id" component={RecruiterCandidateView} />
        <Route path="/employer-register" component={EmployerRegister} />
        <Route path="/employer-login" component={EmployerLogin} />
        <Route path="/forgot-password">{() => <ForgotPassword type="candidate" />}</Route>
        <Route path="/reset-password">{() => <ResetPassword type="candidate" />}</Route>
        <Route path="/employer-forgot-password">{() => <ForgotPassword type="employer" />}</Route>
        <Route path="/employer-reset-password">{() => <ResetPassword type="employer" />}</Route>
        <Route path="/employer/:id/requirements" component={EmployerRequirements} />
        <Route path="/employer/:id" component={EmployerDashboard} />
        <Route path="/services" component={Services} />
        <Route path="/for-employers" component={ForEmployers} />
        <Route path="/hire" component={ForEmployers} />
        <Route path="/proposal/:id" component={Proposal} />
        <Route path="/help" component={HelpCenter} />
        <Route path="/contact" component={ContactUs} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfService} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

// Routes that should never be indexed by search engines.
// Per-page <SEO> components on indexable pages mount AFTER this guard,
// so their `index, follow` will override this `noindex` on public pages.
const PRIVATE_PATTERNS: RegExp[] = [
  /^\/login$/,
  /^\/register$/,
  /^\/admin-login$/,
  /^\/forgot-password$/,
  /^\/reset-password$/,
  /^\/employer-login$/,
  /^\/employer-register$/,
  /^\/employer-forgot-password$/,
  /^\/employer-reset-password$/,
  /^\/employer\/\d+/,
  /^\/candidate\/\d+/,
  /^\/recruiter\/\d+/,
  /^\/profile\/\d+/,
  /^\/proposal\/.+/,
];

function GlobalSeoInjector() {
  const { cms } = useCMS();
  useEffect(() => {
    const seo = (cms?.seo as any) || {};
    if (seo.googleVerification) {
      let el = document.head.querySelector('meta[name="google-site-verification"]') as HTMLMetaElement | null;
      if (!el) { el = document.createElement("meta"); el.setAttribute("name", "google-site-verification"); document.head.appendChild(el); }
      el.setAttribute("content", seo.googleVerification);
    }
    if (seo.bingVerification) {
      let el = document.head.querySelector('meta[name="msvalidate.01"]') as HTMLMetaElement | null;
      if (!el) { el = document.createElement("meta"); el.setAttribute("name", "msvalidate.01"); document.head.appendChild(el); }
      el.setAttribute("content", seo.bingVerification);
    }
    if (seo.schema) {
      const s = seo.schema;
      const scripts = document.head.querySelectorAll('script[type="application/ld+json"]:not([data-seo-jsonld])');
      for (const script of Array.from(scripts)) {
        try {
          const data = JSON.parse(script.textContent || "");
          if (data["@type"] === "Organization") {
            script.textContent = JSON.stringify({
              ...data,
              ...(s.orgName && { name: s.orgName }),
              ...(s.orgUrl && { url: s.orgUrl }),
              ...(s.orgLogo && { logo: s.orgLogo }),
              ...(s.description && { description: s.description }),
              ...(s.sameAs?.length && { sameAs: s.sameAs }),
            });
            break;
          }
        } catch {}
      }
    }
  }, [JSON.stringify(cms?.seo ?? null)]);
  return null;
}

function RouteSEOGuard() {
  const [location] = useLocation();
  const isPrivate = PRIVATE_PATTERNS.some((re) => re.test(location));
  if (!isPrivate) return null;
  // No `title` here — let the default GetHired360 title stand so we don't
  // briefly flash "Private Area" in the browser tab. We only need the
  // robots=noindex meta to keep these routes out of search results.
  return <SEO noindex />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <ScrollToTop />
          <RouteSEOGuard />
          <GlobalSeoInjector />
          <SiteLayout>
            <Router />
          </SiteLayout>
        </WouterRouter>
        <WhatsAppButton />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
