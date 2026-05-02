import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, ScrollText, ToggleLeft, ToggleRight } from "lucide-react";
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

  const openCreate = () => {
    setForm(DEFAULT_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };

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

  return (
    <div className="p-6 space-y-5 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Terms &amp; Conditions Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Create reusable T&amp;C templates to attach to job requirements</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> New Template
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center">
            <ScrollText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-medium text-muted-foreground">No templates yet</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Create reusable T&amp;C templates and attach them to requirements.</p>
            <Button className="mt-5 gap-2" onClick={openCreate}><Plus className="w-4 h-4" /> New Template</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {templates.map((t: TCTemplate) => (
            <Card key={t.id} className={!t.isActive ? "opacity-60" : ""}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-sm">{t.name}</h3>
                      <Badge variant={t.isActive ? "default" : "secondary"} className="text-[10px] py-0">
                        {t.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {t.description && (
                      <p className="text-xs text-muted-foreground mb-1.5">{t.description}</p>
                    )}
                    <p className="text-xs text-slate-600 line-clamp-3 whitespace-pre-wrap leading-relaxed">{t.content}</p>
                    <p className="text-[10px] text-muted-foreground/50 mt-2">
                      Last updated {new Date(t.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0 pt-0.5">
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8"
                      onClick={() => updateMutation.mutate({ id: t.id, data: { isActive: !t.isActive } })}
                      title={t.isActive ? "Deactivate" : "Activate"}
                    >
                      {t.isActive
                        ? <ToggleRight className="w-4 h-4 text-primary" />
                        : <ToggleLeft className="w-4 h-4 text-muted-foreground" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(t)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(t.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
              <Textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="Enter the full terms and conditions text. Lines starting with - • * will be shown as bullet points on the proposal."
                rows={12}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">Tip: Lines starting with -, •, or * are rendered as bullet points on the proposal page.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="tcIsActive"
                checked={form.isActive}
                onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                className="rounded"
              />
              <Label htmlFor="tcIsActive" className="cursor-pointer text-sm">Active (available to attach to requirements)</Label>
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
