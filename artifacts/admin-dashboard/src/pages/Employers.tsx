import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, Plus, Search, Mail, Phone, Globe, MapPin, Users,
  Pencil, Trash2, X, Loader2, ExternalLink, Briefcase, ChevronLeft, ChevronRight,
  LogIn, KeyRound, Eye, EyeOff, MoreHorizontal,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const INDUSTRIES = [
  "Accounting & Auditing",
  "Advertising & Marketing",
  "Aerospace & Defense",
  "Agriculture & Farming",
  "Architecture & Planning",
  "Automotive",
  "Aviation & Airlines",
  "Banking & Financial Services",
  "Biotechnology",
  "Broadcasting & Media",
  "Business Consulting",
  "Chemicals & Petrochemicals",
  "Civil Engineering",
  "Cloud Computing",
  "Construction & Infrastructure",
  "Consumer Goods & FMCG",
  "Cybersecurity",
  "Data Analytics & AI",
  "E-Commerce",
  "Education & Training",
  "Electrical & Electronics",
  "Energy & Utilities",
  "Entertainment & Gaming",
  "Environmental Services",
  "Event Management",
  "Fashion & Apparel",
  "Film & Production",
  "Fintech",
  "Food & Beverage",
  "Freight & Shipping",
  "Furniture & Interior Design",
  "Government & Public Sector",
  "Healthcare & Medical",
  "Hospitality & Tourism",
  "Human Resources & Staffing",
  "Import & Export",
  "Information Technology (IT)",
  "Insurance",
  "Investment & Venture Capital",
  "Legal Services",
  "Logistics & Supply Chain",
  "Manufacturing",
  "Marine & Shipping",
  "Mechanical Engineering",
  "Mining & Metals",
  "NGO & Non-Profit",
  "Oil & Gas",
  "Packaging & Printing",
  "Pharmaceuticals",
  "Photography & Videography",
  "Plastics & Rubber",
  "Publishing & Media",
  "Real Estate & Property",
  "Renewable Energy",
  "Research & Development",
  "Restaurant & Food Services",
  "Retail & Wholesale",
  "Robotics & Automation",
  "SaaS & Software",
  "Security & Surveillance",
  "Semiconductor & Electronics",
  "Social Media & Digital",
  "Sports & Recreation",
  "Steel & Heavy Industry",
  "Telecommunications",
  "Textiles & Garments",
  "Transportation & Logistics",
  "Travel & Tourism",
  "Waste Management & Recycling",
  "Water & Sanitation",
  "Other",
];

function SearchableIndustrySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = INDUSTRIES.filter(i => i.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen(!open); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="w-full border rounded-lg px-3 py-2 text-sm text-left focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 bg-white flex items-center justify-between gap-2"
      >
        <span className={value ? "text-slate-800" : "text-slate-400"}>{value || "Select Industry"}</span>
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg overflow-hidden">
          <div className="p-2 border-b">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search industries..."
              className="w-full px-3 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/30 bg-slate-50"
            />
          </div>
          <div className="max-h-56 overflow-y-auto">
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${!value ? "bg-primary/5 text-primary font-medium" : "text-slate-500"}`}
            >
              Select Industry
            </button>
            {filtered.length === 0 ? (
              <p className="px-3 py-3 text-xs text-slate-400 text-center">No matching industries</p>
            ) : (
              filtered.map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { onChange(i); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${value === i ? "bg-primary/5 text-primary font-medium" : "text-slate-700"}`}
                >
                  {i}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const COMPANY_SIZES = [
  "1-10", "11-50", "51-200", "201-500", "501-1000", "1001-5000", "5000+",
];

const emptyForm = {
  employerName: "", email: "", phone: "", designation: "",
  companyName: "", industry: "", companySize: "", website: "", location: "",
  aboutCompany: "", employerStatus: "Lead", servicesReceived: "0",
};

export default function Employers() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [passwordModal, setPasswordModal] = useState<{ id: number; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<number | null>(null);
  const actionBtnRefs = useRef<Map<number, HTMLElement>>(new Map());

  const { data, isLoading } = useQuery({
    queryKey: ["employers", search, page],
    queryFn: () => api.getEmployers({ search, page: String(page), limit: "15" }),
  });

  const { data: detailData } = useQuery({
    queryKey: ["employer", expandedId],
    queryFn: () => api.getEmployer(expandedId!),
    enabled: !!expandedId,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createEmployer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employers"] });
      toast({ title: "Employer created successfully" });
      resetForm();
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateEmployer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employers"] });
      queryClient.invalidateQueries({ queryKey: ["employer"] });
      toast({ title: "Employer updated successfully" });
      resetForm();
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteEmployer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employers"] });
      toast({ title: "Employer deleted" });
      setDeleteConfirm(null);
      if (expandedId) setExpandedId(null);
    },
  });

  const passwordMutation = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) => api.changeEmployerPassword(id, password),
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setPasswordModal(null);
      setNewPassword("");
      setShowPassword(false);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const openEdit = (emp: any) => {
    setEditingId(emp.id);
    setForm({
      employerName: emp.employerName || "",
      email: emp.email || "",
      phone: emp.phone || "",
      designation: emp.designation || "",
      companyName: emp.companyName || "",
      industry: emp.industry || "",
      companySize: emp.companySize || "",
      website: emp.website || "",
      location: emp.location || "",
      aboutCompany: emp.aboutCompany || "",
      employerStatus: emp.employerStatus || "Lead",
      servicesReceived: String(emp.servicesReceived ?? 0),
    });
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employerName || !form.email || !form.companyName) {
      toast({ title: "Employer name, email, and company name are required", variant: "destructive" });
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const employers = data?.employers || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="p-6 space-y-5 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employers</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage employer and company records</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-1.5">
          <Plus className="w-4 h-4" /> Add Employer
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by name, company, or email..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="sm" onClick={handleSearch}>Search</Button>
        {search && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}>
            <X className="w-3.5 h-3.5 mr-1" /> Clear
          </Button>
        )}
        <span className="text-xs text-slate-400 ml-auto">{pagination.total} employer{pagination.total !== 1 ? "s" : ""}</span>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b bg-slate-50/50">
            <span className="text-sm font-semibold text-slate-800">{editingId ? "Edit Employer" : "Add New Employer"}</span>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Basic Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Employer Name <span className="text-red-500">*</span></label>
                  <Input value={form.employerName} onChange={e => setForm({ ...form, employerName: e.target.value })} placeholder="John Smith" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Email <span className="text-red-500">*</span></label>
                  <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Phone Number</label>
                  <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Designation</label>
                  <Input value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })} placeholder="HR Manager" />
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Company Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Company Name <span className="text-red-500">*</span></label>
                  <Input value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Acme Corporation" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Industry</label>
                  <SearchableIndustrySelect value={form.industry} onChange={v => setForm({ ...form, industry: v })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Company Size</label>
                  <select
                    value={form.companySize}
                    onChange={e => setForm({ ...form, companySize: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 bg-white"
                  >
                    <option value="">Select Size</option>
                    {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Website</label>
                  <Input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://www.company.com" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Location</label>
                  <Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="New York, USA" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Status</label>
                <select
                  value={form.employerStatus}
                  onChange={e => setForm({ ...form, employerStatus: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 bg-white"
                >
                  <option value="Lead">Lead</option>
                  <option value="Customer">Customer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Services Received</label>
                <select
                  value={form.servicesReceived}
                  onChange={e => setForm({ ...form, servicesReceived: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 bg-white"
                >
                  {[0, 1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">About the Company</p>
              <textarea
                value={form.aboutCompany}
                onChange={e => setForm({ ...form, aboutCompany: e.target.value })}
                placeholder="Describe the company, its mission, culture, and what makes it a great place to work..."
                className="w-full border rounded-lg px-3 py-2.5 text-sm resize-none h-28 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              <Button type="submit" disabled={isSaving} className="gap-1.5">
                {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingId ? "Update Employer" : "Create Employer"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : employers.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500 text-sm">{search ? "No employers found matching your search" : "No employers added yet"}</p>
          {!search && (
            <Button className="mt-4 gap-1.5" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4" /> Add Your First Employer
            </Button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Employer</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Company</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Industry</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">Services</th>
                <th className="text-center px-4 py-3 font-medium text-slate-600">Jobs</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employers.map((emp: any) => (
                <>
                  <tr key={emp.id} className="border-t border-slate-100 hover:bg-slate-50/50 cursor-pointer" onClick={() => setExpandedId(expandedId === emp.id ? null : emp.id)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{emp.employerName}</p>
                          <p className="text-xs text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-800">{emp.companyName}</p>
                      {emp.companySize && <p className="text-xs text-slate-400">{emp.companySize} employees</p>}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{emp.phone || "—"}</td>
                    <td className="px-4 py-3">
                      {emp.industry ? <Badge variant="outline" className="text-xs">{emp.industry}</Badge> : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={`text-xs ${emp.employerStatus === "Customer" ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-amber-100 text-amber-700 hover:bg-amber-100"}`}>
                        {emp.employerStatus || "Lead"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="secondary" className="text-xs">{emp.servicesReceived ?? 0}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="secondary" className="text-xs">{emp.jobCount}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <button
                        ref={el => { if (el) actionBtnRefs.current.set(emp.id, el); }}
                        onClick={() => setActionMenuId(actionMenuId === emp.id ? null : emp.id)}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {actionMenuId === emp.id && (() => {
                        const anchor = actionBtnRefs.current.get(emp.id);
                        if (!anchor) return null;
                        const rect = anchor.getBoundingClientRect();
                        return createPortal(
                          <>
                            <div className="fixed inset-0 z-[9998]" onClick={() => setActionMenuId(null)} />
                            <div className="fixed z-[9999] bg-white rounded-lg shadow-xl border py-1 w-52" style={{ top: rect.bottom + 4, left: rect.right - 208 }}>
                              <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); window.open(`/admin-login?type=employer&id=${emp.id}&name=${encodeURIComponent(emp.employerName || "")}&company=${encodeURIComponent(emp.companyName || "")}`, "_blank"); }}>
                                <LogIn className="w-3.5 h-3.5" /> Login as Employer
                              </button>
                              <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); openEdit(emp); }}>
                                <Pencil className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2" onClick={() => { setActionMenuId(null); setPasswordModal({ id: emp.id, name: emp.employerName }); setNewPassword(""); setShowPassword(false); }}>
                                <KeyRound className="w-3.5 h-3.5" /> Change Password
                              </button>
                              <hr className="my-1" />
                              <button className="w-full px-3 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2" onClick={() => { setActionMenuId(null); setDeleteConfirm(emp.id); }}>
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          </>,
                          document.body
                        );
                      })()}
                    </td>
                  </tr>
                  {expandedId === emp.id && detailData && (
                    <tr key={`detail-${emp.id}`} className="bg-slate-50/80">
                      <td colSpan={8} className="px-6 py-4 border-t border-slate-100">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact Details</p>
                            <div className="space-y-1.5 text-sm">
                              <p className="flex items-center gap-2 text-slate-600"><Mail className="w-3.5 h-3.5 text-slate-400" /> {detailData.email}</p>
                              {detailData.phone && <p className="flex items-center gap-2 text-slate-600"><Phone className="w-3.5 h-3.5 text-slate-400" /> {detailData.phone}</p>}
                              {detailData.designation && <p className="flex items-center gap-2 text-slate-600"><Users className="w-3.5 h-3.5 text-slate-400" /> {detailData.designation}</p>}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Company Info</p>
                            <div className="space-y-1.5 text-sm">
                              <p className="flex items-center gap-2 text-slate-600"><Building2 className="w-3.5 h-3.5 text-slate-400" /> {detailData.companyName}</p>
                              {detailData.location && <p className="flex items-center gap-2 text-slate-600"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {detailData.location}</p>}
                              {detailData.website && (
                                <a href={detailData.website.startsWith("http") ? detailData.website : `https://${detailData.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                                  <Globe className="w-3.5 h-3.5" /> {detailData.website}
                                </a>
                              )}
                              {detailData.industry && <p className="flex items-center gap-2 text-slate-600"><Briefcase className="w-3.5 h-3.5 text-slate-400" /> {detailData.industry}</p>}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Linked Jobs ({detailData.jobs?.length || 0})</p>
                            {detailData.jobs?.length > 0 ? (
                              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                {detailData.jobs.map((j: any) => (
                                  <div key={j.id} className="flex items-center justify-between text-xs">
                                    <Link href={`/jobs/${j.id}`}><span className="text-slate-700 truncate mr-2 hover:text-primary hover:underline cursor-pointer">{j.title}</span></Link>
                                    <Badge variant={j.status === "published" ? "default" : "secondary"} className="text-[10px] capitalize flex-shrink-0">{j.status}</Badge>
                                  </div>
                                ))}
                              </div>
                            ) : <p className="text-xs text-slate-400">No jobs linked</p>}
                          </div>
                        </div>
                        {detailData.aboutCompany && (
                          <div className="mt-4 pt-4 border-t border-slate-200">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">About the Company</p>
                            <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{detailData.aboutCompany}</p>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t bg-slate-50/50">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-2">Delete Employer?</h3>
            <p className="text-sm text-muted-foreground mb-5">This will permanently remove the employer and unlink all their jobs. This action cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(deleteConfirm)} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {passwordModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => { setPasswordModal(null); setNewPassword(""); setShowPassword(false); }}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-1">Change Password</h3>
            <p className="text-sm text-muted-foreground mb-4">Set a new password for <span className="font-medium text-slate-700">{passwordModal.name}</span></p>
            <form onSubmit={e => { e.preventDefault(); if (newPassword.length >= 6) passwordMutation.mutate({ id: passwordModal.id, password: newPassword }); }}>
              <div className="relative mb-4">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="pr-10"
                  autoFocus
                  minLength={6}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" tabIndex={-1}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" size="sm" onClick={() => { setPasswordModal(null); setNewPassword(""); setShowPassword(false); }}>Cancel</Button>
                <Button type="submit" size="sm" disabled={passwordMutation.isPending || newPassword.length < 6}>
                  {passwordMutation.isPending ? "Saving..." : "Change Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
