import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, X, Shield, Check, ChevronDown, ChevronUp, Eye, FilePlus, FileEdit, Trash,
} from "lucide-react";

const MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "jobs", label: "Jobs" },
  { key: "candidates", label: "Candidates" },
  { key: "employers", label: "Employers" },
  { key: "leads", label: "Leads" },
  { key: "requirements", label: "Requirements" },
  { key: "skills", label: "Skills" },
  { key: "email", label: "Email Management" },
  { key: "roles", label: "User Roles" },
  { key: "interviews", label: "Interview Evaluations" },
  { key: "proposals", label: "Proposals" },
  { key: "settings", label: "Settings" },
];

const PERMISSIONS = [
  { key: "view", label: "View", icon: Eye },
  { key: "create", label: "Create", icon: FilePlus },
  { key: "edit", label: "Edit", icon: FileEdit },
  { key: "delete", label: "Delete", icon: Trash },
];

type PermissionsMap = Record<string, Record<string, boolean>>;

const emptyPermissions = (): PermissionsMap => {
  const p: PermissionsMap = {};
  MODULES.forEach(m => { p[m.key] = { view: false, create: false, edit: false, delete: false }; });
  return p;
};

export default function Roles() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<PermissionsMap>(emptyPermissions());
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [expandedRole, setExpandedRole] = useState<number | null>(null);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: api.getRoles,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createRole(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["roles"] }); toast({ title: "Role created" }); resetForm(); },
    onError: (e: any) => toast({ title: e.message || "Failed to create", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateRole(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["roles"] }); toast({ title: "Role updated" }); resetForm(); },
    onError: (e: any) => toast({ title: e.message || "Failed to update", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteRole(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["roles"] }); toast({ title: "Role deleted" }); setDeleteConfirm(null); },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setDescription("");
    setPermissions(emptyPermissions());
  };

  const handleEdit = (role: any) => {
    setEditingId(role.id);
    setName(role.name);
    setDescription(role.description || "");
    const p = emptyPermissions();
    if (role.permissions && typeof role.permissions === "object") {
      Object.keys(role.permissions).forEach(mod => {
        if (p[mod]) {
          Object.keys(role.permissions[mod]).forEach(perm => {
            if (p[mod][perm] !== undefined) p[mod][perm] = !!role.permissions[mod][perm];
          });
        }
      });
    }
    setPermissions(p);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast({ title: "Role name is required", variant: "destructive" });
    const data = { name: name.trim(), description: description.trim(), permissions };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const togglePermission = (module: string, perm: string) => {
    setPermissions(prev => ({
      ...prev,
      [module]: { ...prev[module], [perm]: !prev[module][perm] },
    }));
  };

  const toggleModuleAll = (module: string) => {
    const allChecked = PERMISSIONS.every(p => permissions[module]?.[p.key]);
    setPermissions(prev => ({
      ...prev,
      [module]: PERMISSIONS.reduce((acc, p) => ({ ...acc, [p.key]: !allChecked }), {} as Record<string, boolean>),
    }));
  };

  const togglePermissionAll = (perm: string) => {
    const allChecked = MODULES.every(m => permissions[m.key]?.[perm]);
    setPermissions(prev => {
      const next = { ...prev };
      MODULES.forEach(m => { next[m.key] = { ...next[m.key], [perm]: !allChecked }; });
      return next;
    });
  };

  const selectAll = () => {
    const allChecked = MODULES.every(m => PERMISSIONS.every(p => permissions[m.key]?.[p.key]));
    const newVal = !allChecked;
    setPermissions(() => {
      const p: PermissionsMap = {};
      MODULES.forEach(m => { p[m.key] = PERMISSIONS.reduce((acc, pr) => ({ ...acc, [pr.key]: newVal }), {} as Record<string, boolean>); });
      return p;
    });
  };

  const countPermissions = (perms: any) => {
    if (!perms || typeof perms !== "object") return 0;
    let count = 0;
    Object.values(perms).forEach((mod: any) => {
      if (mod && typeof mod === "object") Object.values(mod).forEach((v: any) => { if (v) count++; });
    });
    return count;
  };

  const totalPossible = MODULES.length * PERMISSIONS.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Roles</h1>
          <p className="text-sm text-slate-500 mt-1">{roles.length} role{roles.length !== 1 ? "s" : ""} configured</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-green-600 hover:bg-green-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add New Role
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              <Shield className="w-5 h-5 inline mr-2 text-primary" />
              {editingId ? "Edit Role" : "Create New Role"}
            </h2>
            <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Role Name *</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Recruiter, Manager, Admin" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Description</label>
                <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description of this role" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-slate-700">Permissions Matrix</label>
                <button type="button" onClick={selectAll} className="text-xs text-primary hover:underline font-medium">
                  {MODULES.every(m => PERMISSIONS.every(p => permissions[m.key]?.[p.key])) ? "Deselect All" : "Select All"}
                </button>
              </div>
              <div className="border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-[200px]">Module / Feature</th>
                        {PERMISSIONS.map(p => (
                          <th key={p.key} className="text-center px-3 py-3 w-[100px]">
                            <button type="button" onClick={() => togglePermissionAll(p.key)} className="flex flex-col items-center gap-1 w-full group">
                              <p.icon className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-primary transition-colors">{p.label}</span>
                            </button>
                          </th>
                        ))}
                        <th className="text-center px-3 py-3 w-[80px]">
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">All</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {MODULES.map(mod => {
                        const allChecked = PERMISSIONS.every(p => permissions[mod.key]?.[p.key]);
                        return (
                          <tr key={mod.key} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-2.5 text-sm font-medium text-slate-700">{mod.label}</td>
                            {PERMISSIONS.map(p => (
                              <td key={p.key} className="text-center px-3 py-2.5">
                                <button
                                  type="button"
                                  onClick={() => togglePermission(mod.key, p.key)}
                                  className={`w-7 h-7 rounded-md border-2 flex items-center justify-center transition-all ${
                                    permissions[mod.key]?.[p.key]
                                      ? "bg-primary border-primary text-white"
                                      : "border-slate-300 hover:border-primary/40 text-transparent"
                                  }`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </td>
                            ))}
                            <td className="text-center px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => toggleModuleAll(mod.key)}
                                className={`w-7 h-7 rounded-md border-2 flex items-center justify-center transition-all ${
                                  allChecked
                                    ? "bg-green-500 border-green-500 text-white"
                                    : "border-slate-300 hover:border-green-400 text-transparent"
                                }`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Update Role" : "Create Role"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-slate-50/80">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 w-8"></th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Role Name</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Description</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Permissions</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading...</td></tr>
              ) : roles.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No roles created yet. Click "Add New Role" to get started.</td></tr>
              ) : roles.map((role: any) => (
                <React.Fragment key={role.id}>
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setExpandedRole(expandedRole === role.id ? null : role.id)}
                        className="p-0.5 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {expandedRole === role.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-slate-800">{role.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{role.description || "—"}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="outline" className="text-xs font-medium">
                        {countPermissions(role.permissions)} / {totalPossible}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={`text-xs font-medium ${role.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                        {role.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(role)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        {deleteConfirm === role.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => deleteMutation.mutate(role.id)} className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600">Delete</button>
                            <button onClick={() => setDeleteConfirm(null)} className="px-2 py-1 bg-slate-200 text-slate-600 text-xs rounded hover:bg-slate-300">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(role.id)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedRole === role.id && (
                    <tr>
                      <td colSpan={6} className="px-4 py-3 bg-slate-50/50">
                        <div className="border rounded-lg overflow-hidden bg-white">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-slate-50 border-b">
                                <th className="text-left px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Module</th>
                                {PERMISSIONS.map(p => (
                                  <th key={p.key} className="text-center px-3 py-2 text-xs font-semibold text-slate-500 uppercase">{p.label}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {MODULES.map(mod => (
                                <tr key={mod.key} className="hover:bg-slate-50/50">
                                  <td className="px-4 py-2 text-sm font-medium text-slate-700">{mod.label}</td>
                                  {PERMISSIONS.map(p => (
                                    <td key={p.key} className="text-center px-3 py-2">
                                      {(role.permissions as any)?.[mod.key]?.[p.key] ? (
                                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                                      ) : (
                                        <X className="w-4 h-4 text-slate-300 mx-auto" />
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
