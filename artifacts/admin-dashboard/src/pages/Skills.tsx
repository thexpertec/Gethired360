import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Search, Plus, Upload, Download, Edit2, Trash2, ToggleLeft, ToggleRight,
  ChevronDown, X, Loader2, CheckCircle, AlertCircle, FileSpreadsheet,
  Layers, FolderTree, Zap, Filter, MoreHorizontal, Save,
} from "lucide-react";

type Category = { id: number; name: string; slug: string; status: string; createdAt: string; updatedAt: string };
type Subcategory = Category & { categoryId: number; categoryName: string };
type Skill = Subcategory & { subcategoryId: number; subcategoryName: string };

export default function Skills() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"skills" | "categories" | "subcategories">("skills");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubcategory, setFilterSubcategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: number; name: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (filterStatus !== "all") params.status = filterStatus;
      if (filterCategory) params.categoryId = filterCategory;
      if (filterSubcategory) params.subcategoryId = filterSubcategory;

      const [skillsData, catsData, subsData, statsData] = await Promise.all([
        api.getSkillsAll(Object.keys(params).length > 0 ? params : undefined),
        api.getSkillCategories(),
        api.getSkillSubcategories(),
        api.getSkillsStats(),
      ]);
      setSkills(skillsData);
      setCategories(catsData);
      setSubcategories(subsData);
      setStats(statsData);
    } catch {
      toast({ title: "Failed to load data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [search, filterCategory, filterSubcategory, filterStatus]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleToggleStatus = async (type: string, id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      if (type === "category") await api.toggleSkillCategoryStatus(id, newStatus);
      else if (type === "subcategory") await api.toggleSkillSubcategoryStatus(id, newStatus);
      else await api.toggleSkillStatus(id, newStatus);
      toast({ title: `Status changed to ${newStatus}` });
      loadData();
    } catch { toast({ title: "Failed to update status", variant: "destructive" }); }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === "category") await api.deleteSkillCategory(deleteConfirm.id);
      else if (deleteConfirm.type === "subcategory") await api.deleteSkillSubcategory(deleteConfirm.id);
      else await api.deleteSkill(deleteConfirm.id);
      toast({ title: `${deleteConfirm.name} deleted` });
      setDeleteConfirm(null);
      loadData();
    } catch { toast({ title: "Failed to delete", variant: "destructive" }); }
  };

  const filteredSubs = filterCategory
    ? subcategories.filter(s => s.categoryId === Number(filterCategory))
    : subcategories;

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Skills Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage categories, subcategories, and skills across the platform</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors">
            <Upload className="w-4 h-4" /> Import
          </button>
          <button onClick={() => { setEditItem(null); setShowAddForm(true); }} className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" /> Add New
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={<Layers className="w-5 h-5 text-blue-500" />} label="Categories" total={stats.categories.total} active={stats.categories.active} />
          <StatCard icon={<FolderTree className="w-5 h-5 text-purple-500" />} label="Subcategories" total={stats.subcategories.total} active={stats.subcategories.active} />
          <StatCard icon={<Zap className="w-5 h-5 text-amber-500" />} label="Skills" total={stats.skills.total} active={stats.skills.active} />
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-border">
        {(["skills", "categories", "subcategories"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${tab}...`} className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background" />
        </div>
        {tab === "skills" && (
          <>
            <select value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setFilterSubcategory(""); }} className="px-3 py-2 border border-border rounded-lg text-sm bg-background">
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={filterSubcategory} onChange={e => setFilterSubcategory(e.target.value)} className="px-3 py-2 border border-border rounded-lg text-sm bg-background">
              <option value="">All Subcategories</option>
              {filteredSubs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </>
        )}
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-border rounded-lg text-sm bg-background">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {tab === "skills" && (
                    <>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Skill</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Subcategory</th>
                    </>
                  )}
                  {tab === "categories" && (
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category Name</th>
                  )}
                  {tab === "subcategories" && (
                    <>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Subcategory</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
                    </>
                  )}
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Created</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tab === "skills" && skills.map(skill => (
                  <tr key={skill.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{skill.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{skill.categoryName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{skill.subcategoryName}</td>
                    <td className="px-4 py-3"><StatusBadge status={skill.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(skill.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn icon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => { setEditItem({ ...skill, type: "skill" }); setShowAddForm(true); }} title="Edit" />
                        <ActionBtn icon={skill.status === "active" ? <ToggleRight className="w-3.5 h-3.5 text-green-500" /> : <ToggleLeft className="w-3.5 h-3.5 text-muted-foreground" />} onClick={() => handleToggleStatus("skill", skill.id, skill.status)} title={skill.status === "active" ? "Deactivate" : "Activate"} />
                        <ActionBtn icon={<Trash2 className="w-3.5 h-3.5 text-destructive" />} onClick={() => setDeleteConfirm({ type: "skill", id: skill.id, name: skill.name })} title="Delete" />
                      </div>
                    </td>
                  </tr>
                ))}
                {tab === "categories" && categories.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase())).filter(c => filterStatus === "all" || c.status === filterStatus).map(cat => (
                  <tr key={cat.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{cat.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={cat.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(cat.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn icon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => { setEditItem({ ...cat, type: "category" }); setShowAddForm(true); }} title="Edit" />
                        <ActionBtn icon={cat.status === "active" ? <ToggleRight className="w-3.5 h-3.5 text-green-500" /> : <ToggleLeft className="w-3.5 h-3.5 text-muted-foreground" />} onClick={() => handleToggleStatus("category", cat.id, cat.status)} title={cat.status === "active" ? "Deactivate" : "Activate"} />
                        <ActionBtn icon={<Trash2 className="w-3.5 h-3.5 text-destructive" />} onClick={() => setDeleteConfirm({ type: "category", id: cat.id, name: cat.name })} title="Delete" />
                      </div>
                    </td>
                  </tr>
                ))}
                {tab === "subcategories" && subcategories.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase())).filter(s => filterStatus === "all" || s.status === filterStatus).filter(s => !filterCategory || s.categoryId === Number(filterCategory)).map(sub => (
                  <tr key={sub.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{sub.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{sub.categoryName}</td>
                    <td className="px-4 py-3"><StatusBadge status={sub.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(sub.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn icon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => { setEditItem({ ...sub, type: "subcategory" }); setShowAddForm(true); }} title="Edit" />
                        <ActionBtn icon={sub.status === "active" ? <ToggleRight className="w-3.5 h-3.5 text-green-500" /> : <ToggleLeft className="w-3.5 h-3.5 text-muted-foreground" />} onClick={() => handleToggleStatus("subcategory", sub.id, sub.status)} title={sub.status === "active" ? "Deactivate" : "Activate"} />
                        <ActionBtn icon={<Trash2 className="w-3.5 h-3.5 text-destructive" />} onClick={() => setDeleteConfirm({ type: "subcategory", id: sub.id, name: sub.name })} title="Delete" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && ((tab === "skills" && skills.length === 0) || (tab === "categories" && categories.length === 0) || (tab === "subcategories" && subcategories.length === 0)) && (
              <div className="text-center py-12 text-muted-foreground text-sm">No {tab} found. Try adjusting your filters.</div>
            )}
          </div>
        </div>
      )}

      {showAddForm && (
        <AddEditModal
          type={tab === "skills" ? "skill" : tab === "categories" ? "category" : "subcategory"}
          editItem={editItem}
          categories={categories}
          subcategories={subcategories}
          onClose={() => { setShowAddForm(false); setEditItem(null); }}
          onSaved={() => { loadData(); }}
        />
      )}

      {showImport && (
        <ImportModal onClose={() => setShowImport(false)} onImported={() => { loadData(); setShowImport(false); }} />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-card rounded-xl w-full max-w-sm shadow-lg p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-foreground mb-2">Delete {deleteConfirm.type}?</h3>
            <p className="text-sm text-muted-foreground mb-4">Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? {deleteConfirm.type === "category" ? "This will also delete all subcategories and skills under it." : deleteConfirm.type === "subcategory" ? "This will also delete all skills under it." : "This action cannot be undone."}</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-accent">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 text-sm bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, total, active }: { icon: React.ReactNode; label: string; total: number; active: number }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-foreground">{total}</p>
        <p className="text-xs text-muted-foreground">{label} ({active} active)</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${status === "active" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
      {status}
    </span>
  );
}

function ActionBtn({ icon, onClick, title }: { icon: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title} className="p-1.5 rounded-md hover:bg-accent transition-colors">{icon}</button>
  );
}

function AddEditModal({ type, editItem, categories, subcategories, onClose, onSaved }: {
  type: "category" | "subcategory" | "skill";
  editItem: any;
  categories: Category[];
  subcategories: Subcategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const isEdit = !!editItem;
  const actualType = editItem?.type || type;
  const [name, setName] = useState(editItem?.name || "");
  const [categoryId, setCategoryId] = useState<string>(editItem?.categoryId?.toString() || "");
  const [subcategoryId, setSubcategoryId] = useState<string>(editItem?.subcategoryId?.toString() || "");
  const [saving, setSaving] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newSubcategoryName, setNewSubcategoryName] = useState("");
  const [showNewSubcategory, setShowNewSubcategory] = useState(false);

  const filteredSubs = categoryId ? subcategories.filter(s => s.categoryId === Number(categoryId)) : subcategories;

  const handleSave = async (addAnother = false) => {
    if (!name.trim()) { toast({ title: "Name is required", variant: "destructive" }); return; }
    setSaving(true);
    try {
      if (actualType === "category") {
        if (isEdit) await api.updateSkillCategory(editItem.id, { name: name.trim() });
        else await api.createSkillCategory({ name: name.trim() });
      } else if (actualType === "subcategory") {
        if (!categoryId) { toast({ title: "Select a category", variant: "destructive" }); setSaving(false); return; }
        if (isEdit) await api.updateSkillSubcategory(editItem.id, { name: name.trim(), categoryId: Number(categoryId) });
        else await api.createSkillSubcategory({ name: name.trim(), categoryId: Number(categoryId) });
      } else {
        if (!categoryId || !subcategoryId) { toast({ title: "Select category and subcategory", variant: "destructive" }); setSaving(false); return; }
        if (isEdit) await api.updateSkill(editItem.id, { name: name.trim(), categoryId: Number(categoryId), subcategoryId: Number(subcategoryId) });
        else await api.createSkill({ name: name.trim(), categoryId: Number(categoryId), subcategoryId: Number(subcategoryId) });
      }
      toast({ title: isEdit ? `${actualType} updated` : `${actualType} created` });
      onSaved();
      if (addAnother) {
        setName("");
      } else {
        onClose();
      }
    } catch (e: any) {
      toast({ title: e?.message || "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const cat = await api.createSkillCategory({ name: newCategoryName.trim() });
      categories.push(cat);
      setCategoryId(cat.id.toString());
      setNewCategoryName("");
      setShowNewCategory(false);
      onSaved();
      toast({ title: "Category created" });
    } catch (e: any) {
      toast({ title: e?.message || "Failed", variant: "destructive" });
    }
  };

  const handleCreateSubcategory = async () => {
    if (!newSubcategoryName.trim() || !categoryId) return;
    try {
      const sub = await api.createSkillSubcategory({ name: newSubcategoryName.trim(), categoryId: Number(categoryId) });
      subcategories.push({ ...sub, categoryName: categories.find(c => c.id === Number(categoryId))?.name || "" });
      setSubcategoryId(sub.id.toString());
      setNewSubcategoryName("");
      setShowNewSubcategory(false);
      onSaved();
      toast({ title: "Subcategory created" });
    } catch (e: any) {
      toast({ title: e?.message || "Failed", variant: "destructive" });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold text-foreground">{isEdit ? "Edit" : "Add"} {actualType}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-accent"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          {(actualType === "subcategory" || actualType === "skill") && (
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Category</label>
              <div className="flex gap-2">
                <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setSubcategoryId(""); }} className="flex-1 px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button onClick={() => setShowNewCategory(!showNewCategory)} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-accent" title="Create new category">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {showNewCategory && (
                <div className="flex gap-2 mt-2">
                  <input value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="New category name" className="flex-1 px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" onKeyDown={e => e.key === "Enter" && handleCreateCategory()} />
                  <button onClick={handleCreateCategory} className="px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm">Add</button>
                </div>
              )}
            </div>
          )}

          {actualType === "skill" && (
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Subcategory</label>
              <div className="flex gap-2">
                <select value={subcategoryId} onChange={e => setSubcategoryId(e.target.value)} className="flex-1 px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select subcategory</option>
                  {filteredSubs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                {categoryId && (
                  <button onClick={() => setShowNewSubcategory(!showNewSubcategory)} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-accent" title="Create new subcategory">
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
              {showNewSubcategory && categoryId && (
                <div className="flex gap-2 mt-2">
                  <input value={newSubcategoryName} onChange={e => setNewSubcategoryName(e.target.value)} placeholder="New subcategory name" className="flex-1 px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" onKeyDown={e => e.key === "Enter" && handleCreateSubcategory()} />
                  <button onClick={handleCreateSubcategory} className="px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm">Add</button>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">{actualType === "category" ? "Category" : actualType === "subcategory" ? "Subcategory" : "Skill"} Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder={`Enter ${actualType} name`} className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" autoFocus onKeyDown={e => e.key === "Enter" && handleSave()} />
          </div>
        </div>
        <div className="flex gap-2 p-5 pt-0">
          <button onClick={() => handleSave(false)} disabled={saving} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEdit ? "Update" : "Save"}
          </button>
          {!isEdit && (
            <button onClick={() => handleSave(true)} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent disabled:opacity-50">
              <Plus className="w-4 h-4" /> Save & Add Another
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ImportModal({ onClose, onImported }: { onClose: () => void; onImported: () => void }) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [records, setRecords] = useState<{ category: string; subcategory: string; skill: string }[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [fileError, setFileError] = useState("");

  const parseCSV = (text: string) => {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) { setFileError("File must have a header row and at least one data row"); return; }
    const header = lines[0].toLowerCase().split(",").map(h => h.trim().replace(/"/g, ""));
    const catIdx = header.findIndex(h => h.includes("category") && !h.includes("sub"));
    const subIdx = header.findIndex(h => h.includes("subcategory") || h.includes("sub category") || h.includes("sub_category"));
    const skillIdx = header.findIndex(h => h.includes("skill") || h.includes("name"));
    if (catIdx === -1 || subIdx === -1 || skillIdx === -1) {
      setFileError("CSV must have columns: Category, Subcategory, Skill");
      return;
    }
    const parsed = lines.slice(1).map(line => {
      const cols = line.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
      return { category: cols[catIdx] || "", subcategory: cols[subIdx] || "", skill: cols[skillIdx] || "" };
    }).filter(r => r.category && r.subcategory && r.skill);
    setRecords(parsed);
    setFileError("");
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResult(null);
    setFileError("");

    if (file.name.endsWith(".csv")) {
      const reader = new FileReader();
      reader.onload = (ev) => parseCSV(ev.target?.result as string);
      reader.readAsText(file);
    } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
      setFileError("Excel files are supported via CSV export. Please save your Excel file as CSV first and upload the CSV.");
    } else {
      setFileError("Unsupported file format. Please upload a CSV file.");
    }
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await api.bulkImportSkills(records);
      setResult(res);
      if (res.imported > 0) onImported();
      toast({ title: `Import complete: ${res.imported} imported, ${res.duplicates} duplicates, ${res.skipped} skipped` });
    } catch {
      toast({ title: "Import failed", variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const csv = "Category,Subcategory,Skill\nIT & Software,Frontend Development,React\nIT & Software,Backend Development,Node.js\nAccounting & Audit,Financial Accounting,QuickBooks";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skills_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-xl w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold text-foreground">Bulk Import Skills</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-accent"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="bg-muted/50 border border-border rounded-lg p-4 text-sm">
            <p className="font-medium mb-1">CSV Format Required</p>
            <p className="text-muted-foreground text-xs">Columns: <strong>Category, Subcategory, Skill</strong></p>
            <button onClick={downloadTemplate} className="text-primary text-xs font-medium mt-2 hover:underline flex items-center gap-1">
              <Download className="w-3 h-3" /> Download Template
            </button>
          </div>

          <div>
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleFile} className="hidden" />
            <button onClick={() => fileRef.current?.click()} className="w-full flex flex-col items-center gap-2 p-6 border-2 border-dashed border-border rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-colors">
              <FileSpreadsheet className="w-8 h-8 text-muted-foreground" />
              <span className="text-sm font-medium">Click to upload CSV file</span>
              <span className="text-xs text-muted-foreground">Supports .csv files</span>
            </button>
          </div>

          {fileError && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" /> {fileError}
            </div>
          )}

          {records.length > 0 && !result && (
            <div>
              <p className="text-sm font-medium mb-2">{records.length} records ready to import</p>
              <div className="max-h-40 overflow-y-auto border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2">Category</th>
                      <th className="text-left px-3 py-2">Subcategory</th>
                      <th className="text-left px-3 py-2">Skill</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {records.slice(0, 20).map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-1.5">{r.category}</td>
                        <td className="px-3 py-1.5">{r.subcategory}</td>
                        <td className="px-3 py-1.5">{r.skill}</td>
                      </tr>
                    ))}
                    {records.length > 20 && (
                      <tr><td colSpan={3} className="px-3 py-1.5 text-muted-foreground text-center">... and {records.length - 20} more</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <button onClick={handleImport} disabled={importing} className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {importing ? "Importing..." : `Import ${records.length} Records`}
              </button>
            </div>
          )}

          {result && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <ResultCard label="Imported" value={result.imported} color="text-green-600" />
                <ResultCard label="Duplicates" value={result.duplicates} color="text-amber-600" />
                <ResultCard label="Skipped" value={result.skipped} color="text-muted-foreground" />
                <ResultCard label="Failed" value={result.failed} color="text-destructive" />
              </div>
              {result.errors?.length > 0 && (
                <div className="text-xs text-destructive bg-destructive/5 p-2 rounded-lg max-h-20 overflow-y-auto">
                  {result.errors.map((e: string, i: number) => <div key={i}>{e}</div>)}
                </div>
              )}
              <button onClick={onClose} className="w-full px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent">Close</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-muted/30 border border-border rounded-lg p-3 text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
