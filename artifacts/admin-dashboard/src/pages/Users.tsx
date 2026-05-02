import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, X, UserPlus, Shield, Eye, EyeOff, KeyRound, Mail, Phone, User,
} from "lucide-react";

export default function Users() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [resetPasswordId, setResetPasswordId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showFormPassword, setShowFormPassword] = useState(false);

  const [form, setForm] = useState({
    fullName: "", email: "", password: "", role: "recruiter", roleId: "", phone: "", isActive: true,
  });

  const { data: users = [], isLoading } = useQuery({ queryKey: ["users"], queryFn: api.getUsers });
  const { data: roles = [] } = useQuery({ queryKey: ["roles"], queryFn: api.getRoles });

  const isSuperAdmin = currentUser?.role === "superadmin";

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createUser(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); toast({ title: "User created" }); resetForm(); },
    onError: (e: any) => toast({ title: e.message || "Failed to create user", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateUser(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); toast({ title: "User updated" }); resetForm(); },
    onError: (e: any) => toast({ title: e.message || "Failed to update user", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteUser(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); toast({ title: "User deleted" }); setDeleteConfirm(null); },
    onError: () => toast({ title: "Failed to delete user", variant: "destructive" }),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, pw }: { id: number; pw: string }) => api.resetUserPassword(id, pw),
    onSuccess: () => { toast({ title: "Password reset successfully" }); setResetPasswordId(null); setNewPassword(""); },
    onError: (e: any) => toast({ title: e.message || "Failed to reset password", variant: "destructive" }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ fullName: "", email: "", password: "", role: "recruiter", roleId: "", phone: "", isActive: true });
    setShowFormPassword(false);
  };

  const handleEdit = (u: any) => {
    setEditingId(u.id);
    setForm({
      fullName: u.fullName || "",
      email: u.email || "",
      password: "",
      role: u.role || "recruiter",
      roleId: u.roleId ? String(u.roleId) : "",
      phone: u.phone || "",
      isActive: u.isActive !== false,
    });
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return toast({ title: "Full name is required", variant: "destructive" });
    if (!form.email.trim()) return toast({ title: "Email is required", variant: "destructive" });
    if (!editingId && !form.password) return toast({ title: "Password is required", variant: "destructive" });

    const data: any = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      role: form.role,
      roleId: form.roleId ? parseInt(form.roleId) : null,
      phone: form.phone.trim() || null,
      isActive: form.isActive,
    };
    if (!editingId || form.password) data.password = form.password;

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getRoleName = (roleId: number | null) => {
    if (!roleId) return null;
    const role = (roles as any[]).find((r: any) => r.id === roleId);
    return role?.name || null;
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
          <p className="text-sm text-slate-500 mt-1">{users.length} user{users.length !== 1 ? "s" : ""} registered</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-green-600 hover:bg-green-700 text-white">
          <UserPlus className="w-4 h-4 mr-2" /> Add User
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              <User className="w-5 h-5 inline mr-2 text-primary" />
              {editingId ? "Edit User" : "Add New User"}
            </h2>
            <button onClick={resetForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Full Name *</label>
                <Input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Email *</label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="user@example.com" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {editingId ? "New Password (leave blank to keep)" : "Password *"}
                </label>
                <div className="relative">
                  <Input
                    type={showFormPassword ? "text" : "password"}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder={editingId ? "Leave blank to keep current" : "Minimum 6 characters"}
                  />
                  <button type="button" onClick={() => setShowFormPassword(!showFormPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600">
                    {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Phone</label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="03001234567" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Role Type</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="superadmin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Permission Role</label>
                <select className="w-full h-9 text-sm border rounded-md px-3 bg-white" value={form.roleId} onChange={e => setForm({ ...form, roleId: e.target.value })}>
                  <option value="">No Role Assigned</option>
                  {(roles as any[]).map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                <span className="text-sm text-slate-600">Active Account</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Update User" : "Create User"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {resetPasswordId && (
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              <KeyRound className="w-5 h-5 inline mr-2 text-orange-500" />
              Reset Password — {(users as any[]).find((u: any) => u.id === resetPasswordId)?.fullName}
            </h2>
            <button onClick={() => { setResetPasswordId(null); setNewPassword(""); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-3 items-end max-w-md">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">New Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              onClick={() => { if (newPassword.length < 6) return toast({ title: "Password must be at least 6 characters", variant: "destructive" }); resetPasswordMutation.mutate({ id: resetPasswordId, pw: newPassword }); }}
              disabled={resetPasswordMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Reset Password
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-slate-50/80">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Email</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Phone</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Role Type</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Permission Role</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Created</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">Loading...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">No users found. Click "Add User" to create one.</td></tr>
              ) : (users as any[]).map((u: any) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {u.fullName?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-slate-800">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {u.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      {u.phone ? <><Phone className="w-3.5 h-3.5 text-slate-400" />{u.phone}</> : "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge className={`text-[11px] font-medium ${
                      u.role === "superadmin" ? "bg-purple-100 text-purple-700" :
                      u.role === "admin" ? "bg-blue-100 text-blue-700" :
                      u.role === "manager" ? "bg-amber-100 text-amber-700" :
                      u.role === "viewer" ? "bg-slate-100 text-slate-600" :
                      "bg-green-100 text-green-700"
                    }`}>
                      {u.role === "superadmin" ? "Super Admin" : u.role?.charAt(0).toUpperCase() + u.role?.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {getRoleName(u.roleId) ? (
                      <Badge variant="outline" className="text-[11px] font-medium">
                        <Shield className="w-3 h-3 mr-1" />{getRoleName(u.roleId)}
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge className={`text-[11px] font-medium ${u.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => handleEdit(u)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      {isSuperAdmin && (
                        <button onClick={() => { setResetPasswordId(u.id); setNewPassword(""); }} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-orange-600 transition-colors" title="Reset Password">
                          <KeyRound className="w-4 h-4" />
                        </button>
                      )}
                      {deleteConfirm === u.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => deleteMutation.mutate(u.id)} className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600">Delete</button>
                          <button onClick={() => setDeleteConfirm(null)} className="px-2 py-1 bg-slate-200 text-slate-600 text-xs rounded hover:bg-slate-300">Cancel</button>
                        </div>
                      ) : (
                        u.id !== currentUser?.id && (
                          <button onClick={() => setDeleteConfirm(u.id)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
