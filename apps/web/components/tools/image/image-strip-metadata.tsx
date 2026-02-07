"use client";

import { useState, useCallback, useRef } from "react";
import { ShieldOff, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

export default function ImageStripMetadata() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Record<string, any> | null>(null);
  const [cleanUrl, setCleanUrl] = useState<string | null>(null);
  const [cleanSize, setCleanSize] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setCleanUrl(null);
    setMetadata(null);
    setError(null);

    try {
      const exifr = (await import("exifr")).default;
      const data = await exifr.parse(f, true);
      setMetadata(data || {});
    } catch {
      setMetadata({});
    }
  }, []);

  const handleStrip = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const canvas = canvasRef.current;
      if (!canvas) throw new Error("Canvas not available");
      const ctx = canvas.getContext("2d")!;
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = URL.createObjectURL(file);
      });

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(b => b ? resolve(b) : reject(new Error("Failed to create blob")),
          file.type === "image/png" ? "image/png" : "image/jpeg", 0.95);
      });

      setCleanUrl(URL.createObjectURL(blob));
      setCleanSize(blob.size);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Strip failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  const handleDownload = () => {
    if (!cleanUrl || !file) return;
    const a = document.createElement("a");
    a.href = cleanUrl;
    const ext = file.type === "image/png" ? ".png" : ".jpg";
    a.download = `clean-${file.name.replace(/\.[^.]+$/, "")}${ext}`;
    a.click();
  };

  const metadataEntries = metadata ? Object.entries(metadata).filter(([k, v]) => v !== undefined && v !== null) : [];

  return (
    <ToolShell
      title="Image Metadata Stripper"
      description="Remove EXIF and metadata from images for privacy."
      icon={<ShieldOff className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setMetadata(null); setCleanUrl(null); }}
          label="Drop an image here"
        />
      </ToolCard>
      {metadata && (
        <ToolCard title={`Metadata (${metadataEntries.length} fields found)`}>
          {metadataEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No metadata found in this image.</p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-0.5">
              {metadataEntries.slice(0, 50).map(([key, val]) => (
                <div key={key} className="flex justify-between text-xs p-1 rounded bg-secondary/30">
                  <span className="text-muted-foreground font-mono">{key}</span>
                  <span className="font-mono text-amber-400 max-w-[200px] truncate">{String(val)}</span>
                </div>
              ))}
              {metadataEntries.length > 50 && (
                <p className="text-xs text-muted-foreground">...and {metadataEntries.length - 50} more fields</p>
              )}
            </div>
          )}
          <div className="flex gap-2 mt-2">
            <button onClick={handleStrip} disabled={processing}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldOff className="h-4 w-4" />}
              {processing ? "Stripping..." : "Strip Metadata"}
            </button>
            {cleanUrl && (
              <button onClick={handleDownload}
                className="flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 text-sm font-medium transition-colors">
                <Download className="h-4 w-4" /> Download Clean Image
              </button>
            )}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
      )}
      {cleanUrl && file && (
        <ToolCard title="Result">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Original</p>
              <p className="text-sm font-mono">{(file.size / 1024).toFixed(1)} KB</p>
              <p className="text-xs text-amber-400">{metadataEntries.length} metadata fields</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Clean</p>
              <p className="text-sm font-mono">{(cleanSize / 1024).toFixed(1)} KB</p>
              <p className="text-xs text-emerald-400">0 metadata fields</p>
            </div>
          </div>
        </ToolCard>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </ToolShell>
  );
}
