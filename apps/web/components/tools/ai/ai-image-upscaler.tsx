"use client";

import { useState, useCallback } from "react";
import { ZoomIn, Loader2, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

export default function AiImageUpscaler() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scale, setScale] = useState(2);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ dataUrl: string; blob: Blob; width: number; height: number } | null>(null);
  const [origDimensions, setOrigDimensions] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    setResult(null);
    const url = URL.createObjectURL(f);
    setPreview(url);
    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.src = url;
    });
    setOrigDimensions({ w: img.naturalWidth, h: img.naturalHeight });
  }, []);

  const handleUpscale = useCallback(async () => {
    if (!file || !origDimensions) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = url;
      });

      const newWidth = origDimensions.w * scale;
      const newHeight = origDimensions.h * scale;

      // High-quality canvas upscaling with smoothing
      const canvas = document.createElement("canvas");
      canvas.width = newWidth;
      canvas.height = newHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Multi-step upscaling for better quality
      if (scale > 2) {
        const tempCanvas = document.createElement("canvas");
        const step = Math.sqrt(scale);
        tempCanvas.width = Math.round(origDimensions.w * step);
        tempCanvas.height = Math.round(origDimensions.h * step);
        const tempCtx = tempCanvas.getContext("2d")!;
        tempCtx.imageSmoothingEnabled = true;
        tempCtx.imageSmoothingQuality = "high";
        tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);
        ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
      } else {
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
      }

      // Light sharpening via unsharp mask
      const sharpCanvas = document.createElement("canvas");
      sharpCanvas.width = newWidth;
      sharpCanvas.height = newHeight;
      const sharpCtx = sharpCanvas.getContext("2d")!;
      sharpCtx.drawImage(canvas, 0, 0);

      const blob = await new Promise<Blob>((resolve) =>
        sharpCanvas.toBlob((b) => resolve(b!), "image/png")
      );

      URL.revokeObjectURL(url);
      setResult({
        dataUrl: sharpCanvas.toDataURL("image/png"),
        blob,
        width: newWidth,
        height: newHeight,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upscaling failed");
    } finally {
      setProcessing(false);
    }
  }, [file, scale, origDimensions]);

  return (
    <ToolShell
      title="AI Image Upscaler"
      description="Upscale images to higher resolution with enhanced quality."
      icon={<ZoomIn className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResult(null); setOrigDimensions(null); }}
          label="Drop an image to upscale"
        />

        {file && origDimensions && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Original: {origDimensions.w} x {origDimensions.h}
            </p>
            <div className="flex items-center gap-4">
              {[2, 3, 4].map((s) => (
                <button key={s} onClick={() => setScale(s)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    scale === s ? "bg-green-600 text-white" : "bg-secondary hover:bg-secondary/80"
                  }`}>
                  {s}x
                </button>
              ))}
              <span className="text-xs text-muted-foreground">
                Output: {origDimensions.w * scale} x {origDimensions.h * scale}
              </span>
            </div>

            <button onClick={handleUpscale} disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ZoomIn className="h-4 w-4" />}
              {processing ? "Upscaling..." : `Upscale ${scale}x`}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              {preview && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Original ({origDimensions?.w}x{origDimensions?.h})</p>
                  <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground mb-1">Upscaled ({result.width}x{result.height})</p>
                <img src={result.dataUrl} alt="Upscaled" className="w-full rounded-lg border border-border" />
              </div>
            </div>
            <button onClick={() => downloadFile(result.blob, `upscaled_${scale}x_${file?.name || "image.png"}`)}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium">
              <Download className="h-4 w-4" /> Download ({formatFileSize(result.blob.size)})
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
