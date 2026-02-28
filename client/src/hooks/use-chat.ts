import { useState, useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Message } from "@shared/schema";

export function useChatHistory(documentId?: number) {
  return useQuery<Message[]>({
    queryKey: [api.chat.history.path, documentId],
    queryFn: async () => {
      if (!documentId) return [];
      const url = buildUrl(api.chat.history.path, { documentId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chat history");
      const data = await res.json();
      return api.chat.history.responses[200].parse(data);
    },
    enabled: !!documentId,
  });
}

export function useChatStream(documentId?: number) {
  const queryClient = useQueryClient();
  const historyQuery = useChatHistory(documentId);
  const [messages, setMessages] = useState<Partial<Message>[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  // Sync historical messages when they load
  useEffect(() => {
    if (historyQuery.data && !isStreaming) {
      setMessages(historyQuery.data);
    }
  }, [historyQuery.data, isStreaming]);

  const sendMessage = useCallback(async (content: string) => {
    if (!documentId || !content.trim()) return;

    setIsStreaming(true);
    
    // Optimistic UI updates
    setMessages((prev) => [
      ...prev, 
      { role: "user", content, documentId },
      { role: "assistant", content: "", documentId }
    ]);

    try {
      const url = buildUrl(api.chat.sendMessage.path, { documentId });
      const validatedInput = api.chat.sendMessage.input.parse({ content });
      
      const res = await fetch(url, {
        method: api.chat.sendMessage.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to send message");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                
                if (data.content) {
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastMsg = newMsgs[newMsgs.length - 1];
                    if (lastMsg && lastMsg.role === "assistant") {
                      lastMsg.content += data.content;
                    }
                    return newMsgs;
                  });
                }
                
                if (data.done) {
                  setIsStreaming(false);
                  queryClient.invalidateQueries({ queryKey: [api.chat.history.path, documentId] });
                }
              } catch (e) {
                console.error("Failed to parse SSE chunk", e);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Stream error:", error);
      setIsStreaming(false);
      // Let user know something went wrong
      setMessages((prev) => {
        const newMsgs = [...prev];
        const lastMsg = newMsgs[newMsgs.length - 1];
        if (lastMsg && lastMsg.role === "assistant" && !lastMsg.content) {
          lastMsg.content = "I'm sorry, I encountered an error. Please try again.";
        }
        return newMsgs;
      });
    }
  }, [documentId, queryClient]);

  return {
    messages,
    isStreaming,
    sendMessage,
    isLoadingHistory: historyQuery.isLoading
  };
}
