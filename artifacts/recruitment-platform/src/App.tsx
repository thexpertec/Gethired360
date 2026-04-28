import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { useEffect, useRef } from "react";
import { SEO } from "@/components/SEO";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import CandidateDashboard from "@/pages/CandidateDashboard";
import CandidateCV from "@/pages/CandidateCV";
import JobDetail from "@/pages/JobDetail";
import RecruiterCandidateView from "@/pages/RecruiterCandidateView";
import PublicProfile from "@/pages/PublicProfile";
import HelpCenter from "@/pages/HelpCenter";
import ContactUs from "@/pages/ContactUs";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import Jobs from "@/pages/Jobs";
import Services from "@/pages/Services";
import ForEmployers from "@/pages/ForEmployers";
import AdminLogin from "@/pages/AdminLogin";
import EmployerRegister from "@/pages/EmployerRegister";
import EmployerLogin from "@/pages/EmployerLogin";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import EmployerDashboard from "@/pages/EmployerDashboard";
import EmployerRequirements from "@/pages/EmployerRequirements";
import Proposal from "@/pages/Proposal";
import NotFound from "@/pages/not-found";
import { WhatsAppButton } from "@/components/WhatsAppButton";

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
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/register" component={Register} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/job/:id" component={JobDetail} />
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
