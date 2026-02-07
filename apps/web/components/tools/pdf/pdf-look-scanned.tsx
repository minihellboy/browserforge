"use client";

import { useState, useCallback } from "react";
import { ScanLine, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

export default function PdfLookScanned() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [noise, setNoise] = useState(15);
  const [rotation, setRotation] = useState(1);
  const [colorShift, setColorShift] = useState(true);

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const { PDFDocument } = await import("pdf-lib");
      const newPdf = await PDFDocument.create();

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;

        await page.render({ canvasContext: ctx, viewport }).promise;

        // Apply scanned effects
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let j = 0; j < data.length; j += 4) {
          // Add noise
          const noiseVal = (Math.random() - 0.5) * noise * 2;
          data[j] = Math.min(255, Math.max(0, data[j] + noiseVal));
          data[j + 1] = Math.min(255, Math.max(0, data[j + 1] + noiseVal));
          data[j + 2] = Math.min(255, Math.max(0, data[j + 2] + noiseVal));

          // Color shift to yellowed paper
          if (colorShift) {
            data[j] = Math.min(255, data[j] + 8);
            data[j + 1] = Math.min(255, data[j + 1] + 5);
            data[j + 2] = Math.max(0, data[j + 2] - 10);
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Apply slight rotation
        if (rotation > 0) {
          const rotCanvas = document.createElement("canvas");
          rotCanvas.width = canvas.width;
          rotCanvas.height = canvas.height;
          const rotCtx = rotCanvas.getContext("2d")!;
          const angle = ((Math.random() - 0.5) * rotation * Math.PI) / 180;
          rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
          rotCtx.rotate(angle);
          rotCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

          const jpegBlob = await new Promise<Blob>((resolve) =>
            rotCanvas.toBlob((b) => resolve(b!), "image/jpeg", 0.85)
          );
          const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
          const img = await newPdf.embedJpg(jpegBytes);
          const newPage = newPdf.addPage([viewport.width, viewport.height]);
          newPage.drawImage(img, {
            x: 0,
            y: 0,
            width: viewport.width,
            height: viewport.height,
          });
        } else {
          const jpegBlob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.85)
          );
          const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
          const img = await newPdf.embedJpg(jpegBytes);
          const newPage = newPdf.addPage([viewport.width, viewport.height]);
          newPage.drawImage(img, {
            x: 0,
            y: 0,
            width: viewport.width,
            height: viewport.height,
          });
        }
      }

      const pdfBytes = await newPdf.save();
      setResult(new Blob([pdfBytes], { type: "application/pdf" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process PDF");
    } finally {
      setProcessing(false);
    }
  }, [file, noise, rotation, colorShift]);

  return (
    <ToolShell
      title="Look Scanned"
      description="Make a PDF look like it was scanned by adding noise, rotation, and color shifts."
      icon={<ScanLine className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept=".pdf"
          currentFile={file}
          onClear={() => { setFile(null); setResult(null); }}
          label="Drop a PDF file here"
          description="PDF files up to 50MB"
          maxSize={50 * 1024 * 1024}
        />

        {file && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Noise Level: {noise}</label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Rotation: {rotation} deg</label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="colorShift"
                  checked={colorShift}
                  onChange={(e) => setColorShift(e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="colorShift" className="text-sm font-medium">
                  Yellowed paper effect
                </label>
              </div>
            </div>

            <button
              onClick={handleProcess}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
              {processing ? "Processing..." : "Make It Look Scanned"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <button
            onClick={() => downloadFile(result, `scanned_${file?.name || "document.pdf"}`)}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            Download Scanned PDF
          </button>
        )}
      </ToolCard>
    </ToolShell>
  );
}
