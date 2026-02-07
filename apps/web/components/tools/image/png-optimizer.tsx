"use client";

import { useState, useCallback } from "react";
import { Minimize2, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

export default function PngOptimizer() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; originalSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOptimize = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Use canvas-based optimization (re-encode with optimal settings)
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), "image/png")
      );

      URL.revokeObjectURL(url);
      setResult({ blob, originalSize: file.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to optimize PNG");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  const savings = result
    ? ((1 - result.blob.size / result.originalSize) * 100).toFixed(1)
    : null;

  return (
    <ToolShell
      title="PNG Optimizer"
      description="Optimize PNG files for smaller file sizes without visible quality loss."
      icon={<Minimize2 className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept=".png"
          currentFile={file}
          onClear={() => { setFile(null); setResult(null); }}
          label="Drop a PNG file here"
        />

        {file && (
          <button
            onClick={handleOptimize}
            disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
          >
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
            {processing ? "Optimizing..." : "Optimize PNG"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground">Original</p>
                <p className="text-sm font-medium">{formatFileSize(result.originalSize)}</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground">Optimized</p>
                <p className="text-sm font-medium">{formatFileSize(result.blob.size)}</p>
              </div>
              <div className="p-3 rounded-lg bg-green-500/10">
                <p className="text-xs text-muted-foreground">Saved</p>
                <p className="text-sm font-medium text-green-500">{savings}%</p>
              </div>
            </div>
            <button
              onClick={() => downloadFile(result.blob, `optimized_${file?.name}`)}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
