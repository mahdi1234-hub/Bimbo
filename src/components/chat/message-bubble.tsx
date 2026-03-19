"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FilePreview } from "./file-preview";
import { Bot, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MessageFile {
  id: string;
  name: string;
  type: string;
  size: number;
  preview?: string;
}

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  files?: MessageFile[];
  model?: string;
  timestamp?: Date;
}

export function MessageBubble({ role, content, files, model, timestamp }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className={
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-gradient-to-br from-violet-500 to-purple-600 text-white"
          }
        >
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        {files && files.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-1">
            {files.map((file) => (
              <FilePreview key={file.id} file={file} compact />
            ))}
          </div>
        )}
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "bg-muted rounded-bl-md"
          }`}
        >
          <div className="whitespace-pre-wrap break-words">{content}</div>
        </div>
        <div className="flex items-center gap-2 px-1">
          {model && !isUser && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
              {model.split("/").pop()}
            </Badge>
          )}
          {timestamp && (
            <span className="text-[10px] text-muted-foreground">
              {new Date(timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
