"use client";

import React from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn, downloadFile } from "@/lib/utils";

interface DownloadButtonProps {
  content: string | Blob;
  filename: string;
  mimeType?: string;
  label?: string;
  className?: string;
  variant?: "default" | "ghost" | "outline" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

export function DownloadButton({
  content,
  filename,
  mimeType,
  label,
  className,
  variant = "ghost",
  size = "icon",
}: DownloadButtonProps) {
  function handleDownload() {
    try {
      downloadFile(content, filename, mimeType);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error("Download failed");
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={cn("transition-all", className)}
      onClick={handleDownload}
      title={`Download as ${filename}`}
    >
      <Download className="h-4 w-4" />
      {label && <span className="ml-2">{label}</span>}
    </Button>
  );
}
