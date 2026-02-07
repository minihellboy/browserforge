"use client";

import { useState, useCallback } from "react";
import { FileText, Download, Loader2, ShieldOff } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

export default function PdfRemovePassword() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const arrayBuffer = await file.arrayBuffer();

      // Try loading with password if provided
      const pdfDoc = await PDFDocument.load(arrayBuffer, {
        password: password || undefined,
        ignoreEncryption: true,
      });

      // Save without encryption
      const pdfBytes = await pdfDoc.save();
      setResult(pdfBytes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to process PDF. Try providing the owner password."
      );
    } finally {
      setProcessing(false);
    }
  }, [file, password]);

  const handleDownload = useCallback(() => {
    if (!result || !file) return;
    const blob = new Blob([result], { type: "application/pdf" });
    downloadFile(blob, `unlocked_${file.name}`);
  }, [result, file]);

  return (
    <ToolShell
      title="Remove PDF Owner Password"
      description="Remove owner password restrictions from PDF files. All processing happens in your browser."
      icon={<ShieldOff className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={setFile}
          accept=".pdf"
          currentFile={file}
          onClear={() => { setFile(null); setResult(null); setError(null); }}
          label="Drop a PDF file here"
          description="PDF files up to 100MB"
          maxSize={100 * 1024 * 1024}
        />

        {file && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                Password (if required)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave empty if not needed"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <button
              onClick={handleProcess}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldOff className="h-4 w-4" />
              )}
              {processing ? "Processing..." : "Remove Password"}
            </button>
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        {result && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <FileText className="h-5 w-5 text-green-500" />
            <span className="text-sm flex-1">PDF unlocked successfully!</span>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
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
