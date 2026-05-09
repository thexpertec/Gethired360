import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Search, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Filter,
  Target, Upload, UserCheck, ChevronDown, ChevronUp, ClipboardList, Download, Ban,
  LayoutList, Columns, Phone, Mail, MapPin, Building2, Calendar, ArrowRight,
} from "lucide-react";

const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const LEAD_SOURCES = [
  "Website", "Referral", "LinkedIn", "Facebook", "Instagram", "Twitter/X", "TikTok", "WhatsApp", "YouTube",
  "Cold Call", "Email Campaign", "Job Portal", "Walk-in", "Signed Up", "Other",
];
const URGENCY_OPTIONS = ["Low", "Medium", "High", "Urgent"];
const JOB_TYPE_OPTIONS = ["Onsite", "Remote", "Hybrid", "Contract", "Part-time", "Full-time"];

const STATUS_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-yellow-100 text-yellow-700",
  Qualified: "bg-indigo-100 text-indigo-700",
  Proposal: "bg-purple-100 text-purple-700",
  Negotiation: "bg-orange-100 text-orange-700",
  Won: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

const COLUMN_COLORS: Record<string, { header: string; border: string; dot: string }> = {
  New: { header: "bg-blue-50 border-blue-200", border: "border-blue-200", dot: "bg-blue-500" },
  Contacted: { header: "bg-yellow-50 border-yellow-200", border: "border-yellow-200", dot: "bg-yellow-500" },
  Qualified: { header: "bg-indigo-50 border-indigo-200", border: "border-indigo-200", dot: "bg-indigo-500" },
  Proposal: { header: "bg-purple-50 border-purple-200", border: "border-purple-200", dot: "bg-purple-500" },
  Negotiation: { header: "bg-orange-50 border-orange-200", border: "border-orange-200", dot: "bg-orange-500" },
  Won: { header: "bg-green-50 border-green-200", border: "border-green-200", dot: "bg-green-500" },
  Lost: { header: "bg-red-50 border-red-200", border: "border-red-200", dot: "bg-red-500" },
};

const emptyForm = {
  name: "", companyName: "", companyAddress: "", city: "", phone: "", email: "",
  status: "New", source: "", note: "", responsiblePerson: "", initialRequirements: "",
};

const emptyReqForm = {
  requiredStaff: "", numberOfStaff: "", urgency: "", typeOfJob: "", location: "", packagePreferences: "",
};

function RequirementsPanel({ leadId }: { leadId: number }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingReqId, setEditingReqId] = useState<number | null>(null);
  const [reqForm, setReqForm] = useState(emptyReqForm);
  const [deleteReqConfirm, setDeleteReqConfirm] = useState<number | null>(null);

  const { data: requirements = [], isLoading } = useQuery({
    queryKey: ["leadRequirements", leadId],
    queryFn: () => api.getLeadRequirements(leadId),
  });

  const createReqMutation = useMutation({
    mutationFn: (data: any) => api.createLeadRequirement(leadId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadRequirements", leadId] });
      toast({ title: "Requirement added" });
      setReqForm(emptyReqForm);
      setShowAddForm(false);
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
    onError: () => toast({ title: "Failed to delete requirement", variant: "destructive" }),
  });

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
    setShowAddForm(false);
  };

  const handleSubmitReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReqId) {
      updateReqMutation.mutate({ reqId: editingReqId, data: reqForm });
    } else {
      createReqMutation.mutate(reqForm);
    }
  };

  const cancelReqForm = () => {
    setReqForm(emptyReqForm);
    setEditingReqId(null);
    setShowAddForm(false);
  };

  const isFormOpen = showAddForm || editingReqId !== null;

  return (
    <div className="bg-slate-50/70 px-4 py-3 border-t">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
          <ClipboardList className="w-3.5 h-3.5" /> Requirements ({(requirements as any[]).length})
        </h4>
        {!isFormOpen && (
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setShowAddForm(true); setEditingReqId(null); setReqForm(emptyReqForm); }}>
            <Plus className="w-3 h-3 mr-1" /> Add Row
          </Button>
        )}
      </div>

      {(requirements as any[]).length > 0 && (
        <div className="overflow-x-auto mb-2">
          <table className="w-full min-w-[700px] text-xs">
            <thead>
              <tr className="border-b bg-white/60">
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5 w-10">Sr</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5">Required Staff</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5 w-16">No.</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5">Urgency</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5">Type of Job</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5">Location</th>
                <th className="text-left font-semibold text-slate-500 px-2 py-1.5">Package Preferences</th>
                <th className="text-center font-semibold text-slate-500 px-2 py-1.5 w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(requirements as any[]).map((req: any) => (
                <tr key={req.id} className="hover:bg-white/50">
                  <td className="px-2 py-1.5 text-slate-500 font-medium">{req.srNo}</td>
                  <td className="px-2 py-1.5 text-slate-700">{req.requiredStaff || "—"}</td>
                  <td className="px-2 py-1.5 text-slate-700">{req.numberOfStaff ?? "—"}</td>
                  <td className="px-2 py-1.5">
                    {req.urgency ? (
                      <Badge className={`text-[10px] ${req.urgency === "Urgent" ? "bg-red-100 text-red-700" : req.urgency === "High" ? "bg-orange-100 text-orange-700" : req.urgency === "Medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                        {req.urgency}
                      </Badge>
                    ) : "—"}
                  </td>
                  <td className="px-2 py-1.5 text-slate-700">{req.typeOfJob || "—"}</td>
                  <td className="px-2 py-1.5 text-slate-700">{req.location || "—"}</td>
                  <td className="px-2 py-1.5 text-slate-600 max-w-[150px] truncate" title={req.packagePreferences || ""}>{req.packagePreferences || "—"}</td>
                  <td className="px-2 py-1.5 text-center">
                    <div className="flex items-center justify-center gap-0.5">
                      <button onClick={() => handleEditReq(req)} className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-blue-600" title="Edit">
                        <Pencil className="w-3 h-3" />
                      </button>
                      {deleteReqConfirm === req.id ? (
                        <div className="flex items-center gap-0.5">
                          <button onClick={() => deleteReqMutation.mutate(req.id)} className="px-1.5 py-0.5 text-[10px] bg-red-500 text-white rounded">Yes</button>
                          <button onClick={() => setDeleteReqConfirm(null)} className="px-1.5 py-0.5 text-[10px] bg-slate-200 rounded">No</button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteReqConfirm(req.id)} className="p-1 rounded hover:bg-red-50 text-slate-500 hover:text-red-600" title="Delete">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isLoading && <p className="text-xs text-slate-400 py-2">Loading requirements...</p>}

      {isFormOpen && (
        <form onSubmit={handleSubmitReq} className="bg-white rounded-lg border p-3 mt-2">
          <p className="text-xs font-semibold text-slate-700 mb-2">{editingReqId ? "Edit Requirement" : "Add Requirement"}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Required Staff</label>
              <Input className="h-7 text-xs" value={reqForm.requiredStaff} onChange={e => setReqForm({ ...reqForm, requiredStaff: e.target.value })} placeholder="e.g. Software Engineers" />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Number of Staff</label>
              <Input type="number" className="h-7 text-xs" value={reqForm.numberOfStaff} onChange={e => setReqForm({ ...reqForm, numberOfStaff: e.target.value })} placeholder="e.g. 5" min="0" />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Urgency</label>
              <select className="w-full h-7 text-xs border rounded-md px-2 bg-white" value={reqForm.urgency} onChange={e => setReqForm({ ...reqForm, urgency: e.target.value })}>
                <option value="">Select</option>
                {URGENCY_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Type of Job</label>
              <select className="w-full h-7 text-xs border rounded-md px-2 bg-white" value={reqForm.typeOfJob} onChange={e => setReqForm({ ...reqForm, typeOfJob: e.target.value })}>
                <option value="">Select</option>
                {JOB_TYPE_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Location (if onsite)</label>
              <Input className="h-7 text-xs" value={reqForm.location} onChange={e => setReqForm({ ...reqForm, location: e.target.value })} placeholder="e.g. Karachi" />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">Package Preferences</label>
              <Input className="h-7 text-xs" value={reqForm.packagePreferences} onChange={e => setReqForm({ ...reqForm, packagePreferences: e.target.value })} placeholder="e.g. 50k-80k PKR" />
            </div>
          </div>
          <div className="flex justify-end gap-1.5 mt-2">
            <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={cancelReqForm}>Cancel</Button>
            <Button type="submit" size="sm" className="h-7 text-xs" disabled={createReqMutation.isPending || updateReqMutation.isPending}>
              {editingReqId ? "Update" : "Add"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function Leads() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ status: "all", source: "all", irrelevant: "" });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [expandedNote, setExpandedNote] = useState<number | null>(null);
  const [expandedReqs, setExpandedReqs] = useState<number | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [kanbanStatusMenu, setKanbanStatusMenu] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const params: Record<string, string> = { page: String(page), limit: "20", search };
  if (filters.status !== "all") params.status = filters.status;
  if (filters.source !== "all") params.source = filters.source;
  if (filters.irrelevant) params.irrelevant = filters.irrelevant;

  const { data, isLoading } = useQuery({
    queryKey: ["leads", page, search, filters],
    queryFn: () => api.getLeads(params),
  });

  const kanbanParams: Record<string, string> = { page: "1", limit: "500", search };
  if (filters.source !== "all") kanbanParams.source = filters.source;
  if (filters.irrelevant) kanbanParams.irrelevant = filters.irrelevant;

  const { data: kanbanData, isLoading: kanbanLoading } = useQuery({
    queryKey: ["leads-kanban", search, filters.source, filters.irrelevant],
    queryFn: () => api.getLeads(kanbanParams),
    enabled: viewMode === "kanban",
  });

  const { data: responsiblePersons = [] } = useQuery({
    queryKey: ["responsiblePersons"],
    queryFn: () => api.getResponsiblePersons(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createLead(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); queryClient.invalidateQueries({ queryKey: ["leads-kanban"] }); toast({ title: "Lead created" }); resetForm(); },
    onError: () => toast({ title: "Failed to create lead", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateLead(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); queryClient.invalidateQueries({ queryKey: ["leads-kanban"] }); toast({ title: "Lead updated" }); resetForm(); },
    onError: () => toast({ title: "Failed to update lead", variant: "destructive" }),
  });

  const quickStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateLead(id, { status }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); queryClient.invalidateQueries({ queryKey: ["leads-kanban"] }); setKanbanStatusMenu(null); },
    onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteLead(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); queryClient.invalidateQueries({ queryKey: ["leads-kanban"] }); toast({ title: "Lead deleted" }); setDeleteConfirm(null); },
    onError: () => toast({ title: "Failed to delete lead", variant: "destructive" }),
  });

  const addPersonMutation = useMutation({
    mutationFn: (name: string) => api.createResponsiblePerson(name),
    onSuccess: (person: any) => {
      queryClient.invalidateQueries({ queryKey: ["responsiblePersons"] });
      setForm(f => ({ ...f, responsiblePerson: person.name }));
      setNewPersonName("");
      setShowAddPerson(false);
      toast({ title: "Person added" });
    },
    onError: () => toast({ title: "Failed to add person", variant: "destructive" }),
  });

  const importMutation = useMutation({
    mutationFn: (file: File) => api.importLeads(file),
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["leads-kanban"] });
      toast({ title: `Imported ${result.imported} leads (${result.skipped} skipped)` });
      setShowImport(false);
    },
    onError: (err: any) => toast({ title: err.message || "Import failed", variant: "destructive" }),
  });

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false); setShowAddPerson(false); };

  const downloadTemplate = () => {
    const headers = ["Name", "Company Name", "City", "Phone", "Email", "Status", "Source", "Note", "Responsible Person", "Initial Requirements"];
    const sampleRow = ["John Doe", "Acme Corp", "Karachi", "03001234567", "john@example.com", "New", "LinkedIn", "Sample note", "Ahmed Khan", "Need 5 React developers"];
    const csv = [headers.join(","), sampleRow.join(",")].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEdit = (lead: any) => {
    setEditingId(lead.id);
    setForm({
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
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return toast({ title: "Name is required", variant: "destructive" });
    if (!form.phone) return toast({ title: "Phone number is required", variant: "destructive" });
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importMutation.mutate(file);
    e.target.value = "";
  };

  const leads = data?.leads || [];
  const stats = data?.stats;
  const totalPages = data?.totalPages || 1;

  const kanbanLeads: any[] = kanbanData?.leads || [];
  const kanbanByStatus: Record<string, any[]> = {};
  LEAD_STATUSES.forEach(s => { kanbanByStatus[s] = []; });
  kanbanLeads.forEach(l => {
    if (kanbanByStatus[l.status]) kanbanByStatus[l.status].push(l);
    else kanbanByStatus["New"]?.push(l);
  });

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Leads</h1>
          <p className="text-sm text-slate-500">{data?.total ?? 0} total leads</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex items-center border rounded-lg overflow-hidden bg-white">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${viewMode === "list" ? "bg-primary text-white" : "text-slate-500 hover:bg-slate-50"}`}
              title="List view"
            >
              <LayoutList className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${viewMode === "kanban" ? "bg-primary text-white" : "text-slate-500 hover:bg-slate-50"}`}
              title="Kanban board"
            >
              <Columns className="w-4 h-4" />
              <span className="hidden sm:inline">Pipeline</span>
            </button>
          </div>
          <Button variant="outline" onClick={() => setShowImport(!showImport)}>
            <Upload className="w-4 h-4 mr-1.5" /> Import Excel
          </Button>
          <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-1.5" /> Add Lead
          </Button>
        </div>
      </div>

      {showImport && (
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-blue-800">Import Leads from Excel</h3>
            <button onClick={() => setShowImport(false)} className="text-blue-400 hover:text-blue-600"><X className="w-4 h-4" /></button>
          </div>
          <p className="text-xs text-blue-600 mb-3">
            Upload an Excel file (.xlsx, .xls) with columns: Name, Company Name, City, Phone, Email, Status, Source, Note, Responsible Person.
            The system will auto-detect column headers. Name and Phone are required for each row.
          </p>
          <div className="flex gap-2 items-center">
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
            <Button size="sm" variant="outline" onClick={downloadTemplate}>
              <Download className="w-3.5 h-3.5 mr-1.5" /> Download Template
            </Button>
            <Button size="sm" onClick={() => fileInputRef.current?.click()} disabled={importMutation.isPending}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              {importMutation.isPending ? "Importing..." : "Upload File"}
            </Button>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-3">
          <div className="bg-slate-50 rounded-xl border p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
              <Target className="w-4.5 h-4.5 text-slate-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800 leading-tight">{stats.total}</p>
              <p className="text-[11px] text-slate-500 font-medium">Total</p>
            </div>
          </div>
          {LEAD_STATUSES.map(s => (
            <div
              key={s}
              className={`rounded-xl border p-3 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow ${filters.status === s ? "ring-2 ring-primary/30" : ""}`}
              onClick={() => { setFilters(f => ({ ...f, status: f.status === s ? "all" : s, irrelevant: "" })); setPage(1); }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-slate-800 leading-tight">{stats.statusCounts?.[s] || 0}</p>
                <p className="text-[11px] text-slate-500 font-medium">{s}</p>
              </div>
            </div>
          ))}
          <div
            className={`rounded-xl border p-3 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow ${filters.irrelevant === "true" ? "ring-2 ring-red-300 bg-red-50" : ""}`}
            onClick={() => { setFilters(f => ({ ...f, irrelevant: f.irrelevant === "true" ? "" : "true", status: "all" })); setPage(1); }}
          >
            <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
              <Ban className="w-4 h-4 text-red-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-lg font-bold text-red-600 leading-tight">{stats.irrelevantCount || 0}</p>
              <p className="text-[11px] text-red-500 font-medium">Irrelevant</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search name, company, email, phone, city..." className="pl-9 w-full h-10" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="h-10">
          <Filter className="w-4 h-4 mr-1.5" /> Filters
        </Button>
      </div>

      {showFilters && (
        <div className="bg-slate-50/80 rounded-xl border p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Status</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.status} onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1); }}>
                <option value="all">All Statuses</option>
                {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Source</label>
              <select className="w-full h-8 text-sm border rounded-md px-2 bg-white" value={filters.source} onChange={e => { setFilters(f => ({ ...f, source: e.target.value })); setPage(1); }}>
                <option value="all">All Sources</option>
                {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="ghost" size="sm" onClick={() => { setFilters({ status: "all", source: "all", irrelevant: "" }); setPage(1); }}>
                <X className="w-3 h-3 mr-1" /> Clear
              </Button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl border shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">{editingId ? "Edit Lead" : "Add New Lead"}</h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Name *</label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Contact name" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Company Name</label>
                <Input value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Company" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">City</label>
                <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="City" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Phone *</label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Status</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Source</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                  <option value="">Select Source</option>
                  {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Responsible Person</label>
                <div className="flex gap-1.5">
                  <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={form.responsiblePerson} onChange={e => setForm({ ...form, responsiblePerson: e.target.value })}>
                    <option value="">Select Person</option>
                    {(responsiblePersons as any[]).map((p: any) => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                  <Button type="button" variant="outline" size="sm" className="h-9 px-2 shrink-0" onClick={() => setShowAddPerson(!showAddPerson)} title="Add new person">
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {showAddPerson && (
                  <div className="flex gap-1.5 mt-2">
                    <Input value={newPersonName} onChange={e => setNewPersonName(e.target.value)} placeholder="New person name" className="h-8 text-sm" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (newPersonName.trim()) addPersonMutation.mutate(newPersonName.trim()); } }} />
                    <Button type="button" size="sm" className="h-8 px-2" disabled={!newPersonName.trim() || addPersonMutation.isPending} onClick={() => addPersonMutation.mutate(newPersonName.trim())}>
                      Add
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Company Complete Address</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30" value={form.companyAddress} onChange={e => setForm({ ...form, companyAddress: e.target.value })} placeholder="Full office address (carries through to the requirement and proposal)" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Initial Requirements</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30" value={form.initialRequirements} onChange={e => setForm({ ...form, initialRequirements: e.target.value })} placeholder="Initial requirements from this lead..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Note</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Additional notes about this lead..." />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Update Lead" : "Create Lead"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ── KANBAN BOARD ── */}
      {viewMode === "kanban" && (
        <div className="overflow-x-auto pb-4">
          {kanbanLoading ? (
            <div className="text-center py-16 text-slate-400">Loading pipeline...</div>
          ) : (
            <div className="flex gap-4 min-w-max">
              {LEAD_STATUSES.map(status => {
                const col = COLUMN_COLORS[status];
                const colLeads = kanbanByStatus[status] || [];
                return (
                  <div key={status} className={`flex flex-col w-72 rounded-xl border ${col.border} bg-white/80 shadow-sm overflow-hidden`}>
                    {/* Column header */}
                    <div className={`px-4 py-3 ${col.header} border-b ${col.border}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                          <span className="text-sm font-semibold text-slate-700">{status}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-500 bg-white/70 rounded-full px-2 py-0.5 border">{colLeads.length}</span>
                      </div>
                    </div>
                    {/* Cards */}
                    <div className="flex-1 overflow-y-auto max-h-[calc(100vh-340px)] space-y-2.5 p-3">
                      {colLeads.length === 0 ? (
                        <p className="text-center text-xs text-slate-300 py-6">No leads</p>
                      ) : colLeads.map((lead: any) => (
                        <div
                          key={lead.id}
                          className={`bg-white rounded-lg border shadow-sm p-3 hover:shadow-md transition-shadow cursor-pointer group ${lead.isIrrelevant ? "border-red-200 bg-red-50/50" : "border-slate-200"}`}
                          onClick={() => navigate(`/leads/${lead.id}`)}
                        >
                          {/* Card header */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] font-mono text-slate-400 mb-0.5">GH-Lead-{String(lead.id).padStart(4, "0")}</p>
                              <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-primary transition-colors">{lead.name}</p>
                            </div>
                            {lead.isIrrelevant && (
                              <Ban className="w-3.5 h-3.5 text-red-400 shrink-0 mt-1" title="Irrelevant" />
                            )}
                          </div>

                          {/* Card details */}
                          <div className="space-y-1.5 mb-3">
                            {lead.companyName && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">{lead.companyName}</span>
                              </div>
                            )}
                            {lead.city && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">{lead.city}</span>
                              </div>
                            )}
                            {lead.phone && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{lead.phone}</span>
                              </div>
                            )}
                            {lead.email && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">{lead.email}</span>
                              </div>
                            )}
                          </div>

                          {/* Card footer */}
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center gap-1.5 min-w-0">
                              {lead.responsiblePerson ? (
                                <div className="flex items-center gap-1 text-[10px] text-slate-500 truncate">
                                  <UserCheck className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="truncate">{lead.responsiblePerson}</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
                                </div>
                              )}
                            </div>
                            {/* Move to next status */}
                            <div className="relative">
                              <button
                                className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-primary border border-slate-200 rounded px-1.5 py-0.5 hover:border-primary/40 transition-colors"
                                onClick={e => { e.stopPropagation(); setKanbanStatusMenu(kanbanStatusMenu === lead.id ? null : lead.id); }}
                                title="Change status"
                              >
                                <ArrowRight className="w-3 h-3" /> Move
                              </button>
                              {kanbanStatusMenu === lead.id && (
                                <div className="absolute right-0 bottom-full mb-1 z-20 bg-white border rounded-lg shadow-lg py-1 min-w-[120px]">
                                  {LEAD_STATUSES.filter(s => s !== lead.status).map(s => (
                                    <button
                                      key={s}
                                      className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                      onClick={() => quickStatusMutation.mutate({ id: lead.id, status: s })}
                                    >
                                      <span className={`w-1.5 h-1.5 rounded-full ${COLUMN_COLORS[s]?.dot}`} />
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── LIST VIEW ── */}
      {viewMode === "list" && (
        <>
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px]">
                <thead>
                  <tr className="border-b bg-slate-50/80">
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 w-8"></th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Lead ID</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Name</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Company</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">City</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Phone</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Email</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Source</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Responsible</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Init. Requirements</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Note</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Date & Time</th>
                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
                  </tr>
                </thead>
                {isLoading ? (
                  <tbody><tr><td colSpan={14} className="text-center py-12 text-slate-400">Loading...</td></tr></tbody>
                ) : leads.length === 0 ? (
                  <tbody><tr><td colSpan={14} className="text-center py-12 text-slate-400">No leads found</td></tr></tbody>
                ) : leads.map((lead: any) => (
                  <tbody key={lead.id} className="divide-y">
                    <tr className={`transition-colors border-b ${lead.isIrrelevant ? "bg-red-50 hover:bg-red-100/70" : "hover:bg-slate-50/50"}`}>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setExpandedReqs(expandedReqs === lead.id ? null : lead.id)}
                            className="p-0.5 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                            title="Toggle requirements"
                          >
                            {expandedReqs === lead.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">GH-Lead-{String(lead.id).padStart(4, "0")}</td>
                        <td className="px-4 py-3 text-sm font-medium text-primary hover:underline cursor-pointer" onClick={() => navigate(`/leads/${lead.id}`)}>{lead.name}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{lead.companyName || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{lead.city || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{lead.phone || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{lead.email || "—"}</td>
                        <td className="px-4 py-3">
                          <Badge className={`text-[11px] font-medium ${STATUS_COLORS[lead.status] || "bg-slate-100 text-slate-600"}`}>
                            {lead.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{lead.source || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {lead.responsiblePerson ? (
                            <Badge variant="outline" className="text-[11px] font-medium">
                              <UserCheck className="w-3 h-3 mr-1" />{lead.responsiblePerson}
                            </Badge>
                          ) : "—"}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 max-w-[180px]">
                          {lead.initialRequirements ? (
                            <span className="line-clamp-2">{lead.initialRequirements}</span>
                          ) : "—"}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 max-w-[180px]">
                          {lead.note ? (
                            <div>
                              <span className="line-clamp-1 cursor-pointer" onClick={() => setExpandedNote(expandedNote === lead.id ? null : lead.id)}>
                                {lead.note}
                              </span>
                              {expandedNote === lead.id && (
                                <div className="mt-1 p-2 bg-slate-50 rounded text-xs text-slate-600 whitespace-pre-wrap">{lead.note}</div>
                              )}
                            </div>
                          ) : "—"}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {lead.createdAt ? (
                            <div className="text-xs text-slate-600">
                              <div>{new Date(lead.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
                              <div className="text-slate-400">{new Date(lead.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
                            </div>
                          ) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => handleEdit(lead)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors" title="Edit">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {deleteConfirm === lead.id ? (
                              <div className="flex items-center gap-1">
                                <button onClick={() => deleteMutation.mutate(lead.id)} className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600">Yes</button>
                                <button onClick={() => setDeleteConfirm(null)} className="px-2 py-1 text-xs bg-slate-200 rounded hover:bg-slate-300">No</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteConfirm(lead.id)} className="p-1.5 rounded-md hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors" title="Delete">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedReqs === lead.id && (
                        <tr>
                          <td colSpan={11} className="p-0">
                            <RequirementsPanel leadId={lead.id} />
                          </td>
                        </tr>
                      )}
                  </tbody>
                ))}
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {page} of {totalPages} ({data?.total} leads)</p>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
