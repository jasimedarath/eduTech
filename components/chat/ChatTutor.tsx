"use client";

import { useEffect, useState } from "react";
import { cacheChatMessages } from "@/lib/indexeddb";
import { ChatMessage } from "@/lib/types";

const starterMessages: ChatMessage[] = [
  {
    role: "assistant",
    content:
      "Hi! I am your EquipAI tutor. Ask me about fractions, plants, grammar, or anything else you are learning today.",
  },
];

export function ChatTutor() {
  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages);
  const [input, setInput] = useState("");

  useEffect(() => {
    cacheChatMessages("demo-student", messages).catch(() => undefined);
  }, [messages]);

  async function sendMessage() {
    if (!input.trim()) return;
    const userMessage = { role: "user" as const, content: input };
    const assistantMessage = {
      role: "assistant" as const,
      content: `Let us connect "${input}" to daily life. Think of one simple example from cricket, food, or your classroom, then tell me what part feels confusing. Quick check: what is one key idea you understood?`,
    };
    setMessages((current) => [...current, userMessage, assistantMessage]);
    setInput("");
  }

  return (
    <div className="relative flex min-h-[calc(100vh-120px)] flex-col">
      <div className="flex-1 space-y-3 pb-28">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm shadow-sm ${
              message.role === "assistant"
                ? "bg-white text-stone-800"
                : "ml-auto bg-[linear-gradient(135deg,var(--primary),var(--primary-dark))] text-white"
            }`}
          >
            {message.content}
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          {["Explain with cricket", "Show a story example", "Generate image"].map((chip) => (
            <button key={chip} type="button" className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm">
              {chip}
            </button>
          ))}
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-[calc(74px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-4xl px-4">
        <div className="mx-auto flex max-w-3xl gap-2 rounded-[24px] border border-stone-200 bg-white p-2 shadow-lg">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask your tutor anything"
            className="min-h-12 flex-1 rounded-2xl px-4 outline-none"
          />
          <button type="button" onClick={sendMessage} className="brand-button rounded-2xl px-5 py-3 font-semibold">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
