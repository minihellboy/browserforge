"use client";

import { useState, useCallback } from "react";
import { Download, AlertTriangle, CheckCircle2, Loader2, Cpu, Zap } from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";

export type ModelBackend = "webgpu" | "webgl" | "wasm" | "cpu";

export interface ModelInfo {
  name: string;
  size: string;
  description?: string;
}

interface ModelLoaderProps {
  modelInfo: ModelInfo;
  isLoaded: boolean;
  isLoading: boolean;
  progress: number;
  progressText?: string;
  error?: string | null;
  onLoad: () => void;
  backend?: ModelBackend;
  className?: string;
}

const BACKEND_LABELS: Record<ModelBackend, { label: string; icon: typeof Zap }> = {
  webgpu: { label: "WebGPU", icon: Zap },
  webgl: { label: "WebGL", icon: Zap },
  wasm: { label: "WASM", icon: Cpu },
  cpu: { label: "CPU", icon: Cpu },
};

export function ModelLoader({
  modelInfo,
  isLoaded,
  isLoading,
  progress,
  progressText,
  error,
  onLoad,
  backend,
  className,
}: ModelLoaderProps) {
  if (isLoaded) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/20 p-3 text-sm",
          className
        )}
      >
        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
        <span className="text-green-400">Model loaded</span>
        {backend && (
          <span className="ml-auto text-xs text-muted-foreground">
            {BACKEND_LABELS[backend].label}
          </span>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={cn("rounded-lg border border-border p-4 space-y-3", className)}>
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-green-500" />
          <span>Loading {modelInfo.name}...</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        {progressText && (
          <p className="text-xs text-muted-foreground">{progressText}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("rounded-lg border border-border p-4 space-y-3", className)}>
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium">AI Model Required</p>
          <p className="text-xs text-muted-foreground">
            {modelInfo.name} ({modelInfo.size}) will be downloaded and cached locally.
            {modelInfo.description && ` ${modelInfo.description}`}
          </p>
        </div>
      </div>
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
      <button
        onClick={onLoad}
        className="w-full flex items-center justify-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium transition-colors"
      >
        <Download className="h-4 w-4" />
        Load Model
      </button>
    </div>
  );
}
