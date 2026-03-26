import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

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
import AdminLogin from "@/pages/AdminLogin";
import NotFound from "@/pages/not-found";
import { ChatWidget } from "@/components/ChatWidget";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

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
          <Router />
        </WouterRouter>
        <ChatWidget />
        <WhatsAppButton />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
