"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";

interface ResultDisplayProps {
  value: string;
  label?: string;
  filename?: string;
  mimeType?: string;
  mono?: boolean;
  className?: string;
}

export function ResultDisplay({
  value,
  label = "Result",
  filename,
  mimeType,
  mono = true,
  className,
}: ResultDisplayProps) {
  if (!value) return null;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <CopyButton value={value} />
          {filename && (
            <DownloadButton
              content={value}
              filename={filename}
              mimeType={mimeType}
            />
          )}
        </div>
      </div>
      <div
        className={cn(
          "glass rounded-lg p-4 break-all",
          mono && "font-mono text-sm"
        )}
      >
        {value}
      </div>
    </div>
  );
}
