"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { Bot, Sparkles } from "lucide-react";

interface MessageFile {
  id: string;
  name: string;
  type: string;
  size: number;
  preview?: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  files?: MessageFile[];
  model?: string;
  timestamp: Date;
}

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = useCallback(
    async (message: string, files: File[]) => {
      const userFiles: MessageFile[] = files.map((f) => {
        const ext = f.name.toLowerCase().split(".").pop() || "";
        let type = "unknown";
        if (ext === "pdf") type = "pdf";
        else if (ext === "docx" || ext === "doc") type = "docx";
        else if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) type = "image";
        else if (["mp4", "webm", "avi", "mov"].includes(ext)) type = "video";

        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: f.name,
          type,
          size: f.size,
          preview: type === "image" ? URL.createObjectURL(f) : undefined,
        };
      });

      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "user",
        content: message,
        files: userFiles.length > 0 ? userFiles : undefined,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const formData = new FormData();
        formData.append("message", message);
        formData.append("sessionId", sessionId);
        formData.append(
          "history",
          JSON.stringify(
            messages.map((m) => ({
              role: m.role,
              content: m.content,
            }))
          )
        );

        for (const file of files) {
          formData.append("files", file);
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const assistantMessage: Message = {
          id: `msg-${Date.now()}-assistant`,
          role: "assistant",
          content: data.content || "Sorry, I could not generate a response.",
          model: data.model,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const errorMessage: Message = {
          id: `msg-${Date.now()}-error`,
          role: "assistant",
          content: `Error: ${error instanceof Error ? error.message : "Failed to get response"}. Please try again.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, sessionId]
  );

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-lg font-semibold">Multimodal AI Chat</h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700 dark:bg-green-900 dark:text-green-300">
            Connected
          </span>
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-4" ref={scrollRef}>
        <div className="mx-auto max-w-3xl py-6 space-y-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Multimodal AI Assistant</h2>
              <p className="text-sm text-muted-foreground max-w-md">
                Upload PDFs, Word documents, images, or videos and ask questions about them.
                I can analyze multiple files at once and provide detailed responses.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors">
                  <p className="font-medium mb-1">PDF & Word Documents</p>
                  <p className="text-muted-foreground">Extract and analyze text content with RAG</p>
                </div>
                <div className="rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors">
                  <p className="font-medium mb-1">Images & Vision</p>
                  <p className="text-muted-foreground">Analyze images using Llama 4 Scout vision</p>
                </div>
                <div className="rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors">
                  <p className="font-medium mb-1">Video Analysis</p>
                  <p className="text-muted-foreground">Process and understand video content</p>
                </div>
                <div className="rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors">
                  <p className="font-medium mb-1">Batch Upload</p>
                  <p className="text-muted-foreground">Upload multiple files simultaneously</p>
                </div>
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              files={msg.files}
              model={msg.model}
              timestamp={msg.timestamp}
            />
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="mx-auto w-full max-w-3xl">
        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
}
