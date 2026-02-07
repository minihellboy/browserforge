"use client";

import { useState, useCallback } from "react";
import { ImageIcon, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

interface PageImage {
  pageNum: number;
  dataUrl: string;
  blob: Blob;
}

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState(2);
  const [processing, setProcessing] = useState(false);
  const [images, setImages] = useState<PageImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleConvert = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setImages([]);
    setProgress(0);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const results: PageImage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        setProgress(Math.round((i / pdf.numPages) * 100));
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport }).promise;

        const mimeType = format === "png" ? "image/png" : "image/jpeg";
        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), mimeType, 0.92)
        );
        results.push({
          pageNum: i,
          dataUrl: canvas.toDataURL(mimeType, 0.92),
          blob,
        });
      }

      setImages(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert PDF");
    } finally {
      setProcessing(false);
      setProgress(100);
    }
  }, [file, format, scale]);

  return (
    <ToolShell
      title="PDF to Images"
      description="Convert PDF pages to PNG or JPG images."
      icon={<ImageIcon className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept=".pdf"
          currentFile={file}
          onClear={() => { setFile(null); setImages([]); }}
          label="Drop a PDF file here"
        />

        {file && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Scale: {scale}x</label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.5"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
            </div>

            <button
              onClick={handleConvert}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
              {processing ? `Converting... ${progress}%` : "Convert to Images"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {images.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm font-medium">{images.length} pages converted</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((img) => (
                <div key={img.pageNum} className="space-y-2">
                  <img
                    src={img.dataUrl}
                    alt={`Page ${img.pageNum}`}
                    className="w-full rounded-lg border border-border"
                  />
                  <button
                    onClick={() =>
                      downloadFile(img.blob, `page_${img.pageNum}.${format}`)
                    }
                    className="flex items-center gap-1 text-xs text-green-500 hover:text-green-400"
                  >
                    <Download className="h-3 w-3" />
                    Page {img.pageNum}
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
