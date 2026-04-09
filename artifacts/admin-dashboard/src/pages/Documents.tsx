import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit3, Trash2, FileText, Search, ToggleLeft, ToggleRight, Save, X, GripVertical } from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "terms", label: "Terms & Conditions" },
  { value: "policy", label: "Policy" },
  { value: "agreement", label: "Agreement" },
  { value: "disclaimer", label: "Disclaimer" },
  { value: "privacy", label: "Privacy" },
  { value: "refund", label: "Refund Policy" },
];

interface DocForm {
  title: string;
  content: string;
  category: string;
  isActive: boolean;
  sortOrder: number;
}

const DEFAULT_FORM: DocForm = { title: "", content: "", category: "general", isActive: true, sortOrder: 0 };

export default function Documents() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<DocForm>(DEFAULT_FORM);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => api.getDocuments(),
  });

  const createMutation = useMutation({
    mutationFn: (data: DocForm) => api.createDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Document created" });
      setCreating(false);
      setForm(DEFAULT_FORM);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<DocForm> }) => api.updateDocument(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Document updated" });
      setEditing(null);
      setForm(DEFAULT_FORM);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Document deleted" });
    },
  });

  const openEdit = (doc: any) => {
    setEditing(doc.id);
    setCreating(false);
    setForm({ title: doc.title, content: doc.content, category: doc.category || "general", isActive: doc.isActive, sortOrder: doc.sortOrder || 0 });
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast({ title: "Title and content are required", variant: "destructive" });
      return;
    }
    if (editing) {
      updateMutation.mutate({ id: editing, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered = documents.filter((d: any) =>
    !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Policy Documents</h1>
          <p className="text-sm text-muted-foreground mt-1">Create reusable policies, terms & conditions, and agreements to attach to proposals.</p>
        </div>
        <Button onClick={() => { setCreating(true); setEditing(null); setForm(DEFAULT_FORM); }} className="gap-2">
          <Plus className="w-4 h-4" /> New Document
        </Button>
      </div>

      {(creating || editing) && (
        <Card className="border-primary/30">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-lg font-semibold">{editing ? "Edit Document" : "Create New Document"}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Title <span className="text-destructive">*</span></Label>
                <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Terms & Conditions" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Sort Order</Label>
                  <Input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Content <span className="text-destructive">*</span></Label>
              <Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Write the full policy/terms content here..." rows={10} />
              <p className="text-xs text-muted-foreground">Use line breaks for paragraphs. Start lines with * for bullet points.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setForm({ ...form, isActive: !form.isActive })} className="flex items-center gap-2 text-sm">
                {form.isActive ? <ToggleRight className="w-5 h-5 text-primary" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                {form.isActive ? "Active" : "Inactive"}
              </button>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t">
              <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="gap-2">
                <Save className="w-4 h-4" /> {editing ? "Update" : "Create"} Document
              </Button>
              <Button variant="outline" onClick={() => { setCreating(false); setEditing(null); setForm(DEFAULT_FORM); }}>
                <X className="w-4 h-4 mr-1" /> Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search documents..." className="pl-10" />
      </div>

      {isLoading ? (
        <p className="text-center text-muted-foreground py-10">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No documents found. Create your first policy or terms document.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((doc: any) => (
            <Card key={doc.id} className={`${!doc.isActive ? "opacity-60" : ""}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                      <h3 className="font-semibold text-slate-900 truncate">{doc.title}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 uppercase flex-shrink-0">
                        {CATEGORIES.find(c => c.value === doc.category)?.label || doc.category}
                      </span>
                      {!doc.isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-600 flex-shrink-0">Inactive</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{doc.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Created: {new Date(doc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {doc.sortOrder > 0 && <span className="ml-3">Order: {doc.sortOrder}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(doc)}>
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => {
                      if (confirm("Delete this document?")) deleteMutation.mutate(doc.id);
                    }}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
