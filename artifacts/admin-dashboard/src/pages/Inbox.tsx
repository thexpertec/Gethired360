import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Search, Send, MessageSquare, MessageCircle, Instagram, Globe,
  Inbox as InboxIcon, CheckCircle2, Ban, Trash2, RefreshCw, ExternalLink,
} from "lucide-react";

const CHANNEL_META: Record<string, { label: string; icon: any; color: string }> = {
  whatsapp: { label: "WhatsApp", icon: MessageSquare, color: "text-green-600 bg-green-50 border-green-200" },
  messenger: { label: "Messenger", icon: MessageCircle, color: "text-blue-600 bg-blue-50 border-blue-200" },
  instagram: { label: "Instagram", icon: Instagram, color: "text-pink-600 bg-pink-50 border-pink-200" },
  webchat: { label: "Web Chat", icon: Globe, color: "text-slate-600 bg-slate-50 border-slate-200" },
};

const STATUS_TABS = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "spam", label: "Spam" },
  { value: "all", label: "All" },
];

function formatTime(d: string | Date | null) {
  if (!d) return "";
  const dt = new Date(d);
  const now = new Date();
  const sameDay = dt.toDateString() === now.toDateString();
  if (sameDay) return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const diffDays = Math.floor((+now - +dt) / 86400000);
  if (diffDays < 7) return dt.toLocaleDateString([], { weekday: "short" });
  return dt.toLocaleDateString();
}

export default function Inbox() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("open");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const { data: listData, isLoading: loadingList, refetch: refetchList } = useQuery({
    queryKey: ["inbox-conversations", channelFilter, statusFilter, search],
    queryFn: () => api.getInboxConversations({ channel: channelFilter, status: statusFilter, search }),
    refetchInterval: 15000,
  });

  const conversations = listData?.items ?? [];
  const counts = listData?.counts ?? { total: 0, open: 0, resolved: 0, unread: 0, byChannel: {} };

  // Auto-select first conversation
  useEffect(() => {
    if (!selectedId && conversations.length > 0) setSelectedId(conversations[0].id);
  }, [conversations, selectedId]);

  const { data: detail, refetch: refetchDetail } = useQuery({
    queryKey: ["inbox-conversation", selectedId],
    queryFn: () => api.getInboxConversation(selectedId!),
    enabled: !!selectedId,
    refetchInterval: 8000,
  });

  useEffect(() => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [detail?.messages?.length]);

  const sendMutation = useMutation({
    mutationFn: ({ id, text }: { id: number; text: string }) => api.sendInboxMessage(id, text),
    onSuccess: () => {
      setDraft("");
      refetchDetail();
      refetchList();
    },
    onError: (e: any) => toast({ title: "Send failed", description: e?.message, variant: "destructive" }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.setConversationStatus(id, status),
    onSuccess: () => { refetchDetail(); refetchList(); toast({ title: "Conversation updated" }); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteConversation(id),
    onSuccess: () => { setSelectedId(null); refetchList(); toast({ title: "Conversation deleted" }); },
  });

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !selectedId) return;
    sendMutation.mutate({ id: selectedId, text });
  };

  const selected = detail?.conversation;
  const messages = detail?.messages ?? [];
  const lead = detail?.lead;

  const channelTabs = useMemo(() => ([
    { value: "all", label: "All", count: counts.total },
    ...Object.keys(CHANNEL_META).map((c) => ({ value: c, label: CHANNEL_META[c].label, count: counts.byChannel?.[c] ?? 0 })),
  ]), [counts]);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-background">
      {/* Sidebar list */}
      <div className="w-[360px] border-r border-border flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold flex items-center gap-2"><InboxIcon className="w-5 h-5" /> Inbox</h1>
            <Button variant="ghost" size="icon" onClick={() => refetchList()} title="Refresh">
              <RefreshCw className={`w-4 h-4 ${loadingList ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="pl-8 h-9"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {channelTabs.map((t) => (
              <button
                key={t.value}
                onClick={() => setChannelFilter(t.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap border transition-colors ${
                  channelFilter === t.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted border-border text-muted-foreground"
                }`}
              >
                {t.label} <span className="opacity-60 ml-1">{t.count}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setStatusFilter(t.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  statusFilter === t.value
                    ? "bg-secondary text-secondary-foreground border-border"
                    : "bg-background hover:bg-muted border-border text-muted-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingList && <div className="p-4 text-sm text-muted-foreground">Loading…</div>}
          {!loadingList && conversations.length === 0 && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <InboxIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No conversations yet.
            </div>
          )}
          {conversations.map((c: any) => {
            const meta = CHANNEL_META[c.channel] || { label: c.channel, icon: MessageSquare, color: "" };
            const Icon = meta.icon;
            const isActive = c.id === selectedId;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`w-full text-left px-4 py-3 border-b border-border hover:bg-muted/40 transition-colors ${
                  isActive ? "bg-muted/60" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border flex-shrink-0 ${meta.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">
                        {c.externalUserName || c.externalUserPhone || c.externalUserId}
                      </p>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatTime(c.lastMessageAt)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{c.lastMessageText || "—"}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Badge variant="secondary" className="text-[10px] py-0 h-4 px-1.5">{meta.label}</Badge>
                      {c.unreadCount > 0 && (
                        <Badge className="text-[10px] py-0 h-4 px-1.5 bg-primary">{c.unreadCount}</Badge>
                      )}
                      {c.status !== "open" && (
                        <Badge variant="outline" className="text-[10px] py-0 h-4 px-1.5 capitalize">{c.status}</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {!selected && (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Select a conversation to view messages.
          </div>
        )}
        {selected && (
          <>
            <div className="border-b border-border px-5 py-3 flex items-center justify-between gap-3 bg-card flex-shrink-0">
              <div className="min-w-0">
                <h2 className="font-semibold text-sm truncate">
                  {selected.externalUserName || selected.externalUserPhone || selected.externalUserId}
                </h2>
                <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-[10px] py-0 h-4 px-1.5">{CHANNEL_META[selected.channel]?.label || selected.channel}</Badge>
                  {selected.externalUserPhone && <span>{selected.externalUserPhone}</span>}
                  {selected.externalUserEmail && <span>{selected.externalUserEmail}</span>}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {lead && (
                  <Link href={`/leads/${lead.id}`} className="text-xs text-primary hover:underline flex items-center gap-1">
                    Lead #{lead.id} <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
                {selected.status !== "resolved" && (
                  <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: selected.id, status: "resolved" })}>
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Resolve
                  </Button>
                )}
                {selected.status !== "spam" && (
                  <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: selected.id, status: "spam" })}>
                    <Ban className="w-4 h-4 mr-1" /> Spam
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => { if (confirm("Delete this conversation? This cannot be undone.")) deleteMutation.mutate(selected.id); }}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-muted/20">
              {messages.map((m: any) => (
                <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] rounded-lg px-3 py-2 text-sm shadow-sm ${
                      m.direction === "out"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border"
                    }`}
                  >
                    {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                    {m.mediaUrl && (
                      <a href={m.mediaUrl} target="_blank" rel="noreferrer" className="text-xs underline opacity-80 block mt-1">
                        [{m.mediaType || "media"}]
                      </a>
                    )}
                    <div className="flex items-center gap-2 mt-1 opacity-60 text-[10px]">
                      <span>{formatTime(m.occurredAt)}</span>
                      {m.direction === "out" && m.sentByAdminName && <span>· {m.sentByAdminName}</span>}
                      {m.status === "failed" && <span className="text-red-300">· failed</span>}
                    </div>
                    {m.errorMessage && <p className="text-[10px] text-red-200 mt-1">{m.errorMessage}</p>}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-border p-3 bg-card flex items-end gap-2 flex-shrink-0">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={2}
                placeholder={`Reply on ${CHANNEL_META[selected.channel]?.label || selected.channel}…`}
                className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <Button onClick={handleSend} disabled={!draft.trim() || sendMutation.isPending}>
                <Send className="w-4 h-4 mr-1" /> Send
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
