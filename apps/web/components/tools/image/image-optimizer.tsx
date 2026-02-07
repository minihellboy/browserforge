"use client";

import { useState, useCallback, useRef } from "react";
import { Minimize2, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png";

const FORMATS: { value: OutputFormat; label: string; ext: string }[] = [
  { value: "image/webp", label: "WebP", ext: "webp" },
  { value: "image/jpeg", label: "JPEG", ext: "jpg" },
  { value: "image/png", label: "PNG", ext: "png" },
];

export default function ImageOptimizer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(80);
  const [maxWidth, setMaxWidth] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; dataUrl: string; originalSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  }, []);

  const handleOptimize = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });

      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (maxWidth > 0 && w > maxWidth) {
        const ratio = maxWidth / w;
        w = maxWidth;
        h = Math.round(h * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);

      const q = format === "image/png" ? undefined : quality / 100;
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), format, q)
      );
      const dataUrl = canvas.toDataURL(format, q);

      URL.revokeObjectURL(url);
      setResult({ blob, dataUrl, originalSize: file.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to optimize image");
    } finally {
      setProcessing(false);
    }
  }, [file, format, quality, maxWidth]);

  const ext = FORMATS.find((f) => f.value === format)?.ext || "webp";
  const savings = result
    ? ((1 - result.blob.size / result.originalSize) * 100).toFixed(1)
    : null;

  return (
    <ToolShell
      title="Image Optimizer"
      description="Compress and convert images with quality control. Supports WebP, JPEG, PNG."
      icon={<Minimize2 className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResult(null); }}
          label="Drop an image here"
        />

        {file && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Output Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as OutputFormat)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {FORMATS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Quality: {quality}%</label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full mt-1"
                  disabled={format === "image/png"}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Max Width (0 = original)</label>
                <input
                  type="number"
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(Number(e.target.value))}
                  placeholder="0"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              onClick={handleOptimize}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
              {processing ? "Optimizing..." : "Optimize Image"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-4">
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

            <div className="grid grid-cols-2 gap-4">
              {preview && <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />}
              <img src={result.dataUrl} alt="Optimized" className="w-full rounded-lg border border-border" />
            </div>

            <button
              onClick={() => downloadFile(result.blob, `optimized.${ext}`)}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              Download Optimized Image
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
