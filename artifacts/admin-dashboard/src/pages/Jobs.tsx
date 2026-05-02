import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Plus, MoreVertical, Copy, Trash2, Eye, Pencil, MapPin, Clock, Users, ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const params: Record<string, string> = { page: String(page), limit: "15" };
  if (search) params.search = search;
  if (statusFilter !== "all") params.status = statusFilter;
  if (typeFilter !== "all") params.jobType = typeFilter;

  const { data, isLoading } = useQuery({
    queryKey: ["jobs", params],
    queryFn: () => api.getJobs(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast({ title: "Job deleted" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: number) => api.duplicateJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast({ title: "Job duplicated" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateJobStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
  });

  const bulkMutation = useMutation({
    mutationFn: ({ action }: { action: string }) => api.bulkAction(selected, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setSelected([]);
      toast({ title: "Bulk action completed" });
    },
  });

  const jobs = data?.jobs || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;

  const toggleSelect = (id: number) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => {
    if (selected.length === jobs.length) setSelected([]);
    else setSelected(jobs.map((j: any) => j.id));
  };

  return (
    <div className="p-6 space-y-4 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Jobs</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} total jobs</p>
        </div>
        <Link href="/jobs/new">
          <Button size="sm"><Plus className="w-4 h-4 mr-1.5" /> Post New Job</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search jobs..." className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="w-4 h-4 mr-1.5" /> Filters {(statusFilter !== "all" || typeFilter !== "all") && <span className="ml-1 w-1.5 h-1.5 bg-primary rounded-full" />}
            </Button>
            {selected.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">{selected.length} selected</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => bulkMutation.mutate({ action: "open" })}>Open Selected</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => bulkMutation.mutate({ action: "close" })}>Close Selected</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => bulkMutation.mutate({ action: "delete" })}>Delete Selected</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {showFilters && (
            <div className="flex items-center gap-3 mt-3 pt-3 border-t flex-wrap">
              <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Job Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                </SelectContent>
              </Select>
              {(statusFilter !== "all" || typeFilter !== "all") && (
                <Button variant="ghost" size="sm" onClick={() => { setStatusFilter("all"); setTypeFilter("all"); }}>
                  <X className="w-3.5 h-3.5 mr-1" /> Clear
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-3 w-10"><Checkbox checked={jobs.length > 0 && selected.length === jobs.length} onCheckedChange={toggleAll} /></th>
                <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase">Job</th>
                <th className="p-3 text-left text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Location</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Type</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Apps</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase">Status</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground uppercase hidden xl:table-cell">Deadline</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b"><td colSpan={8} className="p-4"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
                ))
              ) : jobs.length === 0 ? (
                <tr><td colSpan={8} className="p-12 text-center text-muted-foreground text-sm">No jobs found</td></tr>
              ) : (
                jobs.map((job: any) => (
                  <tr key={job.id} className="border-b hover:bg-muted/20 transition-colors group">
                    <td className="p-3"><Checkbox checked={selected.includes(job.id)} onCheckedChange={() => toggleSelect(job.id)} /></td>
                    <td className="p-3">
                      <Link href={`/jobs/${job.id}`}>
                        <span className="text-sm font-medium hover:text-primary cursor-pointer">{job.title}</span>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">{job.company} {job.jobCategory && `· ${job.jobCategory}`}</p>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5" />{job.location || "—"}
                      </div>
                    </td>
                    <td className="p-3 text-center hidden lg:table-cell"><span className="text-xs text-muted-foreground">{job.jobType}</span></td>
                    <td className="p-3 text-center hidden lg:table-cell">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm font-medium">{job.applicantsCount}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center"><StatusBadge status={job.status} /></td>
                    <td className="p-3 text-center hidden xl:table-cell">
                      {job.applicationDeadline ? (
                        <div className="text-xs">
                          <span className={job.daysToDeadline !== null && job.daysToDeadline <= 3 ? "text-destructive font-medium" : "text-muted-foreground"}>
                            {job.daysToDeadline !== null && job.daysToDeadline >= 0 ? `${job.daysToDeadline}d left` : job.daysToDeadline !== null && job.daysToDeadline < 0 ? "Expired" : new Date(job.applicationDeadline).toLocaleDateString()}
                          </span>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 hover:bg-muted rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/jobs/${job.id}`)}><Eye className="w-3.5 h-3.5 mr-2" /> View</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate(`/jobs/${job.id}/edit`)}><Pencil className="w-3.5 h-3.5 mr-2" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => duplicateMutation.mutate(job.id)}><Copy className="w-3.5 h-3.5 mr-2" /> Duplicate</DropdownMenuItem>
                          {job.status === "draft" && <DropdownMenuItem onClick={() => statusMutation.mutate({ id: job.id, status: "open" })}>Publish</DropdownMenuItem>}
                          {job.status === "open" && <DropdownMenuItem onClick={() => statusMutation.mutate({ id: job.id, status: "closed" })}>Close</DropdownMenuItem>}
                          {job.status === "closed" && <DropdownMenuItem onClick={() => statusMutation.mutate({ id: job.id, status: "open" })}>Reopen</DropdownMenuItem>}
                          <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(job.id)}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    draft: "bg-amber-50 text-amber-700 border-amber-200",
    closed: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
}
