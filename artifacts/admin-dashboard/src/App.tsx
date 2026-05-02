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
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import JobForm from "@/pages/JobForm";
import Candidates from "@/pages/Candidates";
import CandidateDetail from "@/pages/CandidateDetail";
import Skills from "@/pages/Skills";
import Employers from "@/pages/Employers";
import Requirements from "@/pages/Requirements";
import InterviewEvaluation from "@/pages/InterviewEvaluation";
import InterviewScheduler from "@/pages/InterviewScheduler";
import EmailManagement from "@/pages/EmailManagement";
import Leads from "@/pages/Leads";
import LeadDetail from "@/pages/LeadDetail";
import Inbox from "@/pages/Inbox";
import ChannelSettings from "@/pages/ChannelSettings";
import Roles from "@/pages/Roles";
import Users from "@/pages/Users";
import Documents from "@/pages/Documents";
import TermsConditions from "@/pages/TermsConditions";
import InterviewsReport from "@/pages/InterviewsReport";
import HiringReport from "@/pages/HiringReport";
import CMS from "@/pages/CMS";
import NotFound from "@/pages/not-found";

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
      <Route path="/login">{isAuthenticated ? <Redirect to="/" /> : <Login />}</Route>
      <Route path="/forgot-password"><ForgotPassword /></Route>
      <Route path="/reset-password"><ResetPassword /></Route>
      <Route path="/"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/jobs/new"><ProtectedRoute component={JobForm} /></Route>
      <Route path="/jobs/:jobId/evaluate/:candidateId/:evalId"><ProtectedRoute component={InterviewEvaluation} /></Route>
      <Route path="/jobs/:jobId/evaluate/:candidateId"><ProtectedRoute component={InterviewEvaluation} /></Route>
      <Route path="/jobs/:id/interview-scheduler"><ProtectedRoute component={InterviewScheduler} /></Route>
      <Route path="/jobs/:id/edit"><ProtectedRoute component={JobForm} /></Route>
      <Route path="/jobs/:id"><ProtectedRoute component={JobDetail} /></Route>
      <Route path="/jobs"><ProtectedRoute component={Jobs} /></Route>
      <Route path="/candidates/:id"><ProtectedRoute component={CandidateDetail} /></Route>
      <Route path="/candidates"><ProtectedRoute component={Candidates} /></Route>
      <Route path="/skills"><ProtectedRoute component={Skills} /></Route>
      <Route path="/employers"><ProtectedRoute component={Employers} /></Route>
      <Route path="/leads/:id"><ProtectedRoute component={LeadDetail} /></Route>
      <Route path="/leads"><ProtectedRoute component={Leads} /></Route>
      <Route path="/inbox"><ProtectedRoute component={Inbox} /></Route>
      <Route path="/channels"><ProtectedRoute component={ChannelSettings} /></Route>
      <Route path="/requirements"><ProtectedRoute component={Requirements} /></Route>
      <Route path="/email"><ProtectedRoute component={EmailManagement} /></Route>
      <Route path="/roles"><ProtectedRoute component={Roles} /></Route>
      <Route path="/documents"><ProtectedRoute component={Documents} /></Route>
      <Route path="/terms-conditions"><ProtectedRoute component={TermsConditions} /></Route>
      <Route path="/users"><ProtectedRoute component={Users} /></Route>
      <Route path="/reports/interviews"><ProtectedRoute component={InterviewsReport} /></Route>
      <Route path="/reports/hiring"><ProtectedRoute component={HiringReport} /></Route>
      <Route path="/cms"><ProtectedRoute component={CMS} /></Route>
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
