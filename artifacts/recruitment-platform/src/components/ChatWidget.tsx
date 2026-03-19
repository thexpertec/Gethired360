import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Headphones, Check, Loader2 } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };
type Tab = "ai" | "hr";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("ai");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm the GetHired360 AI Assistant. Ask me anything about your profile, job search, or career advice. You can also switch to the \"Message HR\" tab to contact our support team." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [hrForm, setHrForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [hrSending, setHrSending] = useState(false);
  const [hrSent, setHrSent] = useState(false);

  useEffect(() => {
    const name = localStorage.getItem("candidateName") || "";
    if (name) setHrForm(f => ({ ...f, name }));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendAiMessage = async () => {
    if (!input.trim() || streaming) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setStreaming(true);

    const allMessages = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));

    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const res = await fetch(`${base}/api/chat/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: allMessages }),
      });

      if (!res.ok) throw new Error("Failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        const lines = text.split("\n").filter(l => l.startsWith("data: "));
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              assistantContent += data.content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: assistantContent };
                return updated;
              });
            }
          } catch {}
        }
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble right now. Please try again or contact HR support via the Message HR tab." }]);
    }
    setStreaming(false);
  };

  const sendHrMessage = async () => {
    if (!hrForm.name || !hrForm.email || !hrForm.subject || !hrForm.message) return;
    setHrSending(true);
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
      const candidateId = localStorage.getItem("candidateId");
      const res = await fetch(`${base}/api/chat/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: candidateId ? parseInt(candidateId) : null,
          ...hrForm,
        }),
      });
      if (res.ok) {
        setHrSent(true);
        setTimeout(() => {
          setHrSent(false);
          setHrForm(f => ({ ...f, subject: "", message: "" }));
        }, 3000);
      }
    } catch {}
    setHrSending(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-[4.5rem] z-40 w-12 h-12 sm:w-14 sm:h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all flex items-center justify-center"
        title="Chat with AI"
      >
        {open ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />}
      </button>

      {open && (
        <div className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col bottom-20 sm:bottom-[5.5rem] right-2 sm:right-4 w-[calc(100vw-1rem)] sm:w-[380px] max-h-[calc(100vh-6rem)] sm:max-h-[calc(100vh-7rem)]" style={{ height: "520px" }}>
          <div className="bg-gradient-to-r from-primary to-emerald-500 px-4 py-3 flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
              {tab === "ai" ? <Bot className="w-5 h-5 text-white" /> : <Headphones className="w-5 h-5 text-white" />}
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold text-sm">
                {tab === "ai" ? "AI Assistant" : "Message HR / Support"}
              </h3>
              <p className="text-white/70 text-xs">
                {tab === "ai" ? "Ask me anything" : "Send a message to our team"}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition sm:hidden">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex border-b border-slate-100 shrink-0">
            <button
              onClick={() => setTab("ai")}
              className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${tab === "ai" ? "text-primary border-b-2 border-primary bg-primary/5" : "text-slate-400 hover:text-slate-600"}`}
            >
              <Bot className="w-3.5 h-3.5" /> AI Chat
            </button>
            <button
              onClick={() => setTab("hr")}
              className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${tab === "hr" ? "text-primary border-b-2 border-primary bg-primary/5" : "text-slate-400 hover:text-slate-600"}`}
            >
              <Headphones className="w-3.5 h-3.5" /> Message HR
            </button>
          </div>

          {tab === "ai" ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-primary text-white rounded-br-md"
                          : "bg-slate-100 text-slate-800 rounded-bl-md"
                      }`}
                    >
                      {msg.content || (
                        <span className="inline-flex gap-1">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </span>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4 text-slate-500" />
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t border-slate-100 p-3 shrink-0">
                <form
                  onSubmit={e => { e.preventDefault(); sendAiMessage(); }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    disabled={streaming}
                  />
                  <button
                    type="submit"
                    disabled={streaming || !input.trim()}
                    className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition disabled:opacity-50 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 min-h-0">
              {hrSent ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
                    <Check className="w-8 h-8 text-emerald-500" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">Message Sent!</h4>
                  <p className="text-sm text-slate-500 text-center">Our HR team will get back to you soon via email.</p>
                </div>
              ) : (
                <form onSubmit={e => { e.preventDefault(); sendHrMessage(); }} className="space-y-3">
                  <p className="text-xs text-slate-500 mb-2">
                    Send a direct message to our HR team. We'll respond to your email within 24 hours.
                  </p>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Your Name *</label>
                    <input
                      type="text"
                      value={hrForm.name}
                      onChange={e => setHrForm({ ...hrForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Email *</label>
                    <input
                      type="email"
                      value={hrForm.email}
                      onChange={e => setHrForm({ ...hrForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Subject *</label>
                    <input
                      type="text"
                      value={hrForm.subject}
                      onChange={e => setHrForm({ ...hrForm, subject: e.target.value })}
                      placeholder="e.g., Application Status, Profile Help"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Message *</label>
                    <textarea
                      value={hrForm.message}
                      onChange={e => setHrForm({ ...hrForm, message: e.target.value })}
                      rows={3}
                      placeholder="Describe your question or issue..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={hrSending}
                    className="w-full py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {hrSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Send to HR Team
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
