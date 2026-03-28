import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Mail, Settings, Send, Eye, CheckCircle2, XCircle, AlertTriangle,
  Zap, FileText, Server, RefreshCw, X,
} from "lucide-react";

export default function EmailManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("config");
  const [testEmail, setTestEmail] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewSubject, setPreviewSubject] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const { data: config, isLoading: configLoading } = useQuery({
    queryKey: ["email-config"],
    queryFn: () => api.getEmailConfig(),
  });

  const { data: templatesData } = useQuery({
    queryKey: ["email-templates"],
    queryFn: () => api.getEmailTemplates(),
    enabled: activeTab === "templates",
  });

  const { data: triggersData } = useQuery({
    queryKey: ["email-triggers"],
    queryFn: () => api.getEmailTriggers(),
    enabled: activeTab === "triggers",
  });

  const testMutation = useMutation({
    mutationFn: () => api.sendTestEmail(testEmail, selectedTemplate || undefined),
    onSuccess: (data: any) => {
      toast({ title: data.message || "Test email sent successfully" });
      setTestEmail("");
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to send test email", variant: "destructive" });
    },
  });

  const previewMutation = useMutation({
    mutationFn: (templateId: string) => api.previewEmailTemplate(templateId),
    onSuccess: (data: any) => {
      setPreviewHtml(data.html);
      setPreviewSubject(data.subject);
      setShowPreview(true);
    },
    onError: () => {
      toast({ title: "Failed to load preview", variant: "destructive" });
    },
  });

  const refreshConfig = () => {
    queryClient.invalidateQueries({ queryKey: ["email-config"] });
  };

  const tabs = [
    { id: "config", label: "Configuration", icon: Settings },
    { id: "templates", label: "Templates", icon: FileText },
    { id: "triggers", label: "Triggers", icon: Zap },
    { id: "test", label: "Send Test", icon: Send },
  ];

  const templates = templatesData?.templates || [];
  const triggers = triggersData?.triggers || [];

  const connectionColor = config?.connectionStatus === "connected"
    ? "text-emerald-600" : config?.connectionStatus === "failed"
    ? "text-red-600" : "text-amber-600";

  const connectionIcon = config?.connectionStatus === "connected"
    ? CheckCircle2 : config?.connectionStatus === "failed"
    ? XCircle : AlertTriangle;
  const ConnIcon = connectionIcon;

  const categories = [...new Set(templates.map((t: any) => t.category))];

  return (
    <div className="p-6 space-y-5 max-w-[1200px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Mail className="w-5 h-5" /> Email Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure SMTP, manage templates, view triggers, and send test emails
          </p>
        </div>
        <div className="flex items-center gap-2">
          {config && (
            <Badge
              variant="outline"
              className={`gap-1 ${
                config.connectionStatus === "connected"
                  ? "border-emerald-300 text-emerald-700 bg-emerald-50"
                  : config.connectionStatus === "failed"
                  ? "border-red-300 text-red-700 bg-red-50"
                  : "border-amber-300 text-amber-700 bg-amber-50"
              }`}
            >
              <ConnIcon className="w-3 h-3" />
              {config.connectionStatus === "connected" ? "SMTP Connected" :
               config.connectionStatus === "failed" ? "SMTP Failed" : "Not Configured"}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex gap-1 border-b">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "config" && (
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary" />
                  SMTP Configuration
                </CardTitle>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={refreshConfig}>
                  <RefreshCw className="w-3.5 h-3.5" /> Test Connection
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {configLoading ? (
                <div className="space-y-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-10 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : config ? (
                <div className="space-y-1">
                  <ConfigRow label="Status" value={
                    <span className={`flex items-center gap-1.5 font-medium ${connectionColor}`}>
                      <ConnIcon className="w-4 h-4" />
                      {config.connectionStatus === "connected" ? "Connected and verified" :
                       config.connectionStatus === "failed" ? "Connection failed" :
                       "Not configured"}
                    </span>
                  } />
                  <ConfigRow label="SMTP Host" value={config.host} />
                  <ConfigRow label="SMTP Port" value={config.port} />
                  <ConfigRow label="SMTP User" value={config.user} />
                  <ConfigRow label="SSL/TLS" value={config.secure ? "Enabled" : "Disabled"} />
                  <ConfigRow label="From Name" value={config.fromName} />
                  <ConfigRow label="From Email" value={config.fromEmail} />
                  <ConfigRow label="Admin Notification Email" value={config.adminNotificationEmail} />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {config && !config.configured && (
            <Card className="border-amber-200 bg-amber-50/50">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-amber-800">SMTP Not Configured</h3>
                    <p className="text-sm text-amber-700 mt-1">
                      Email notifications are currently disabled. To enable them, please set the following environment variables:
                    </p>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                      {["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM_NAME", "SMTP_FROM_EMAIL", "ADMIN_NOTIFICATION_EMAIL"].map(v => (
                        <code key={v} className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded font-mono">{v}</code>
                      ))}
                    </div>
                    <p className="text-xs text-amber-600 mt-3">
                      For Gmail: Use smtp.gmail.com on port 587. Generate an App Password at Google Account &gt; Security &gt; App Passwords.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <SummaryCard label="Templates" value="11" icon={FileText} color="blue" />
                <SummaryCard label="Active Triggers" value="13" icon={Zap} color="emerald" />
                <SummaryCard label="Pending" value="1" icon={AlertTriangle} color="amber" />
                <SummaryCard label="SMTP Status" value={config?.connectionStatus === "connected" ? "OK" : "Off"} icon={Server} color={config?.connectionStatus === "connected" ? "emerald" : "red"} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "templates" && (
        <div className="space-y-5">
          {categories.map((cat: string) => (
            <Card key={cat}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">{cat}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {templates.filter((t: any) => t.category === cat).map((tmpl: any) => (
                    <div key={tmpl.id} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Mail className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{tmpl.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{tmpl.trigger}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="hidden md:flex gap-1.5">
                          {tmpl.variables.map((v: string) => (
                            <code key={v} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">{`{{${v}}}`}</code>
                          ))}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => previewMutation.mutate(tmpl.id)}
                          disabled={previewMutation.isPending}
                        >
                          <Eye className="w-3 h-3" /> Preview
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "triggers" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Email Triggers
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">These events automatically trigger email notifications when they occur.</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase">Event</th>
                    <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Template</th>
                    <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">API Endpoint</th>
                    <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {triggers.map((trigger: any, i: number) => (
                    <tr key={i} className="border-b hover:bg-muted/20 transition-colors">
                      <td className="p-3">
                        <span className="text-sm font-medium">{trigger.event}</span>
                      </td>
                      <td className="p-3 hidden md:table-cell">
                        <code className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">{trigger.template}</code>
                      </td>
                      <td className="p-3 hidden lg:table-cell">
                        <code className="text-[11px] text-muted-foreground font-mono">{trigger.endpoint}</code>
                      </td>
                      <td className="p-3 text-center">
                        <Badge
                          variant="outline"
                          className={trigger.status === "active"
                            ? "border-emerald-300 text-emerald-700 bg-emerald-50"
                            : "border-amber-300 text-amber-700 bg-amber-50"
                          }
                        >
                          {trigger.status === "active" ? "Active" : "Pending"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "test" && (
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Send className="w-4 h-4 text-primary" />
                Send Test Email
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Send a test email to verify your SMTP configuration is working correctly.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {config && !config.configured && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                  <p className="text-sm text-red-700 flex items-center gap-2">
                    <XCircle className="w-4 h-4" />
                    SMTP is not configured. Set your SMTP credentials first.
                  </p>
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Recipient Email</label>
                <Input
                  type="email"
                  placeholder="Enter email address to send test to..."
                  value={testEmail}
                  onChange={e => setTestEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Template to Test</label>
                <select
                  value={selectedTemplate}
                  onChange={e => setSelectedTemplate(e.target.value)}
                  className="w-full h-9 text-sm border rounded-md px-3 bg-white"
                >
                  <option value="">Default (Candidate Registration)</option>
                  <option value="registration_candidate">Candidate Registration</option>
                  <option value="registration_employer">Employer Registration</option>
                  <option value="forgot_password">Forgot Password</option>
                  <option value="application_submitted">Application Submitted</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interviewed">Interview Completed</option>
                  <option value="offered">Job Offer</option>
                  <option value="rejected">Application Rejected</option>
                  <option value="hired">Candidate Hired</option>
                  <option value="requirementSubmitted">Requirement Received</option>
                  <option value="adminNotification">Admin Notification</option>
                </select>
              </div>
              <Button
                onClick={() => testMutation.mutate()}
                disabled={!testEmail || testMutation.isPending || !config?.configured}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                {testMutation.isPending ? "Sending..." : "Send Test Email"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground">How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StepCard step={1} title="Configure SMTP" description="Set environment variables for your email server (host, port, user, password)" />
                <StepCard step={2} title="Test Connection" description="Use the Configuration tab to verify your SMTP connection is working" />
                <StepCard step={3} title="Send Test Email" description="Pick a template and send a test email to verify formatting and delivery" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowPreview(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[700px] max-h-[90vh] flex flex-col mx-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b">
              <div>
                <h3 className="text-sm font-semibold">Email Preview</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Subject: {previewSubject}</p>
              </div>
              <button onClick={() => setShowPreview(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-1">
              <iframe
                srcDoc={previewHtml}
                className="w-full h-[600px] border-0"
                title="Email Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center py-2.5 border-b last:border-0">
      <span className="text-sm text-muted-foreground w-[200px] flex-shrink-0">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="p-4 rounded-lg border bg-card">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  );
}

function StepCard({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <div className="p-4 rounded-lg border bg-card">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">{step}</span>
        <h4 className="text-sm font-semibold">{title}</h4>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
