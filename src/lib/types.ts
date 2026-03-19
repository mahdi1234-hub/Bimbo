export interface FileAttachment {
  id: string;
  name: string;
  type: FileType;
  mimeType: string;
  size: number;
  base64?: string; // For images/video frames
  extractedText?: string; // For PDF/DOCX
}

export type FileType = "pdf" | "docx" | "image" | "video" | "unknown";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  files?: FileAttachment[];
  timestamp: Date;
  model?: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
}
