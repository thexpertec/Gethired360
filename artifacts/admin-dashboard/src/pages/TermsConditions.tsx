import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import RichTextEditor from "@/components/RichTextEditor";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Edit, Trash2, ScrollText, FileText,
  CheckCircle2, XCircle, Calendar, Power,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TCTemplate {
  id: number;
  name: string;
  description: string | null;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface FormState {
  name: string;
  description: string;
  content: string;
  isActive: boolean;
}

const DEFAULT_FORM: FormState = { name: "", description: "", content: "", isActive: true };

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function TermsConditions() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: templates = [], isLoading } = useQuery<TCTemplate[]>({
    queryKey: ["terms-conditions"],
    queryFn: () => api.getTermsConditions(),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormState) => api.createTermsCondition(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms-conditions"] });
      toast({ title: "Template created" });
      setDialogOpen(false);
      setForm(DEFAULT_FORM);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<FormState> }) => api.updateTermsCondition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms-conditions"] });
      toast({ title: "Template updated" });
      setDialogOpen(false);
      setEditingId(null);
      setForm(DEFAULT_FORM);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteTermsCondition(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms-conditions"] });
      toast({ title: "Template deleted" });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => { setForm(DEFAULT_FORM); setEditingId(null); setDialogOpen(true); };
  const openEdit = (t: TCTemplate) => {
    setForm({ name: t.name, description: t.description || "", content: t.content, isActive: t.isActive });
    setEditingId(t.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) { toast({ title: "Name is required", variant: "destructive" }); return; }
    if (!form.content.trim()) { toast({ title: "Content is required", variant: "destructive" }); return; }
    if (editingId) updateMutation.mutate({ id: editingId, data: form });
    else createMutation.mutate(form);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const activeCount = templates.filter(t => t.isActive).length;
  const inactiveCount = templates.length - activeCount;

  return (
    <div className="p-6 space-y-6 max-w-5xl">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <ScrollText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">T&amp;C Templates</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Create reusable templates to attach to job requirements</p>
          </div>
        </div>
        <Button onClick={openCreate} className="gap-2 flex-shrink-0">
          <Plus className="w-4 h-4" /> New Template
        </Button>
      </div>

      {/* Stats row */}
      {!isLoading && templates.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border bg-card px-4 py-3 flex items-center gap-3">
            <FileText className="w-5 h-5 text-muted-foreground/60" />
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-bold leading-tight">{templates.length}</p>
            </div>
          </div>
          <div className="rounded-xl border bg-card px-4 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <div>
              <p className="text-xs text-muted-foreground">Active</p>
              <p className="text-lg font-bold leading-tight text-emerald-600">{activeCount}</p>
            </div>
          </div>
          <div className="rounded-xl border bg-card px-4 py-3 flex items-center gap-3">
            <XCircle className="w-5 h-5 text-muted-foreground/40" />
            <div>
              <p className="text-xs text-muted-foreground">Inactive</p>
              <p className="text-lg font-bold leading-tight text-muted-foreground">{inactiveCount}</p>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2].map(i => (
            <div key={i} className="rounded-xl border bg-card p-5 space-y-3 animate-pulse">
              <div className="h-4 bg-muted rounded w-2/3" />
              <div className="h-3 bg-muted rounded w-1/3" />
              <div className="h-16 bg-muted/50 rounded" />
            </div>
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-muted flex flex-col items-center justify-center py-16 gap-3 text-center">
          <div className="w-14 h-14 rounded-full bg-muted/50 flex items-center justify-center">
            <ScrollText className="w-7 h-7 text-muted-foreground/40" />
          </div>
          <div>
            <p className="font-semibold text-muted-foreground">No templates yet</p>
            <p className="text-sm text-muted-foreground/60 mt-1 max-w-xs">
              Create reusable T&amp;C templates and attach them to job requirements.
            </p>
          </div>
          <Button className="mt-2 gap-2" onClick={openCreate}>
            <Plus className="w-4 h-4" /> Create First Template
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {templates.map((t: TCTemplate) => (
            <div
              key={t.id}
              className={`group rounded-xl border bg-card flex flex-col overflow-hidden transition-all hover:shadow-md ${!t.isActive ? "opacity-60" : ""}`}
            >
              {/* Card top accent */}
              <div className={`h-1.5 w-full ${t.isActive ? "bg-primary" : "bg-muted"}`} />

              <div className="p-5 flex flex-col flex-1 gap-3">
                {/* Title row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm leading-snug truncate">{t.name}</h3>
                    {t.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{t.description}</p>
                    )}
                  </div>
                  <Badge
                    variant={t.isActive ? "default" : "secondary"}
                    className={`text-[10px] px-2 py-0 flex-shrink-0 ${t.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100" : ""}`}
                  >
                    {t.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {/* Content preview */}
                <div className="flex-1 bg-muted/40 rounded-lg px-3 py-2.5 border border-border/50 min-h-[64px]">
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {stripHtml(t.content) || <span className="italic text-muted-foreground/50">No content</span>}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60">
                    <Calendar className="w-3 h-3" />
                    <span>Updated {new Date(t.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-7 px-2 text-xs gap-1 ${t.isActive ? "text-muted-foreground hover:text-amber-600 hover:bg-amber-50" : "text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50"}`}
                      onClick={() => updateMutation.mutate({ id: t.id, data: { isActive: !t.isActive } })}
                    >
                      <Power className="w-3 h-3" />
                      {t.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() => openEdit(t)}
                    >
                      <Edit className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                      onClick={() => setDeleteId(t.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) { setEditingId(null); setForm(DEFAULT_FORM); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Template" : "New T&C Template"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Template Name <span className="text-destructive">*</span></Label>
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Standard Recruitment T&C, Premium Service Agreement"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Short Description</Label>
              <Input
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Optional — brief summary shown in selectors"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Terms Content <span className="text-destructive">*</span></Label>
              <RichTextEditor
                value={form.content}
                onChange={content => setForm(f => ({ ...f, content }))}
                placeholder="Enter the full terms and conditions text..."
                minHeight="220px"
              />
            </div>
            <div className="flex items-center gap-2 p-3 bg-muted/40 rounded-lg border">
              <input
                type="checkbox"
                id="tcIsActive"
                checked={form.isActive}
                onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                className="rounded accent-primary"
              />
              <Label htmlFor="tcIsActive" className="cursor-pointer text-sm font-normal">
                <span className="font-medium">Active</span> — make this template available to attach to requirements
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : editingId ? "Update Template" : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this T&amp;C template. Any requirements that have it attached will keep the reference ID, but it will no longer display on proposals.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
