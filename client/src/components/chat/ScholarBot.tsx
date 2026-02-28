import React, { useState, useRef, useEffect } from "react";
import { useChatStream } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

export function ScholarBot({ documentId }: { documentId?: number }) {
  const { messages, isStreaming, sendMessage, isLoadingHistory } = useChatStream(documentId);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  if (!documentId) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4 text-sidebar-foreground/60">
        <Bot className="w-12 h-12 opacity-50" />
        <p className="text-sm font-medium">Select a document to start chatting with ScholarBot</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-sidebar-background border-t border-sidebar-border relative">
      <div className="flex items-center px-4 py-3 border-b border-sidebar-border bg-sidebar-accent/50 shadow-sm z-10">
        <Bot className="w-5 h-5 text-sidebar-primary mr-2" />
        <h3 className="font-semibold text-sidebar-foreground tracking-tight">ScholarBot</h3>
      </div>
      
      <ScrollArea className="flex-1 px-4 py-4" ref={scrollRef}>
        {isLoadingHistory ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-sidebar-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-sidebar-foreground/50">
            <p className="text-sm">I'm ready to answer questions about this document.</p>
          </div>
        ) : (
          <div className="space-y-6 pb-4">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-3 text-sm ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  msg.role === "user" ? "bg-sidebar-primary text-white" : "bg-sidebar-accent text-sidebar-foreground"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`flex flex-col max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
                  <div className={`px-4 py-3 rounded-2xl ${
                    msg.role === "user" 
                      ? "bg-sidebar-primary text-white rounded-tr-sm" 
                      : "bg-sidebar-accent/80 text-sidebar-foreground rounded-tl-sm border border-sidebar-border/50"
                  }`}>
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm prose-invert max-w-none">
                        <ReactMarkdown>{msg.content || ""}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
              <div className="flex gap-3 text-sm flex-row">
                <div className="shrink-0 w-8 h-8 rounded-full bg-sidebar-accent text-sidebar-foreground flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-sidebar-accent/80 text-sidebar-foreground rounded-tl-sm flex items-center">
                  <span className="flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-sidebar-foreground/50 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-sidebar-foreground/50 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-sidebar-foreground/50 rounded-full animate-bounce"></span>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      <form onSubmit={handleSend} className="p-4 border-t border-sidebar-border bg-sidebar-background">
        <div className="relative flex items-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this document..."
            disabled={isStreaming}
            className="pr-12 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/50 focus-visible:ring-sidebar-primary rounded-full"
          />
          <Button 
            type="submit" 
            size="icon"
            disabled={!input.trim() || isStreaming}
            className="absolute right-1 w-8 h-8 rounded-full bg-sidebar-primary hover:bg-sidebar-primary/90 text-white"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
