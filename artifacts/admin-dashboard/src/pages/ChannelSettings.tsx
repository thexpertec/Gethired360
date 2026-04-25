import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  MessageSquare, MessageCircle, Instagram, Globe, Save, Copy, Check, AlertCircle, CheckCircle2,
} from "lucide-react";

type ChannelKey = "whatsapp" | "messenger" | "instagram" | "webchat";

const CHANNEL_FIELDS: Record<ChannelKey, { label: string; icon: any; color: string; fields: { key: string; label: string; secret?: boolean; placeholder?: string; help?: string }[]; webhookPath: string; help: string }> = {
  whatsapp: {
    label: "WhatsApp Business",
    icon: MessageSquare,
    color: "text-green-600",
    webhookPath: "/api/webhooks/whatsapp",
    help: "From Meta Business Suite → WhatsApp → API Setup. After saving, paste the webhook URL and verify token into Meta's Webhook configuration.",
    fields: [
      { key: "phoneNumberId", label: "Phone Number ID", placeholder: "1234567890" },
      { key: "wabaId", label: "WhatsApp Business Account ID", placeholder: "1098765432" },
      { key: "accessToken", label: "Access Token", secret: true, placeholder: "EAAG…" },
      { key: "appSecret", label: "App Secret (for signature verification)", secret: true, placeholder: "abc123…" },
      { key: "businessName", label: "Business Display Name", placeholder: "GetHired360" },
    ],
  },
  messenger: {
    label: "Facebook Messenger",
    icon: MessageCircle,
    color: "text-blue-600",
    webhookPath: "/api/webhooks/messenger",
    help: "From Meta for Developers → your App → Messenger Settings. Subscribe the page to messages, message_postbacks events.",
    fields: [
      { key: "pageId", label: "Facebook Page ID", placeholder: "123456789" },
      { key: "pageAccessToken", label: "Page Access Token", secret: true, placeholder: "EAAG…" },
      { key: "appSecret", label: "App Secret", secret: true, placeholder: "abc123…" },
    ],
  },
  instagram: {
    label: "Instagram DMs",
    icon: Instagram,
    color: "text-pink-600",
    webhookPath: "/api/webhooks/instagram",
    help: "Instagram Business account connected to a Facebook Page. Subscribe to messages, messaging_postbacks via the Instagram product in your Meta App.",
    fields: [
      { key: "igBusinessId", label: "Instagram Business Account ID", placeholder: "1789…" },
      { key: "pageId", label: "Linked Facebook Page ID", placeholder: "123456789" },
      { key: "pageAccessToken", label: "Page Access Token", secret: true, placeholder: "EAAG…" },
      { key: "appSecret", label: "App Secret", secret: true, placeholder: "abc123…" },
    ],
  },
  webchat: {
    label: "Website Chat Widget",
    icon: Globe,
    color: "text-slate-600",
    webhookPath: "/api/webhooks/webchat",
    help: "The website chat widget posts directly into your inbox using a session ID. Toggle it on to start collecting conversations from your site.",
    fields: [
      { key: "greeting", label: "Greeting message", placeholder: "Hi! How can we help you today?" },
      { key: "primaryColor", label: "Primary color (hex)", placeholder: "#0ea5e9" },
    ],
  },
};

function buildWebhookUrl(path: string) {
  if (typeof window === "undefined") return path;
  return `${window.location.protocol}//${window.location.host}${path}`;
}

export default function ChannelSettings() {
  const { toast } = useToast();
  const { data: channels = [], refetch, isLoading } = useQuery({ queryKey: ["channels"], queryFn: () => api.getChannels() });
  const [active, setActive] = useState<ChannelKey>("whatsapp");

  const channel = channels.find((c: any) => c.channel === active);
  const meta = CHANNEL_FIELDS[active];

  const [form, setForm] = useState<Record<string, any>>({});
  const [enabled, setEnabled] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!channel) return;
    setForm({ ...(channel.config || {}) });
    setEnabled(!!channel.isEnabled);
    setDisplayName(channel.displayName || meta.label);
  }, [active, channel?.id]);

  const saveMutation = useMutation({
    mutationFn: () => api.updateChannel(active, { displayName, isEnabled: enabled, config: form }),
    onSuccess: () => { toast({ title: "Channel saved" }); refetch(); },
    onError: (e: any) => toast({ title: "Save failed", description: e?.message, variant: "destructive" }),
  });

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Channel Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect your messaging channels here. Once enabled, inbound messages flow into the Inbox.
        </p>
      </div>

      <div className="flex gap-2 border-b border-border mb-6 overflow-x-auto">
        {(Object.keys(CHANNEL_FIELDS) as ChannelKey[]).map((c) => {
          const m = CHANNEL_FIELDS[c];
          const Icon = m.icon;
          const ch = channels.find((x: any) => x.channel === c);
          const isOn = !!ch?.isEnabled;
          return (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                active === c
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`w-4 h-4 ${m.color}`} />
              {m.label}
              {isOn ? <Badge variant="secondary" className="text-[10px] py-0 h-4">on</Badge> : null}
            </button>
          );
        })}
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

      {channel && meta && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-semibold flex items-center gap-2">
                    <meta.icon className={`w-5 h-5 ${meta.color}`} /> {meta.label}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">{meta.help}</p>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                  Enabled
                </label>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Display Name</label>
                  <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1" />
                </div>
                {meta.fields.map((f) => (
                  <div key={f.key}>
                    <label className="text-xs font-medium text-muted-foreground">{f.label}</label>
                    <Input
                      type={f.secret ? "password" : "text"}
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="mt-1 font-mono text-xs"
                    />
                    {f.secret && typeof form[f.key] === "string" && form[f.key].startsWith("••••") && (
                      <p className="text-[10px] text-muted-foreground mt-1">Saved value masked. Leave blank to keep, or paste a new value to replace.</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-5">
                <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                  <Save className="w-4 h-4 mr-1" /> Save changes
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                {channel.lastVerifiedAt ? (
                  <><CheckCircle2 className="w-4 h-4 text-green-600" /> Webhook</>
                ) : (
                  <><AlertCircle className="w-4 h-4 text-amber-500" /> Webhook (not verified yet)</>
                )}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Callback URL</label>
                  <div className="flex gap-1 mt-1">
                    <Input readOnly value={buildWebhookUrl(meta.webhookPath)} className="font-mono text-xs" />
                    <Button variant="outline" size="icon" onClick={() => copy("url", buildWebhookUrl(meta.webhookPath))}>
                      {copied === "url" ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                {(active === "whatsapp" || active === "messenger" || active === "instagram") && (
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Verify Token</label>
                    <div className="flex gap-1 mt-1">
                      <Input readOnly value={channel.webhookVerifyToken || "(saved on first save)"} className="font-mono text-xs" />
                      {channel.webhookVerifyToken && (
                        <Button variant="outline" size="icon" onClick={() => copy("token", channel.webhookVerifyToken)}>
                          {copied === "token" ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">Paste these into the webhook configuration in Meta's developer console.</p>
                  </div>
                )}
                {channel.lastVerifiedAt && (
                  <p className="text-[11px] text-muted-foreground">Verified at {new Date(channel.lastVerifiedAt).toLocaleString()}</p>
                )}
                {channel.lastError && (
                  <p className="text-[11px] text-red-600">Last error: {channel.lastError}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
