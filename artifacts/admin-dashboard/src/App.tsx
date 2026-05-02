import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import JobDetail from "@/pages/JobDetail";
import JobForm from "@/pages/JobForm";
import CandidateDetail from "@/pages/CandidateDetail";
import InterviewEvaluation from "@/pages/InterviewEvaluation";
import InterviewScheduler from "@/pages/InterviewScheduler";
import LeadDetail from "@/pages/LeadDetail";
import NotFound from "@/pages/not-found";
import RecruitmentModule from "@/pages/modules/RecruitmentModule";
import CRMModule from "@/pages/modules/CRMModule";
import MarketingModule from "@/pages/modules/MarketingModule";
import ReportsModule from "@/pages/modules/ReportsModule";
import ContentModule from "@/pages/modules/ContentModule";
import SettingsModule from "@/pages/modules/SettingsModule";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  return <Layout><Component /></Layout>;
}

function Router() {
  const { isAuthenticated } = useAuth();
  return (
    <Switch>
      {/* Auth */}
      <Route path="/login">{isAuthenticated ? <Redirect to="/" /> : <Login />}</Route>
      <Route path="/forgot-password"><ForgotPassword /></Route>
      <Route path="/reset-password"><ResetPassword /></Route>

      {/* Dashboard */}
      <Route path="/"><ProtectedRoute component={Dashboard} /></Route>

      {/* ── Detail / form pages (specific paths first) ── */}
      <Route path="/jobs/new"><ProtectedRoute component={JobForm} /></Route>
      <Route path="/jobs/:jobId/evaluate/:candidateId/:evalId"><ProtectedRoute component={InterviewEvaluation} /></Route>
      <Route path="/jobs/:jobId/evaluate/:candidateId"><ProtectedRoute component={InterviewEvaluation} /></Route>
      <Route path="/jobs/:id/interview-scheduler"><ProtectedRoute component={InterviewScheduler} /></Route>
      <Route path="/jobs/:id/edit"><ProtectedRoute component={JobForm} /></Route>
      <Route path="/jobs/:id"><ProtectedRoute component={JobDetail} /></Route>
      <Route path="/candidates/:id"><ProtectedRoute component={CandidateDetail} /></Route>
      <Route path="/leads/:id"><ProtectedRoute component={LeadDetail} /></Route>

      {/* ── Legacy sub-path redirects (before parent module routes) ── */}
      <Route path="/reports/interviews"><Redirect to="/reports" /></Route>
      <Route path="/reports/hiring"><Redirect to="/reports?tab=hiring" /></Route>

      {/* ── Module pages ── */}
      <Route path="/recruitment"><ProtectedRoute component={RecruitmentModule} /></Route>
      <Route path="/crm"><ProtectedRoute component={CRMModule} /></Route>
      <Route path="/marketing"><ProtectedRoute component={MarketingModule} /></Route>
      <Route path="/reports"><ProtectedRoute component={ReportsModule} /></Route>
      <Route path="/content"><ProtectedRoute component={ContentModule} /></Route>
      <Route path="/settings"><ProtectedRoute component={SettingsModule} /></Route>

      {/* ── Legacy flat-route redirects (backwards compatibility) ── */}
      <Route path="/jobs"><Redirect to="/recruitment" /></Route>
      <Route path="/candidates"><Redirect to="/recruitment?tab=candidates" /></Route>
      <Route path="/skills"><Redirect to="/recruitment?tab=skills" /></Route>
      <Route path="/leads"><Redirect to="/crm" /></Route>
      <Route path="/employers"><Redirect to="/crm?tab=employers" /></Route>
      <Route path="/requirements"><Redirect to="/crm?tab=proposals" /></Route>
      <Route path="/inbox"><Redirect to="/marketing" /></Route>
      <Route path="/channels"><Redirect to="/marketing?tab=channels" /></Route>
      <Route path="/cms"><Redirect to="/content" /></Route>
      <Route path="/terms-conditions"><Redirect to="/settings?tab=terms" /></Route>
      <Route path="/email"><Redirect to="/settings?tab=email" /></Route>
      <Route path="/roles"><Redirect to="/settings" /></Route>
      <Route path="/users"><Redirect to="/settings?tab=users" /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
