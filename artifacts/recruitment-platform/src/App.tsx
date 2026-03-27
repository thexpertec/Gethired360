import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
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
import AdminLogin from "@/pages/AdminLogin";
import EmployerRegister from "@/pages/EmployerRegister";
import EmployerLogin from "@/pages/EmployerLogin";
import EmployerDashboard from "@/pages/EmployerDashboard";
import EmployerRequirements from "@/pages/EmployerRequirements";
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

function SiteLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isCV = /^\/candidate\/\d+\/cv$/.test(location);
  const isAdminLogin = location === "/admin-login";
  const isEmployerPortal =
    location === "/employer-login" ||
    location === "/employer-register" ||
    /^\/employer\/\d+/.test(location);

  if (isCV || isAdminLogin || isEmployerPortal) {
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
      <Route path="/employer/:id/requirements" component={EmployerRequirements} />
      <Route path="/employer/:id" component={EmployerDashboard} />
      <Route path="/services" component={Services} />
      <Route path="/help" component={HelpCenter} />
      <Route path="/contact" component={ContactUs} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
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
