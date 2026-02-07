"use client";

import { useState, useCallback } from "react";
import { Minimize2, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

export default function PdfCompress() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(70);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; originalSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompress = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const { PDFDocument } = await import("pdf-lib");
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const newPdf = await PDFDocument.create();
      const jpegQuality = quality / 100;

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.0 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport }).promise;

        const jpegBlob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/jpeg", jpegQuality)
        );
        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const img = await newPdf.embedJpg(jpegBytes);
        const newPage = newPdf.addPage([viewport.width, viewport.height]);
        newPage.drawImage(img, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      }

      const pdfBytes = await newPdf.save();
      setResult({
        blob: new Blob([pdfBytes], { type: "application/pdf" }),
        originalSize: file.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compress PDF");
    } finally {
      setProcessing(false);
    }
  }, [file, quality]);

  const savings = result
    ? ((1 - result.blob.size / result.originalSize) * 100).toFixed(1)
    : null;

  return (
    <ToolShell
      title="PDF Compress"
      description="Reduce PDF file size by re-rendering pages as compressed images."
      icon={<Minimize2 className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept=".pdf"
          currentFile={file}
          onClear={() => { setFile(null); setResult(null); }}
          label="Drop a PDF file here"
        />

        {file && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Quality: {quality}%</label>
              <input
                type="range"
                min="10"
                max="95"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full mt-1"
              />
              <p className="text-xs text-muted-foreground">
                Lower quality = smaller file size
              </p>
            </div>

            <button
              onClick={handleCompress}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
              {processing ? "Compressing..." : "Compress PDF"}
            </button>
          </div>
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
                <p className="text-xs text-muted-foreground">Compressed</p>
                <p className="text-sm font-medium">{formatFileSize(result.blob.size)}</p>
              </div>
              <div className="p-3 rounded-lg bg-green-500/10">
                <p className="text-xs text-muted-foreground">Saved</p>
                <p className="text-sm font-medium text-green-500">{savings}%</p>
              </div>
            </div>
            <button
              onClick={() => downloadFile(result.blob, `compressed_${file?.name}`)}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              Download Compressed PDF
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
