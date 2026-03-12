"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, MessageCircle } from "lucide-react";
import TooltipParser from "./TooltipParser";

interface CoPilotChatProps {
  analysisContext?: any;
  mode?: "session" | "standalone";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SESSION_QUICK_PROMPTS = [
  "What should I work on next?",
  "How do I improve this transition?",
  "What instruments am I missing?",
  "Is this arrangement typical for the genre?",
];

const STANDALONE_QUICK_PROMPTS = [
  "What chord progression works for this genre?",
  "How do I build tension before a drop?",
  "My verse feels empty — what should I add?",
  "Help me plan an arrangement structure",
];

const INITIAL_SESSION_MESSAGE =
  "I've reviewed your track and coaching analysis. What questions do you have about the feedback, or what would you like help with next?";

const INITIAL_STANDALONE_MESSAGE =
  "I'm your production coach. Ask me anything about arrangement, sound design, finishing tracks, or genre-specific techniques. What are you working on?";

export default function CoPilotChat({
  analysisContext,
  mode = "session",
}: CoPilotChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        mode === "session" ? INITIAL_SESSION_MESSAGE : INITIAL_STANDALONE_MESSAGE,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // Track whether the last assistant message is actively streaming
  const [isStreaming, setIsStreaming] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (instant?: boolean) => {
    if (chatScrollRef.current) {
      if (instant) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      } else {
        chatScrollRef.current.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }
  };

  useEffect(() => {
    if (messages.length > 1) {
      scrollToBottom(isLoading);
    }
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent, presetPrompt?: string) => {
    if (e) e.preventDefault();
    const textToSend = presetPrompt || input;

    if (!textToSend.trim() || isLoading) return;

    const newUserMessage: Message = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, newUserMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const apiRoute =
        mode === "standalone" ? "/api/chat/standalone" : "/api/chat";

      const bodyMessages = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
      bodyMessages.push(newUserMessage);

      const requestBody =
        mode === "standalone"
          ? { messages: bodyMessages }
          : { messages: bodyMessages, contextData: analysisContext };

      const response = await fetch(apiRoute, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.error === "RATE_LIMIT") {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: errorData.message || "Daily message limit reached. Upgrade to Pro for unlimited chat.",
            },
          ]);
          setIsLoading(false);
          return;
        }
        throw new Error(response.statusText);
      }

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let assistantResponse = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      setIsStreaming(true);

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunkValue = decoder.decode(value, { stream: true });
        assistantResponse += chunkValue;

        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = assistantResponse;
          return newMessages;
        });
      }

      setIsStreaming(false);
    } catch {
      setIsStreaming(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection error. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts =
    mode === "session" ? SESSION_QUICK_PROMPTS : STANDALONE_QUICK_PROMPTS;

  return (
    <div className="w-full bg-surface/40 border border-border-subtle shadow-2xl backdrop-blur-xl rounded-2xl flex flex-col h-[550px] relative overflow-hidden">
      {/* Streaming cursor keyframe — injected once into the document */}
      <style>{`
        @keyframes leetrack-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .leetrack-cursor {
          display: inline-block;
          width: 2px;
          height: 0.9em;
          background: currentColor;
          margin-left: 2px;
          vertical-align: text-bottom;
          animation: leetrack-blink 0.8s step-start infinite;
        }
      `}</style>

      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header — no longer contains quick prompt chips */}
      <div className="p-4 border-b border-border-subtle bg-surface/50 backdrop-blur-md flex items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/50 text-primary flex items-center justify-center shadow-[0_0_12px_rgba(166,236,224,0.15)]">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-foreground text-sm tracking-wide">
              Leetrack Coach
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
              </span>
              <span className="font-mono text-[10px] text-muted uppercase tracking-widest">
                Online
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={chatScrollRef}
        className="flex-1 overflow-y-auto p-5 space-y-5 z-10"
      >
        {messages.map((msg, idx) => {
          // Show a streaming cursor on the last assistant message while streaming
          const isLastMessage = idx === messages.length - 1;
          const showCursor =
            isStreaming && isLastMessage && msg.role === "assistant";

          return (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 shrink-0 rounded-full bg-surface border border-primary/30 flex items-center justify-center shadow-[0_0_8px_rgba(166,236,224,0.08)] mt-1">
                  <Bot className="w-3.5 h-3.5 text-primary" />
                </div>
              )}

              <div
                className={`max-w-[80%] px-4 py-3 font-sans text-sm leading-relaxed shadow-sm ${
                  msg.role === "user"
                    ? "bg-primary text-background rounded-2xl rounded-tr-sm font-medium"
                    : "bg-surface/80 border border-border-subtle text-foreground rounded-2xl rounded-tl-sm backdrop-blur-sm"
                }`}
              >
                {msg.role === "assistant" ? (
                  <>
                    <TooltipParser text={msg.content} />
                    {showCursor && (
                      <span
                        className="leetrack-cursor opacity-80"
                        aria-hidden="true"
                      />
                    )}
                  </>
                ) : (
                  msg.content
                )}
              </div>

              {msg.role === "user" && (
                <div className="w-7 h-7 shrink-0 rounded-full bg-surface border border-muted/30 flex items-center justify-center shadow-sm mt-1">
                  <User className="w-3.5 h-3.5 text-muted" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && !isStreaming && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 shrink-0 rounded-full bg-surface border border-primary/30 flex items-center justify-center mt-1">
              <Bot className="w-3.5 h-3.5 text-primary animate-pulse" />
            </div>
            <div className="bg-surface/80 border border-border-subtle px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-primary/80 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
              <span className="text-[10px] text-muted font-mono ml-1 uppercase tracking-widest">
                Coaching...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom area: quick prompt chips + input */}
      <div className="border-t border-border-subtle bg-surface/50 backdrop-blur-md z-10">
        {/* Quick prompt chips — horizontal scroll strip above input */}
        <div className="flex gap-2 overflow-x-auto px-3 pt-2.5 pb-0 scrollbar-none">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(undefined, prompt)}
              disabled={isLoading}
              className="shrink-0 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs text-muted hover:bg-white/[0.08] hover:text-foreground transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap font-sans"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => handleSend(e)}
          className="p-3"
        >
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your coach anything..."
              className="w-full bg-background border border-border-subtle rounded-full pl-5 pr-12 py-3 font-sans text-sm text-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all placeholder:text-muted/50"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 rounded-full bg-surface border border-border-subtle text-muted hover:text-primary hover:border-primary/50 disabled:opacity-50 disabled:hover:text-muted transition-all shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
