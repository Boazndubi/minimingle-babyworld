"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hi! 👋 I can help you find products, check delivery fees, or track an order. What do you need?",
};

function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="underline break-all">
            {p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // skip the greeting so the conversation sent to the AI starts with the customer
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      const data = await res.json();
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            data.reply ||
            data.error ||
            "Sorry, something went wrong. Please WhatsApp us on +254 112 815 454.",
        },
      ]);
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Connection problem. Please try again or WhatsApp us on +254 112 815 454." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[28rem] max-h-[75vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-pink-600 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">MiniMingle Assistant</p>
              <p className="text-xs opacity-90">Ask about products, delivery or orders</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="text-xl leading-none">
              ×
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 " +
                    (m.role === "user" ? "bg-pink-600 text-white" : "bg-gray-100 text-gray-900")
                  }
                >
                  <Linkified text={m.content} />
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-gray-500">Typing…</div>}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-gray-200 p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Type your question…"
              className="flex-1 rounded-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-pink-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open chat"
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-pink-600 text-2xl text-white shadow-lg hover:bg-pink-700"
      >
        {open ? "×" : "💬"}
      </button>
    </>
  );
}