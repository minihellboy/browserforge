"use client";

import { useState, useCallback } from "react";
import { Combine, Download, Loader2, X, GripVertical } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize } from "@/lib/utils";

export default function PdfMerge() {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addFiles = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    setResult(null);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setResult(null);
  }, []);

  const moveFile = useCallback((from: number, to: number) => {
    setFiles((prev) => {
      const arr = [...prev];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return arr;
    });
  }, []);

  const handleMerge = useCallback(async () => {
    if (files.length < 2) return;
    setProcessing(true);
    setError(null);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();

      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(pdf, pdf.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }

      const pdfBytes = await merged.save();
      setResult(new Blob([pdfBytes], { type: "application/pdf" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs");
    } finally {
      setProcessing(false);
    }
  }, [files]);

  return (
    <ToolShell
      title="PDF Merge"
      description="Combine multiple PDF files into a single document. Drag to reorder."
      icon={<Combine className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => addFiles([f])}
          onMultipleFiles={addFiles}
          multiple
          accept=".pdf"
          label="Drop PDF files here"
          description="Select multiple PDF files to merge"
        />

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">{files.length} files selected</p>
            {files.map((file, i) => (
              <div
                key={`${file.name}-${i}`}
                className="flex items-center gap-2 p-2 rounded-md bg-secondary/50"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                <span className="flex-1 text-sm truncate">{file.name}</span>
                <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
                {i > 0 && (
                  <button onClick={() => moveFile(i, i - 1)} className="text-xs text-muted-foreground hover:text-foreground">
                    Up
                  </button>
                )}
                {i < files.length - 1 && (
                  <button onClick={() => moveFile(i, i + 1)} className="text-xs text-muted-foreground hover:text-foreground">
                    Down
                  </button>
                )}
                <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            <button
              onClick={handleMerge}
              disabled={processing || files.length < 2}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Combine className="h-4 w-4" />}
              {processing ? "Merging..." : "Merge PDFs"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {result && (
          <button
            onClick={() => downloadFile(result, "merged.pdf")}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            Download Merged PDF
          </button>
        )}
      </ToolCard>
    </ToolShell>
  );
}
