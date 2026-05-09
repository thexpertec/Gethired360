import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Phone, Mail, Building2, MapPin, Pencil, Trash2, Plus, X,
  ClipboardList, PhoneCall, Calendar, Clock, User, Save, AlertCircle, Bell,
  UserCheck, Ban,
} from "lucide-react";

const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const LEAD_SOURCES = [
  "Website", "Referral", "LinkedIn", "Facebook", "Instagram", "Twitter/X", "TikTok", "WhatsApp", "YouTube",
  "Cold Call", "Email Campaign", "Job Portal", "Walk-in", "Signed Up", "Other",
];
const URGENCY_OPTIONS = ["Low", "Medium", "High", "Urgent"];
const JOB_TYPE_OPTIONS = ["Onsite", "Remote", "Hybrid", "Contract", "Part-time", "Full-time"];
const CALL_OUTCOMES = ["No Answer", "Busy", "Callback Requested", "Interested", "Not Interested", "Voicemail", "Meeting Scheduled", "Requirements Discussed", "Proposal Sent", "Follow Up Needed"];

const STATUS_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-yellow-100 text-yellow-700",
  Qualified: "bg-indigo-100 text-indigo-700",
  Proposal: "bg-purple-100 text-purple-700",
  Negotiation: "bg-orange-100 text-orange-700",
  Won: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

const emptyCallForm = {
  callDate: new Date().toISOString().slice(0, 16),
  duration: "",
  contactPerson: "",
  outcome: "",
  notes: "",
  nextCallDate: "",
  nextCallNotes: "",
  calledBy: "",
};

const emptyReqForm = {
  requiredStaff: "", numberOfStaff: "", urgency: "", typeOfJob: "", location: "", packagePreferences: "",
};

function formatDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
}
function formatDateTime(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-PK", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function isUpcoming(d: string | null) {
  if (!d) return false;
  return new Date(d) >= new Date(new Date().toDateString());
}

function isPast(d: string | null) {
  if (!d) return false;
  return new Date(d) < new Date(new Date().toDateString());
}

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const leadId = parseInt(id!);

  const [editingLead, setEditingLead] = useState(false);
  const [leadForm, setLeadForm] = useState<any>({});
  const [showCallForm, setShowCallForm] = useState(false);
  const [editingCallId, setEditingCallId] = useState<number | null>(null);
  const [callForm, setCallForm] = useState(emptyCallForm);
  const [deleteCallConfirm, setDeleteCallConfirm] = useState<number | null>(null);
  const [showReqForm, setShowReqForm] = useState(false);
  const [editingReqId, setEditingReqId] = useState<number | null>(null);
  const [reqForm, setReqForm] = useState(emptyReqForm);
  const [deleteReqConfirm, setDeleteReqConfirm] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"calls" | "requirements">("calls");
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  const { data: lead, isLoading } = useQuery({
    queryKey: ["lead", leadId],
    queryFn: () => api.getLead(leadId),
    enabled: !isNaN(leadId),
  });

  const { data: callLogs = [] } = useQuery({
    queryKey: ["leadCallLogs", leadId],
    queryFn: () => api.getLeadCallLogs(leadId),
    enabled: !isNaN(leadId),
  });

  const { data: requirements = [] } = useQuery({
    queryKey: ["leadRequirements", leadId],
    queryFn: () => api.getLeadRequirements(leadId),
    enabled: !isNaN(leadId),
  });

  const { data: responsiblePersons = [] } = useQuery({
    queryKey: ["responsiblePersons"],
    queryFn: () => api.getResponsiblePersons(),
  });

  const updateLeadMutation = useMutation({
    mutationFn: (data: any) => api.updateLead(leadId, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["lead", leadId] }); toast({ title: "Lead updated" }); setEditingLead(false); },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });

  const toggleIrrelevantMutation = useMutation({
    mutationFn: () => api.updateLead(leadId, { ...lead, isIrrelevant: !lead.isIrrelevant }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["lead", leadId] }); queryClient.invalidateQueries({ queryKey: ["leads"] }); toast({ title: lead.isIrrelevant ? "Lead marked as relevant" : "Lead marked as irrelevant" }); },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });

  const addPersonMutation = useMutation({
    mutationFn: (name: string) => api.createResponsiblePerson(name),
    onSuccess: (person: any) => {
      queryClient.invalidateQueries({ queryKey: ["responsiblePersons"] });
      setLeadForm((f: any) => ({ ...f, responsiblePerson: person.name }));
      setNewPersonName("");
      setShowAddPerson(false);
    },
  });

  const createCallMutation = useMutation({
    mutationFn: (data: any) => api.createLeadCallLog(leadId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadCallLogs", leadId] });
      toast({ title: "Call log added" });
      setCallForm(emptyCallForm);
      setShowCallForm(false);
    },
    onError: () => toast({ title: "Failed to add call log", variant: "destructive" }),
  });

  const updateCallMutation = useMutation({
    mutationFn: ({ logId, data }: { logId: number; data: any }) => api.updateLeadCallLog(leadId, logId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadCallLogs", leadId] });
      toast({ title: "Call log updated" });
      setCallForm(emptyCallForm);
      setEditingCallId(null);
    },
    onError: () => toast({ title: "Failed to update call log", variant: "destructive" }),
  });

  const deleteCallMutation = useMutation({
    mutationFn: (logId: number) => api.deleteLeadCallLog(leadId, logId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadCallLogs", leadId] });
      toast({ title: "Call log deleted" });
      setDeleteCallConfirm(null);
    },
  });

  const createReqMutation = useMutation({
    mutationFn: (data: any) => api.createLeadRequirement(leadId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadRequirements", leadId] });
      toast({ title: "Requirement added" });
      setReqForm(emptyReqForm);
      setShowReqForm(false);
    },
    onError: () => toast({ title: "Failed to add requirement", variant: "destructive" }),
  });

  const updateReqMutation = useMutation({
    mutationFn: ({ reqId, data }: { reqId: number; data: any }) => api.updateLeadRequirement(leadId, reqId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadRequirements", leadId] });
      toast({ title: "Requirement updated" });
      setReqForm(emptyReqForm);
      setEditingReqId(null);
    },
    onError: () => toast({ title: "Failed to update requirement", variant: "destructive" }),
  });

  const deleteReqMutation = useMutation({
    mutationFn: (reqId: number) => api.deleteLeadRequirement(leadId, reqId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadRequirements", leadId] });
      toast({ title: "Requirement deleted" });
      setDeleteReqConfirm(null);
    },
  });

  const handleEditLead = () => {
    setLeadForm({
      name: lead.name || "",
      companyName: lead.companyName || "",
      companyAddress: lead.companyAddress || "",
      city: lead.city || "",
      phone: lead.phone || "",
      email: lead.email || "",
      status: lead.status || "New",
      source: lead.source || "",
      note: lead.note || "",
      responsiblePerson: lead.responsiblePerson || "",
      initialRequirements: lead.initialRequirements || "",
    });
    setEditingLead(true);
  };

  const handleEditCall = (log: any) => {
    setEditingCallId(log.id);
    setCallForm({
      callDate: log.callDate ? new Date(log.callDate).toISOString().slice(0, 16) : "",
      duration: log.duration || "",
      contactPerson: log.contactPerson || "",
      outcome: log.outcome || "",
      notes: log.notes || "",
      nextCallDate: log.nextCallDate ? new Date(log.nextCallDate).toISOString().slice(0, 16) : "",
      nextCallNotes: log.nextCallNotes || "",
      calledBy: log.calledBy || "",
    });
    setShowCallForm(false);
  };

  const handleSubmitCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCallId) {
      updateCallMutation.mutate({ logId: editingCallId, data: callForm });
    } else {
      createCallMutation.mutate(callForm);
    }
  };

  const handleEditReq = (req: any) => {
    setEditingReqId(req.id);
    setReqForm({
      requiredStaff: req.requiredStaff || "",
      numberOfStaff: req.numberOfStaff != null ? String(req.numberOfStaff) : "",
      urgency: req.urgency || "",
      typeOfJob: req.typeOfJob || "",
      location: req.location || "",
      packagePreferences: req.packagePreferences || "",
    });
    setShowReqForm(false);
  };

  const handleSubmitReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReqId) {
      updateReqMutation.mutate({ reqId: editingReqId, data: reqForm });
    } else {
      createReqMutation.mutate(reqForm);
    }
  };

  const nextReminder = (callLogs as any[]).find((l: any) => l.nextCallDate && isUpcoming(l.nextCallDate));
  const overdueReminders = (callLogs as any[]).filter((l: any) => l.nextCallDate && isPast(l.nextCallDate));

  if (isLoading) return <div className="p-6 text-slate-400">Loading...</div>;
  if (!lead) return <div className="p-6 text-slate-400">Lead not found</div>;

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/leads")} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <p className="text-xs font-mono text-slate-400 mb-0.5">GH-Lead-{String(lead.id).padStart(4, "0")}</p>
          <h1 className="text-xl font-bold text-slate-800">{lead.name}</h1>
          {lead.companyName && <p className="text-sm text-slate-500">{lead.companyName}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleIrrelevantMutation.mutate()}
            disabled={toggleIrrelevantMutation.isPending}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${lead.isIrrelevant ? "bg-red-50 border-red-200 text-red-700 hover:bg-red-100" : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"}`}
            title={lead.isIrrelevant ? "Mark as relevant" : "Mark as irrelevant"}
          >
            <Ban className="w-3.5 h-3.5" />
            {lead.isIrrelevant ? "Irrelevant" : "Mark Irrelevant"}
          </button>
          <Badge className={`text-xs font-medium ${STATUS_COLORS[lead.status] || "bg-slate-100 text-slate-600"}`}>
            {lead.status}
          </Badge>
        </div>
      </div>

      {overdueReminders.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Overdue Call Reminder{overdueReminders.length > 1 ? "s" : ""}</p>
            {overdueReminders.map((r: any) => (
              <p key={r.id} className="text-xs text-red-600 mt-0.5">
                {formatDate(r.nextCallDate)}: {r.nextCallNotes || "Follow-up call"}
              </p>
            ))}
          </div>
        </div>
      )}

      {nextReminder && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-3">
          <Bell className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-700">Next Call Reminder</p>
            <p className="text-xs text-amber-600 mt-0.5">
              {formatDateTime(nextReminder.nextCallDate)}: {nextReminder.nextCallNotes || "Follow-up call"}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm">
        <div className="flex items-center justify-between px-5 py-3 border-b">
          <h2 className="text-sm font-semibold text-slate-700">Lead Information</h2>
          {!editingLead && (
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleEditLead}>
              <Pencil className="w-3 h-3 mr-1" /> Edit
            </Button>
          )}
        </div>
        {editingLead ? (
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Name *</label>
                <Input value={leadForm.name} onChange={(e: any) => setLeadForm({ ...leadForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Company</label>
                <Input value={leadForm.companyName} onChange={(e: any) => setLeadForm({ ...leadForm, companyName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">City</label>
                <Input value={leadForm.city} onChange={(e: any) => setLeadForm({ ...leadForm, city: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Phone *</label>
                <Input value={leadForm.phone} onChange={(e: any) => setLeadForm({ ...leadForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                <Input type="email" value={leadForm.email} onChange={(e: any) => setLeadForm({ ...leadForm, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Status</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={leadForm.status} onChange={(e: any) => setLeadForm({ ...leadForm, status: e.target.value })}>
                  {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Source</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={leadForm.source} onChange={(e: any) => setLeadForm({ ...leadForm, source: e.target.value })}>
                  <option value="">Select Source</option>
                  {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Responsible Person</label>
                <div className="flex gap-1.5">
                  <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={leadForm.responsiblePerson} onChange={(e: any) => setLeadForm({ ...leadForm, responsiblePerson: e.target.value })}>
                    <option value="">Select Person</option>
                    {(responsiblePersons as any[]).map((p: any) => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                  <Button type="button" variant="outline" size="sm" className="h-9 px-2 shrink-0" onClick={() => setShowAddPerson(!showAddPerson)}>
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {showAddPerson && (
                  <div className="flex gap-1.5 mt-2">
                    <Input value={newPersonName} onChange={(e: any) => setNewPersonName(e.target.value)} placeholder="New person name" className="h-8 text-sm" onKeyDown={(e: any) => { if (e.key === "Enter") { e.preventDefault(); if (newPersonName.trim()) addPersonMutation.mutate(newPersonName.trim()); } }} />
                    <Button type="button" size="sm" className="h-8 px-2" disabled={!newPersonName.trim()} onClick={() => addPersonMutation.mutate(newPersonName.trim())}>Add</Button>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Company Complete Address</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20" value={leadForm.companyAddress || ""} onChange={(e: any) => setLeadForm({ ...leadForm, companyAddress: e.target.value })} placeholder="Full office address (carries through to the requirement and proposal)" />
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Initial Requirements</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20" value={leadForm.initialRequirements || ""} onChange={(e: any) => setLeadForm({ ...leadForm, initialRequirements: e.target.value })} placeholder="Initial requirements from this lead..." />
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Note</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-primary/20" value={leadForm.note} onChange={(e: any) => setLeadForm({ ...leadForm, note: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => setEditingLead(false)}>Cancel</Button>
              <Button size="sm" onClick={() => updateLeadMutation.mutate(leadForm)} disabled={updateLeadMutation.isPending}>
                <Save className="w-3.5 h-3.5 mr-1" /> Save
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700">{lead.phone}</span>
              </div>
              {lead.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700">{lead.email}</span>
                </div>
              )}
              {lead.city && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700">{lead.city}</span>
                </div>
              )}
              {lead.source && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-400 text-xs font-medium">Source:</span>
                  <span className="text-slate-700">{lead.source}</span>
                </div>
              )}
              {lead.responsiblePerson && (
                <div className="flex items-center gap-2 text-sm">
                  <UserCheck className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700">{lead.responsiblePerson}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-slate-500 text-xs">Created {formatDate(lead.createdAt)}</span>
              </div>
            </div>
            {lead.companyAddress && (
              <div className="mt-3">
                <span className="text-xs font-medium text-slate-500">Company Complete Address</span>
                <div className="mt-1 p-3 bg-slate-50 rounded-lg text-sm text-slate-700 whitespace-pre-wrap">{lead.companyAddress}</div>
              </div>
            )}
            {lead.initialRequirements && (
              <div className="mt-3">
                <span className="text-xs font-medium text-slate-500">Initial Requirements</span>
                <div className="mt-1 p-3 bg-blue-50 rounded-lg text-sm text-slate-700 whitespace-pre-wrap">{lead.initialRequirements}</div>
              </div>
            )}
            {lead.note && (
              <div className="mt-3">
                <span className="text-xs font-medium text-slate-500">Note</span>
                <div className="mt-1 p-3 bg-slate-50 rounded-lg text-sm text-slate-600 whitespace-pre-wrap">{lead.note}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border shadow-sm">
        <div className="flex border-b">
          <button
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "calls" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            onClick={() => setActiveTab("calls")}
          >
            <PhoneCall className="w-4 h-4 inline mr-1.5 -mt-0.5" />
            Call Logs ({(callLogs as any[]).length})
          </button>
          <button
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "requirements" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            onClick={() => setActiveTab("requirements")}
          >
            <ClipboardList className="w-4 h-4 inline mr-1.5 -mt-0.5" />
            Requirements ({(requirements as any[]).length})
          </button>
        </div>

        {activeTab === "calls" && (
          <div className="p-4">
            <div className="flex justify-end mb-3">
              {!showCallForm && editingCallId === null && (
                <Button size="sm" onClick={() => { setShowCallForm(true); setCallForm({ ...emptyCallForm, callDate: new Date().toISOString().slice(0, 16) }); }}>
                  <Plus className="w-3.5 h-3.5 mr-1" /> Log Call
                </Button>
              )}
            </div>

            {(showCallForm || editingCallId !== null) && (
              <form onSubmit={handleSubmitCall} className="bg-slate-50 rounded-lg border p-4 mb-4">
                <p className="text-sm font-semibold text-slate-700 mb-3">{editingCallId ? "Edit Call Log" : "Log New Call"}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Call Date & Time</label>
                    <Input type="datetime-local" className="h-8 text-xs" value={callForm.callDate} onChange={e => setCallForm({ ...callForm, callDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Duration</label>
                    <Input className="h-8 text-xs" value={callForm.duration} onChange={e => setCallForm({ ...callForm, duration: e.target.value })} placeholder="e.g. 15 min" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Contact Person</label>
                    <Input className="h-8 text-xs" value={callForm.contactPerson} onChange={e => setCallForm({ ...callForm, contactPerson: e.target.value })} placeholder="Who was spoken to" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Called By</label>
                    <Input className="h-8 text-xs" value={callForm.calledBy} onChange={e => setCallForm({ ...callForm, calledBy: e.target.value })} placeholder="Who made the call" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Outcome</label>
                    <select className="w-full h-8 text-xs border rounded-md px-2 bg-white" value={callForm.outcome} onChange={e => setCallForm({ ...callForm, outcome: e.target.value })}>
                      <option value="">Select Outcome</option>
                      {CALL_OUTCOMES.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-3">
                  <label className="block text-xs font-medium text-slate-500 mb-1">Call Notes</label>
                  <textarea className="w-full border rounded-lg px-3 py-2 text-xs min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20" value={callForm.notes} onChange={e => setCallForm({ ...callForm, notes: e.target.value })} placeholder="Details about the call..." />
                </div>
                <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Next Call Reminder</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Next Call Date & Time</label>
                      <Input type="datetime-local" className="h-8 text-xs" value={callForm.nextCallDate} onChange={e => setCallForm({ ...callForm, nextCallDate: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Reminder Notes</label>
                      <Input className="h-8 text-xs" value={callForm.nextCallNotes} onChange={e => setCallForm({ ...callForm, nextCallNotes: e.target.value })} placeholder="What to discuss next" />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-1.5 mt-3">
                  <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setShowCallForm(false); setEditingCallId(null); setCallForm(emptyCallForm); }}>Cancel</Button>
                  <Button type="submit" size="sm" className="text-xs" disabled={createCallMutation.isPending || updateCallMutation.isPending}>
                    {editingCallId ? "Update" : "Save Call Log"}
                  </Button>
                </div>
              </form>
            )}

            {(callLogs as any[]).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No call logs yet. Click "Log Call" to record your first call.</p>
            ) : (
              <div className="space-y-3">
                {(callLogs as any[]).map((log: any) => (
                  <div key={log.id} className="bg-slate-50/80 rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                          <PhoneCall className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-slate-800">{formatDateTime(log.callDate)}</p>
                            {log.duration && <Badge variant="outline" className="text-[10px]"><Clock className="w-2.5 h-2.5 mr-0.5" />{log.duration}</Badge>}
                            {log.outcome && (
                              <Badge className={`text-[10px] ${log.outcome === "Interested" || log.outcome === "Meeting Scheduled" ? "bg-green-100 text-green-700" : log.outcome === "Not Interested" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                                {log.outcome}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                            {log.contactPerson && <span className="flex items-center gap-1"><User className="w-3 h-3" />{log.contactPerson}</span>}
                            {log.calledBy && <span>Called by: {log.calledBy}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button onClick={() => handleEditCall(log)} className="p-1.5 rounded hover:bg-slate-200 text-slate-500 hover:text-blue-600"><Pencil className="w-3.5 h-3.5" /></button>
                        {deleteCallConfirm === log.id ? (
                          <div className="flex gap-0.5">
                            <button onClick={() => deleteCallMutation.mutate(log.id)} className="px-2 py-1 text-[10px] bg-red-500 text-white rounded">Yes</button>
                            <button onClick={() => setDeleteCallConfirm(null)} className="px-2 py-1 text-[10px] bg-slate-200 rounded">No</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteCallConfirm(log.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </div>
                    {log.notes && <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap pl-12">{log.notes}</p>}
                    {log.nextCallDate && (
                      <div className={`mt-2 pl-12 p-2 rounded-lg text-xs flex items-center gap-1.5 ${isPast(log.nextCallDate) ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
                        <Bell className="w-3.5 h-3.5" />
                        <span className="font-medium">Next call: {formatDateTime(log.nextCallDate)}</span>
                        {log.nextCallNotes && <span className="text-slate-500">— {log.nextCallNotes}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "requirements" && (
          <div className="p-4">
            <div className="flex justify-end mb-3">
              {!showReqForm && editingReqId === null && (
                <Button size="sm" onClick={() => { setShowReqForm(true); setReqForm(emptyReqForm); }}>
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Requirement
                </Button>
              )}
            </div>

            {(showReqForm || editingReqId !== null) && (
              <form onSubmit={handleSubmitReq} className="bg-slate-50 rounded-lg border p-4 mb-4">
                <p className="text-sm font-semibold text-slate-700 mb-3">{editingReqId ? "Edit Requirement" : "Add Requirement"}</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Required Staff</label>
                    <Input className="h-8 text-xs" value={reqForm.requiredStaff} onChange={e => setReqForm({ ...reqForm, requiredStaff: e.target.value })} placeholder="e.g. Software Engineers" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Number of Staff</label>
                    <Input type="number" className="h-8 text-xs" value={reqForm.numberOfStaff} onChange={e => setReqForm({ ...reqForm, numberOfStaff: e.target.value })} placeholder="e.g. 5" min="0" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Urgency</label>
                    <select className="w-full h-8 text-xs border rounded-md px-2 bg-white" value={reqForm.urgency} onChange={e => setReqForm({ ...reqForm, urgency: e.target.value })}>
                      <option value="">Select</option>
                      {URGENCY_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Type of Job</label>
                    <select className="w-full h-8 text-xs border rounded-md px-2 bg-white" value={reqForm.typeOfJob} onChange={e => setReqForm({ ...reqForm, typeOfJob: e.target.value })}>
                      <option value="">Select</option>
                      {JOB_TYPE_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Location (if onsite)</label>
                    <Input className="h-8 text-xs" value={reqForm.location} onChange={e => setReqForm({ ...reqForm, location: e.target.value })} placeholder="e.g. Karachi" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">Package Preferences</label>
                    <Input className="h-8 text-xs" value={reqForm.packagePreferences} onChange={e => setReqForm({ ...reqForm, packagePreferences: e.target.value })} placeholder="e.g. 50k-80k PKR" />
                  </div>
                </div>
                <div className="flex justify-end gap-1.5 mt-3">
                  <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setShowReqForm(false); setEditingReqId(null); setReqForm(emptyReqForm); }}>Cancel</Button>
                  <Button type="submit" size="sm" className="text-xs" disabled={createReqMutation.isPending || updateReqMutation.isPending}>
                    {editingReqId ? "Update" : "Add"}
                  </Button>
                </div>
              </form>
            )}

            {(requirements as any[]).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No requirements collected yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-xs">
                  <thead>
                    <tr className="border-b bg-slate-50/80">
                      <th className="text-left font-semibold text-slate-500 px-3 py-2 w-10">Sr</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2">Required Staff</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2 w-16">No.</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2">Urgency</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2">Type of Job</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2">Location</th>
                      <th className="text-left font-semibold text-slate-500 px-3 py-2">Package</th>
                      <th className="text-center font-semibold text-slate-500 px-3 py-2 w-20">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(requirements as any[]).map((req: any) => (
                      <tr key={req.id} className="hover:bg-white/50">
                        <td className="px-3 py-2 text-slate-500 font-medium">{req.srNo}</td>
                        <td className="px-3 py-2 text-slate-700">{req.requiredStaff || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{req.numberOfStaff ?? "—"}</td>
                        <td className="px-3 py-2">
                          {req.urgency ? (
                            <Badge className={`text-[10px] ${req.urgency === "Urgent" ? "bg-red-100 text-red-700" : req.urgency === "High" ? "bg-orange-100 text-orange-700" : req.urgency === "Medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                              {req.urgency}
                            </Badge>
                          ) : "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-700">{req.typeOfJob || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{req.location || "—"}</td>
                        <td className="px-3 py-2 text-slate-600">{req.packagePreferences || "—"}</td>
                        <td className="px-3 py-2 text-center">
                          <div className="flex items-center justify-center gap-0.5">
                            <button onClick={() => handleEditReq(req)} className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-blue-600"><Pencil className="w-3 h-3" /></button>
                            {deleteReqConfirm === req.id ? (
                              <div className="flex gap-0.5">
                                <button onClick={() => deleteReqMutation.mutate(req.id)} className="px-1.5 py-0.5 text-[10px] bg-red-500 text-white rounded">Yes</button>
                                <button onClick={() => setDeleteReqConfirm(null)} className="px-1.5 py-0.5 text-[10px] bg-slate-200 rounded">No</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteReqConfirm(req.id)} className="p-1 rounded hover:bg-red-50 text-slate-500 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
