import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Mail, Settings, Send, Eye, CheckCircle2, XCircle, AlertTriangle,
  Zap, FileText, Server, RefreshCw, X, Save, Pencil, ToggleLeft, ToggleRight,
  Lock, ShieldCheck,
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
  const [editing, setEditing] = useState(false);
  const [smtpForm, setSmtpForm] = useState({
    smtp_host: "",
    smtp_port: "",
    smtp_user: "",
    smtp_pass: "",
    smtp_secure: "false",
    smtp_from_name: "",
    smtp_from_email: "",
    admin_notification_email: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const { data: config, isLoading: configLoading } = useQuery({
    queryKey: ["email-config"],
    queryFn: () => api.getEmailConfig(),
  });

  useEffect(() => {
    if (config && !editing) {
      setSmtpForm({
        smtp_host: config.smtp_host || "",
        smtp_port: config.smtp_port || "",
        smtp_user: config.smtp_user || "",
        smtp_pass: "",
        smtp_secure: config.smtp_secure || "false",
        smtp_from_name: config.smtp_from_name || "",
        smtp_from_email: config.smtp_from_email || "",
        admin_notification_email: config.admin_notification_email || "",
      });
    }
  }, [config]);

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

  const saveMutation = useMutation({
    mutationFn: (data: Record<string, string>) => api.saveEmailConfig(data),
    onSuccess: (data: any) => {
      toast({ title: data.message || "Configuration saved" });
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ["email-config"] });
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to save", variant: "destructive" });
    },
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

  const triggerMutation = useMutation({
    mutationFn: ({ key, enabled }: { key: string; enabled: boolean }) => api.toggleEmailTrigger(key, enabled),
    onSuccess: (data: any) => {
      toast({ title: data.message || "Trigger updated" });
      queryClient.invalidateQueries({ queryKey: ["email-triggers"] });
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to update trigger", variant: "destructive" });
    },
  });

  const handleSaveConfig = () => {
    const data: Record<string, string> = { ...smtpForm };
    if (!data.smtp_pass) delete data.smtp_pass;
    saveMutation.mutate(data);
  };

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
            Configure SMTP, manage templates, toggle triggers, and send test emails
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
                <div className="flex items-center gap-2">
                  {!editing ? (
                    <>
                      <Button variant="outline" size="sm" className="gap-1.5" onClick={refreshConfig}>
                        <RefreshCw className="w-3.5 h-3.5" /> Test Connection
                      </Button>
                      <Button size="sm" className="gap-1.5" onClick={() => setEditing(true)}>
                        <Pencil className="w-3.5 h-3.5" /> Edit Settings
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={() => { setEditing(false); if (config) { setSmtpForm({ smtp_host: config.smtp_host || "", smtp_port: config.smtp_port || "", smtp_user: config.smtp_user || "", smtp_pass: "", smtp_secure: config.smtp_secure || "false", smtp_from_name: config.smtp_from_name || "", smtp_from_email: config.smtp_from_email || "", admin_notification_email: config.admin_notification_email || "" }); } }}>
                        Cancel
                      </Button>
                      <Button size="sm" className="gap-1.5" onClick={handleSaveConfig} disabled={saveMutation.isPending}>
                        <Save className="w-3.5 h-3.5" /> {saveMutation.isPending ? "Saving..." : "Save Configuration"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {configLoading ? (
                <div className="space-y-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-10 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : editing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">SMTP Host</label>
                      <Input
                        value={smtpForm.smtp_host}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_host: e.target.value }))}
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">SMTP Port</label>
                      <Input
                        value={smtpForm.smtp_port}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_port: e.target.value }))}
                        placeholder="587"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">SMTP User / Email</label>
                      <Input
                        value={smtpForm.smtp_user}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_user: e.target.value }))}
                        placeholder="your-email@gmail.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1">
                        <Lock className="w-3 h-3" /> SMTP Password / App Password
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={smtpForm.smtp_pass}
                          onChange={e => setSmtpForm(f => ({ ...f, smtp_pass: e.target.value }))}
                          placeholder={config?.configured ? "Leave blank to keep current" : "Enter password"}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">From Name</label>
                      <Input
                        value={smtpForm.smtp_from_name}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_from_name: e.target.value }))}
                        placeholder="GetHired360"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">From Email</label>
                      <Input
                        value={smtpForm.smtp_from_email}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_from_email: e.target.value }))}
                        placeholder="noreply@gethired360.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Admin Notification Email</label>
                      <Input
                        value={smtpForm.admin_notification_email}
                        onChange={e => setSmtpForm(f => ({ ...f, admin_notification_email: e.target.value }))}
                        placeholder="admin@gethired360.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">SSL/TLS</label>
                      <select
                        value={smtpForm.smtp_secure}
                        onChange={e => setSmtpForm(f => ({ ...f, smtp_secure: e.target.value }))}
                        className="w-full h-9 text-sm border rounded-md px-3 bg-white"
                      >
                        <option value="false">Disabled (STARTTLS — Port 587)</option>
                        <option value="true">Enabled (SSL — Port 465)</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                    <p className="text-xs text-blue-700 flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>
                        <strong>Gmail users:</strong> Use smtp.gmail.com on port 587 (STARTTLS). Generate an App Password at
                        Google Account &gt; Security &gt; 2-Step Verification &gt; App Passwords.
                        Your credentials are stored securely in the database.
                      </span>
                    </p>
                  </div>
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
                  <ConfigRow label="SMTP Host" value={config.host || "Not set"} />
                  <ConfigRow label="SMTP Port" value={config.port || "Not set"} />
                  <ConfigRow label="SMTP User" value={config.user || "Not set"} />
                  <ConfigRow label="SSL/TLS" value={config.secure ? "Enabled" : "Disabled"} />
                  <ConfigRow label="From Name" value={config.fromName || "Not set"} />
                  <ConfigRow label="From Email" value={config.fromEmail || "Not set"} />
                  <ConfigRow label="Admin Notification Email" value={config.adminNotificationEmail || "Not set"} />
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <SummaryCard label="Templates" value="11" icon={FileText} color="blue" />
                <SummaryCard label="Active Triggers" value={String(triggers.length ? triggers.filter((t: any) => t.status === "active").length : 13)} icon={Zap} color="emerald" />
                <SummaryCard label="Disabled" value={String(triggers.length ? triggers.filter((t: any) => t.status === "disabled").length : 0)} icon={AlertTriangle} color="amber" />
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
            <p className="text-xs text-muted-foreground mt-1">Toggle triggers on or off to control which events send email notifications.</p>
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
                    <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase w-[80px]">Toggle</th>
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
                            : trigger.status === "disabled"
                            ? "border-red-300 text-red-700 bg-red-50"
                            : "border-amber-300 text-amber-700 bg-amber-50"
                          }
                        >
                          {trigger.status === "active" ? "Active" : trigger.status === "disabled" ? "Disabled" : "Pending"}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        {trigger.status !== "pending" ? (
                          <button
                            onClick={() => triggerMutation.mutate({ key: trigger.key, enabled: trigger.status !== "active" })}
                            disabled={triggerMutation.isPending}
                            className="inline-flex items-center justify-center"
                            title={trigger.status === "active" ? "Click to disable" : "Click to enable"}
                          >
                            {trigger.status === "active" ? (
                              <ToggleRight className="w-7 h-7 text-emerald-600 hover:text-emerald-700 transition-colors" />
                            ) : (
                              <ToggleLeft className="w-7 h-7 text-slate-400 hover:text-slate-600 transition-colors" />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">N/A</span>
                        )}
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
                    SMTP is not configured. Go to the Configuration tab and enter your SMTP settings first.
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
                <StepCard step={1} title="Configure SMTP" description="Go to the Configuration tab, click 'Edit Settings', and enter your SMTP credentials" />
                <StepCard step={2} title="Test Connection" description="Click 'Test Connection' to verify your SMTP server is reachable and credentials are valid" />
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
