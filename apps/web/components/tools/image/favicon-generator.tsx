"use client";

import { useState, useCallback } from "react";
import { ImageIcon, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

const SIZES = [16, 32, 48, 64, 128, 256, 512];

interface FaviconResult {
  size: number;
  dataUrl: string;
  blob: Blob;
}

export default function FaviconGenerator() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<FaviconResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);

    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });

      const favicons: FaviconResult[] = [];

      for (const size of SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, size, size);

        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/png")
        );
        favicons.push({
          size,
          dataUrl: canvas.toDataURL("image/png"),
          blob,
        });
      }

      URL.revokeObjectURL(url);
      setResults(favicons);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate favicons");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  const downloadAll = useCallback(async () => {
    for (const r of results) {
      downloadFile(r.blob, `favicon-${r.size}x${r.size}.png`, "image/png");
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }, [results]);

  return (
    <ToolShell
      title="Favicon Assets Generator"
      description="Generate favicon images in all standard sizes from a single image."
      icon={<ImageIcon className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setResults([]); }}
          label="Drop an image file here"
          description="PNG, JPG, SVG - any square image works best"
        />

        {file && (
          <button
            onClick={handleGenerate}
            disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
          >
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
            {processing ? "Generating..." : "Generate Favicons"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {results.length > 0 && (
          <div className="space-y-4">
            <button
              onClick={downloadAll}
              className="flex items-center gap-2 text-sm text-green-500 hover:text-green-400"
            >
              <Download className="h-4 w-4" />
              Download All
            </button>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
              {results.map((r) => (
                <div key={r.size} className="flex flex-col items-center gap-2 p-3 rounded-lg bg-secondary/50">
                  <img
                    src={r.dataUrl}
                    alt={`${r.size}x${r.size}`}
                    style={{ width: Math.min(r.size, 64), height: Math.min(r.size, 64) }}
                    className="rounded border border-border bg-white"
                  />
                  <span className="text-xs text-muted-foreground">{r.size}x{r.size}</span>
                  <button
                    onClick={() => downloadFile(r.blob, `favicon-${r.size}x${r.size}.png`)}
                    className="text-xs text-green-500"
                  >
                    <Download className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
