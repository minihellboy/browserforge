"use client";

import { useState, useCallback } from "react";
import { ArrowLeftRight, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

const FORMATS = [
  { value: "image/png", label: "PNG", ext: "png" },
  { value: "image/jpeg", label: "JPG", ext: "jpg" },
  { value: "image/webp", label: "WebP", ext: "webp" },
  { value: "image/bmp", label: "BMP", ext: "bmp" },
];

export default function ImageFormatConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState("image/webp");
  const [quality, setQuality] = useState(92);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; preview: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(async () => {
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

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const q = format === "image/png" || format === "image/bmp" ? undefined : quality / 100;
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), format, q)
      );
      const preview = canvas.toDataURL(format, q);

      URL.revokeObjectURL(url);
      setResult({ blob, preview });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setProcessing(false);
    }
  }, [file, format, quality]);

  const ext = FORMATS.find((f) => f.value === format)?.ext || "webp";

  return (
    <ToolShell
      title="Image Format Converter"
      description="Convert images between PNG, JPG, WebP, and BMP formats."
      icon={<ArrowLeftRight className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setResult(null); }}
          label="Drop an image to convert"
        />

        {file && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Output Format</label>
                <select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  {FORMATS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Quality: {quality}%</label>
                <input type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full mt-1" disabled={format === "image/png" || format === "image/bmp"} />
              </div>
            </div>

            <button onClick={handleConvert} disabled={processing} className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowLeftRight className="h-4 w-4" />}
              {processing ? "Converting..." : "Convert"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground">Original</p>
                <p className="text-sm font-medium">{formatFileSize(file!.size)}</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground">Converted ({ext.toUpperCase()})</p>
                <p className="text-sm font-medium">{formatFileSize(result.blob.size)}</p>
              </div>
            </div>
            <button onClick={() => downloadFile(result.blob, `converted.${ext}`)} className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium">
              <Download className="h-4 w-4" /> Download
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
