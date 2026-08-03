import { useState, useRef, useEffect } from "react";
import { useI18n } from "@/contexts/i18n-context";
import { MessageCircle, X, Bot, User, Send } from "lucide-react";

interface ChatMsg {
  id: number;
  content: string;
  role: "user" | "assistant";
}

let globalId = 0;

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput("");

    const newUserMsg: ChatMsg = { id: ++globalId, content: userMsg, role: "user" };
    const currentMessages = [...messages, newUserMsg];
    setMessages(currentMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "kimi-latest",
          messages: [
            { role: "system", content: "You are a helpful assistant for Meridian Architecture, a high-end architectural design firm. You help visitors learn about architecture, design principles, and the firm's services. Respond concisely and professionally." },
            ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json() as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const aiContent = data.choices?.[0]?.message?.content || t("chat.welcome");

      setMessages((prev) => [
        ...prev,
        { id: ++globalId, content: aiContent, role: "assistant" },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: ++globalId,
          content: t("chat.error"),
          role: "assistant",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#C4A77D] flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-300"
      >
        {isOpen ? (
          <X size={20} className="text-[#1A1A1A]" />
        ) : (
          <MessageCircle size={20} className="text-[#1A1A1A]" />
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 z-50 flex flex-col"
          style={{
            width: "360px",
            maxWidth: "calc(100vw - 48px)",
            height: "480px",
            background: "#1A1A1A",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "4px",
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-white/10 shrink-0">
            <Bot size={18} className="text-[#C4A77D]" />
            <span className="text-white text-sm font-medium">{t("chat.title")}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            {messages.length === 0 && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-[#C4A77D]" />
                </div>
                <div
                  className="rounded px-3 py-2 text-white/80 text-xs"
                  style={{ background: "rgba(255,255,255,0.05)", maxWidth: "80%" }}
                >
                  {t("chat.welcome")}
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-start gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "assistant" ? "bg-white/5" : "bg-[#C4A77D]/20"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <Bot size={14} className="text-[#C4A77D]" />
                  ) : (
                    <User size={14} className="text-[#C4A77D]" />
                  )}
                </div>
                <div
                  className={`rounded px-3 py-2 text-xs ${
                    msg.role === "assistant"
                      ? "text-white/80"
                      : "text-[#1A1A1A] font-medium"
                  }`}
                  style={{
                    background: msg.role === "assistant" ? "rgba(255,255,255,0.05)" : "#C4A77D",
                    maxWidth: "80%",
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-[#C4A77D]" />
                </div>
                <div className="rounded px-3 py-2 text-white/50 text-xs" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <span className="animate-pulse">{t("chat.thinking")}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/10 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={t("chat.placeholder")}
              className="flex-1 bg-transparent text-white text-xs outline-none placeholder:text-white/30"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="text-[#C4A77D] hover:text-white transition-colors disabled:opacity-30"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
