import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ClipboardList, Search, RefreshCw, Download, ChevronLeft, ChevronRight,
  Briefcase, Users, Building2, FileText, Target, Settings, Star, UserCog,
  MessageSquare, Shield,
} from "lucide-react";

const ENTITY_META: Record<string, { label: string; icon: any; color: string }> = {
  job:          { label: "Job",          icon: Briefcase,    color: "bg-blue-50 text-blue-700 border-blue-200" },
  candidate:    { label: "Candidate",    icon: Users,        color: "bg-green-50 text-green-700 border-green-200" },
  application:  { label: "Application", icon: FileText,     color: "bg-violet-50 text-violet-700 border-violet-200" },
  employer:     { label: "Employer",     icon: Building2,    color: "bg-amber-50 text-amber-700 border-amber-200" },
  lead:         { label: "Lead",         icon: Target,       color: "bg-rose-50 text-rose-700 border-rose-200" },
  requirement:  { label: "Requirement", icon: ClipboardList, color: "bg-orange-50 text-orange-700 border-orange-200" },
  evaluation:   { label: "Evaluation",  icon: Star,         color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  user:         { label: "User",         icon: UserCog,      color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  role:         { label: "Role",         icon: Shield,       color: "bg-slate-100 text-slate-700 border-slate-200" },
  settings:     { label: "Settings",    icon: Settings,     color: "bg-teal-50 text-teal-700 border-teal-200" },
  inbox:        { label: "Inbox",        icon: MessageSquare, color: "bg-sky-50 text-sky-700 border-sky-200" },
};

const ACTION_COLORS: Record<string, string> = {
  created:    "bg-emerald-50 text-emerald-700 border-emerald-200",
  updated:    "bg-blue-50 text-blue-700 border-blue-200",
  deleted:    "bg-red-50 text-red-700 border-red-200",
  converted:  "bg-violet-50 text-violet-700 border-violet-200",
  assigned:   "bg-amber-50 text-amber-700 border-amber-200",
  published:  "bg-green-50 text-green-700 border-green-200",
  closed:     "bg-slate-100 text-slate-600 border-slate-200",
  reopened:   "bg-cyan-50 text-cyan-700 border-cyan-200",
  duplicated: "bg-indigo-50 text-indigo-700 border-indigo-200",
  logged:     "bg-sky-50 text-sky-700 border-sky-200",
};

const ENTITY_TYPES = Object.keys(ENTITY_META);
const PAGE_SIZE = 25;

function formatDate(d: string) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function ActivityLog() {
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("all");
  const [action, setAction] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["activity-log", search, entityType, action, page],
    queryFn: () => {
      const params: Record<string, string> = { page: String(page), limit: String(PAGE_SIZE) };
      if (search.trim()) params.search = search.trim();
      if (entityType !== "all") params.entityType = entityType;
      if (action !== "all") params.action = action;
      return api.getActivityLogs(params);
    },
  });

  const logs: any[] = data?.logs || [];
  const total: number = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const exportCsv = () => {
    if (!logs.length) return;
    const headers = ["Date", "Entity Type", "Entity ID", "Action", "Description", "Performed By"];
    const rows = logs.map((l: any) => [
      formatDate(l.createdAt), l.entityType, l.entityId,
      l.action, l.description, l.performedByName || "System",
    ]);
    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allActions = Array.from(new Set(logs.map((l: any) => l.action))).sort();

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600" /> Activity Log
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Full audit trail of all create, update, and delete actions across the platform.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`w-4 h-4 mr-1.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={!logs.length}>
            <Download className="w-4 h-4 mr-1.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9 h-9 text-sm"
            placeholder="Search descriptions or names…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select value={entityType} onValueChange={v => { setEntityType(v); setPage(1); }}>
          <SelectTrigger className="h-9 w-40 text-sm"><SelectValue placeholder="All entities" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All entities</SelectItem>
            {ENTITY_TYPES.map(t => <SelectItem key={t} value={t}>{ENTITY_META[t].label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={action} onValueChange={v => { setAction(v); setPage(1); }}>
          <SelectTrigger className="h-9 w-36 text-sm"><SelectValue placeholder="All actions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All actions</SelectItem>
            {["created", "updated", "deleted", "converted", "assigned", "published", "closed", "reopened", "duplicated", "logged"].map(a => (
              <SelectItem key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</SelectItem>
            ))}
            {allActions.filter(a => !["created","updated","deleted","converted","assigned","published","closed","reopened","duplicated","logged"].includes(a)).map(a => (
              <SelectItem key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-slate-400 self-center ml-auto">{total.toLocaleString()} total records</span>
      </div>

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 text-sm">Loading activity log…</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No activity records match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-2.5 text-left w-44">Date & Time</th>
                  <th className="px-4 py-2.5 text-left w-28">Entity</th>
                  <th className="px-4 py-2.5 text-left w-24">Action</th>
                  <th className="px-4 py-2.5 text-left">Description</th>
                  <th className="px-4 py-2.5 text-left w-36">Performed By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: any) => {
                  const meta = ENTITY_META[log.entityType] || { label: log.entityType, icon: FileText, color: "bg-slate-100 text-slate-600 border-slate-200" };
                  const Icon = meta.icon;
                  const actionColor = ACTION_COLORS[log.action] || "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <tr key={log.id} className="border-t border-slate-100 hover:bg-slate-50/50 align-top">
                      <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 gap-0.5 ${meta.color}`}>
                          <Icon className="w-2.5 h-2.5" />
                          {meta.label}
                        </Badge>
                        <span className="block text-[11px] text-slate-400 mt-0.5">#{log.entityId}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 ${actionColor}`}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 leading-snug">{log.description}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">
                        {log.performedByName ? (
                          <span className="font-medium">{log.performedByName}</span>
                        ) : (
                          <span className="text-slate-400 italic">System</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Page {page} of {totalPages} &mdash; {total.toLocaleString()} records
            </p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" className="h-7 w-7 p-0" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="h-7 w-7 p-0" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
