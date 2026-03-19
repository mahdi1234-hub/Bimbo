"use client";

import { FileText, Image as ImageIcon, Video, File, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface FilePreviewProps {
  file: {
    id: string;
    name: string;
    type: string;
    size: number;
    preview?: string;
  };
  onRemove?: (id: string) => void;
  compact?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(type: string) {
  switch (type) {
    case "pdf":
      return <FileText className="h-4 w-4 text-red-500" />;
    case "docx":
      return <FileText className="h-4 w-4 text-blue-500" />;
    case "image":
      return <ImageIcon className="h-4 w-4 text-green-500" />;
    case "video":
      return <Video className="h-4 w-4 text-purple-500" />;
    default:
      return <File className="h-4 w-4 text-gray-500" />;
  }
}

function getFileColor(type: string): string {
  switch (type) {
    case "pdf":
      return "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800";
    case "docx":
      return "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800";
    case "image":
      return "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800";
    case "video":
      return "bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800";
    default:
      return "bg-gray-50 border-gray-200 dark:bg-gray-950 dark:border-gray-800";
  }
}

export function FilePreview({ file, onRemove, compact }: FilePreviewProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {getFileIcon(file.type)}
        <span className="truncate max-w-32">{file.name}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center gap-2 rounded-lg border p-2 ${getFileColor(file.type)}`}
    >
      {file.type === "image" && file.preview ? (
        <img
          src={file.preview}
          alt={file.name}
          className="h-10 w-10 rounded object-cover"
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded bg-white/50 dark:bg-black/20">
          {getFileIcon(file.type)}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{file.name}</p>
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px] px-1 py-0">
            {file.type.toUpperCase()}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            {formatFileSize(file.size)}
          </span>
        </div>
      </div>
      {onRemove && (
        <button
          onClick={() => onRemove(file.id)}
          className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground/10 p-0.5 hover:bg-foreground/20 transition-colors"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
