"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Maximize2, Download, Loader2, Lock, Unlock } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [origWidth, setOrigWidth] = useState(0);
  const [origHeight, setOrigHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; dataUrl: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Crop state
  const [cropMode, setCropMode] = useState(false);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(0);
  const [cropH, setCropH] = useState(0);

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
    setOrigWidth(img.naturalWidth);
    setOrigHeight(img.naturalHeight);
    setWidth(img.naturalWidth);
    setHeight(img.naturalHeight);
    setCropW(img.naturalWidth);
    setCropH(img.naturalHeight);
  }, []);

  const handleWidthChange = useCallback((w: number) => {
    setWidth(w);
    if (lockAspect && origWidth > 0) {
      setHeight(Math.round((w / origWidth) * origHeight));
    }
  }, [lockAspect, origWidth, origHeight]);

  const handleHeightChange = useCallback((h: number) => {
    setHeight(h);
    if (lockAspect && origHeight > 0) {
      setWidth(Math.round((h / origHeight) * origWidth));
    }
  }, [lockAspect, origWidth, origHeight]);

  const handleResize = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);

    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = url;
      });

      const canvas = document.createElement("canvas");
      if (cropMode) {
        canvas.width = cropW;
        canvas.height = cropH;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      } else {
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);
      }

      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), "image/png")
      );
      URL.revokeObjectURL(url);
      setResult({ blob, dataUrl: canvas.toDataURL("image/png") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resize");
    } finally {
      setProcessing(false);
    }
  }, [file, width, height, cropMode, cropX, cropY, cropW, cropH]);

  return (
    <ToolShell
      title="Image Resizer & Cropper"
      description="Resize images with aspect ratio lock or crop to specific dimensions."
      icon={<Maximize2 className="h-6 w-6" />}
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
            <p className="text-xs text-muted-foreground">
              Original: {origWidth} x {origHeight}
            </p>

            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setCropMode(false)}
                className={`px-3 py-1 rounded text-sm ${!cropMode ? "bg-green-600 text-white" : "bg-secondary"}`}
              >
                Resize
              </button>
              <button
                onClick={() => setCropMode(true)}
                className={`px-3 py-1 rounded text-sm ${cropMode ? "bg-green-600 text-white" : "bg-secondary"}`}
              >
                Crop
              </button>
            </div>

            {!cropMode ? (
              <div className="flex items-center gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Width</label>
                  <input type="number" value={width} onChange={(e) => handleWidthChange(Number(e.target.value))} min={1} className="w-24 rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
                <button onClick={() => setLockAspect(!lockAspect)} className="mt-4 text-muted-foreground hover:text-foreground">
                  {lockAspect ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                </button>
                <div>
                  <label className="text-xs text-muted-foreground">Height</label>
                  <input type="number" value={height} onChange={(e) => handleHeightChange(Number(e.target.value))} min={1} className="w-24 rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
                <div className="flex gap-1 mt-4">
                  {[25, 50, 75, 100, 150, 200].map((pct) => (
                    <button key={pct} onClick={() => handleWidthChange(Math.round(origWidth * pct / 100))} className="px-2 py-0.5 rounded text-xs bg-secondary hover:bg-secondary/80">
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-xs text-muted-foreground">X</label>
                  <input type="number" value={cropX} onChange={(e) => setCropX(Number(e.target.value))} min={0} className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Y</label>
                  <input type="number" value={cropY} onChange={(e) => setCropY(Number(e.target.value))} min={0} className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Width</label>
                  <input type="number" value={cropW} onChange={(e) => setCropW(Number(e.target.value))} min={1} className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Height</label>
                  <input type="number" value={cropH} onChange={(e) => setCropH(Number(e.target.value))} min={1} className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                </div>
              </div>
            )}

            <button onClick={handleResize} disabled={processing} className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Maximize2 className="h-4 w-4" />}
              {processing ? "Processing..." : cropMode ? "Crop" : "Resize"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-3">
            <img src={result.dataUrl} alt="Result" className="max-w-full max-h-96 rounded-lg border border-border" />
            <button onClick={() => downloadFile(result.blob, `resized_${file?.name || "image.png"}`)} className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium">
              <Download className="h-4 w-4" /> Download
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
