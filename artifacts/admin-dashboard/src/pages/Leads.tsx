import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Search, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Filter,
  Users, UserPlus, Building2, Phone, Mail, MapPin, FileText, MoreHorizontal,
  ArrowUpDown, Target, TrendingUp, Upload, UserCheck,
} from "lucide-react";

const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const LEAD_SOURCES = [
  "Website", "Referral", "LinkedIn", "Facebook", "Instagram", "Twitter/X", "TikTok", "WhatsApp", "YouTube",
  "Cold Call", "Email Campaign", "Job Portal", "Walk-in", "Other",
];

const STATUS_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-yellow-100 text-yellow-700",
  Qualified: "bg-indigo-100 text-indigo-700",
  Proposal: "bg-purple-100 text-purple-700",
  Negotiation: "bg-orange-100 text-orange-700",
  Won: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

const emptyForm = {
  name: "", companyName: "", city: "", phone: "", email: "",
  status: "New", source: "", note: "", requiredStaff: "", numberOfStaff: "",
  responsiblePerson: "",
};

export default function Leads() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ status: "all", source: "all" });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [expandedNote, setExpandedNote] = useState<number | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [showAddPerson, setShowAddPerson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const params: Record<string, string> = { page: String(page), limit: "20", search };
  if (filters.status !== "all") params.status = filters.status;
  if (filters.source !== "all") params.source = filters.source;

  const { data, isLoading } = useQuery({
    queryKey: ["leads", page, search, filters],
    queryFn: () => api.getLeads(params),
  });

  const { data: responsiblePersons = [] } = useQuery({
    queryKey: ["responsiblePersons"],
    queryFn: () => api.getResponsiblePersons(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createLead(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); toast({ title: "Lead created" }); resetForm(); },
    onError: () => toast({ title: "Failed to create lead", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateLead(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); toast({ title: "Lead updated" }); resetForm(); },
    onError: () => toast({ title: "Failed to update lead", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteLead(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["leads"] }); toast({ title: "Lead deleted" }); setDeleteConfirm(null); },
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
      toast({ title: `Imported ${result.imported} leads (${result.skipped} skipped)` });
      setShowImport(false);
    },
    onError: (err: any) => toast({ title: err.message || "Import failed", variant: "destructive" }),
  });

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false); setShowAddPerson(false); };

  const handleEdit = (lead: any) => {
    setEditingId(lead.id);
    setForm({
      name: lead.name || "",
      companyName: lead.companyName || "",
      city: lead.city || "",
      phone: lead.phone || "",
      email: lead.email || "",
      status: lead.status || "New",
      source: lead.source || "",
      note: lead.note || "",
      requiredStaff: lead.requiredStaff || "",
      numberOfStaff: lead.numberOfStaff != null ? String(lead.numberOfStaff) : "",
      responsiblePerson: lead.responsiblePerson || "",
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

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Leads</h1>
          <p className="text-sm text-slate-500">{data?.total ?? 0} total leads</p>
        </div>
        <div className="flex gap-2">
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
            Upload an Excel file (.xlsx, .xls) with columns: Name, Company Name, City, Phone, Email, Status, Source, Note, Required Staff, Number of Staff, Responsible Person.
            The system will auto-detect column headers. Name and Phone are required for each row.
          </p>
          <div className="flex gap-2 items-center">
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
            <Button size="sm" onClick={() => fileInputRef.current?.click()} disabled={importMutation.isPending}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              {importMutation.isPending ? "Importing..." : "Choose File"}
            </Button>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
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
              onClick={() => { setFilters(f => ({ ...f, status: f.status === s ? "all" : s })); setPage(1); }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-slate-800 leading-tight">{stats.statusCounts?.[s] || 0}</p>
                <p className="text-[11px] text-slate-500 font-medium">{s}</p>
              </div>
            </div>
          ))}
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
              <Button variant="ghost" size="sm" onClick={() => { setFilters({ status: "all", source: "all" }); setPage(1); }}>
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
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Required Staff</label>
                <Input value={form.requiredStaff} onChange={e => setForm({ ...form, requiredStaff: e.target.value })} placeholder="e.g. Software Engineers" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Number of Staff</label>
                <Input type="number" value={form.numberOfStaff} onChange={e => setForm({ ...form, numberOfStaff: e.target.value })} placeholder="e.g. 5" min="0" />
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

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="border-b bg-slate-50/80">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Name</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Company</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">City</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Phone</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Email</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Source</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Staff</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Responsible</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Note</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={11} className="text-center py-12 text-slate-400">Loading...</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-12 text-slate-400">No leads found</td></tr>
              ) : leads.map((lead: any) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{lead.name}</td>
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
                    {lead.requiredStaff ? (
                      <div>
                        <span className="text-xs text-slate-500">{lead.requiredStaff}</span>
                        {lead.numberOfStaff != null && <span className="text-xs font-semibold text-slate-700 ml-1">({lead.numberOfStaff})</span>}
                      </div>
                    ) : lead.numberOfStaff != null ? (
                      <span className="text-xs font-semibold text-slate-700">{lead.numberOfStaff}</span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {lead.responsiblePerson ? (
                      <Badge variant="outline" className="text-[11px] font-medium">
                        <UserCheck className="w-3 h-3 mr-1" />{lead.responsiblePerson}
                      </Badge>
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
              ))}
            </tbody>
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
    </div>
  );
}
