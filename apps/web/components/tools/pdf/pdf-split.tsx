"use client";

import { useState, useCallback } from "react";
import { Scissors, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile } from "@/lib/utils";

export default function PdfSplit() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<{ name: string; blob: Blob }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    setResults([]);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await f.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const count = pdf.getPageCount();
      setPageCount(count);
      setRangeInput(`1-${count}`);
    } catch (err) {
      setError("Failed to load PDF");
    }
  }, []);

  const parseRanges = (input: string, max: number): number[][] => {
    return input.split(",").map((part) => {
      const trimmed = part.trim();
      if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map(Number);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i - 1);
      }
      return [Number(trimmed) - 1];
    });
  };

  const handleSplit = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResults([]);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(bytes);
      const ranges = parseRanges(rangeInput, pageCount);
      const output: { name: string; blob: Blob }[] = [];

      for (let i = 0; i < ranges.length; i++) {
        const newPdf = await PDFDocument.create();
        const validPages = ranges[i].filter((p) => p >= 0 && p < pageCount);
        const pages = await newPdf.copyPages(srcPdf, validPages);
        pages.forEach((page) => newPdf.addPage(page));
        const pdfBytes = await newPdf.save();
        const start = validPages[0] + 1;
        const end = validPages[validPages.length - 1] + 1;
        output.push({
          name: `split_${start}-${end}.pdf`,
          blob: new Blob([pdfBytes], { type: "application/pdf" }),
        });
      }

      setResults(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF");
    } finally {
      setProcessing(false);
    }
  }, [file, rangeInput, pageCount]);

  return (
    <ToolShell
      title="PDF Split"
      description="Split a PDF into multiple files by page ranges."
      icon={<Scissors className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept=".pdf"
          currentFile={file}
          onClear={() => { setFile(null); setResults([]); setPageCount(0); }}
          label="Drop a PDF file here"
        />

        {file && pageCount > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {pageCount} pages detected
            </p>
            <div>
              <label className="text-sm font-medium">Page Ranges</label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="e.g. 1-3, 4-6, 7"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Comma-separated ranges. Each range creates a separate PDF.
              </p>
            </div>

            <button
              onClick={handleSplit}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
              {processing ? "Splitting..." : "Split PDF"}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {results.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Split into {results.length} files:</p>
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => downloadFile(r.blob, r.name)}
                className="flex items-center gap-2 w-full text-left p-2 rounded-md bg-secondary/50 hover:bg-secondary text-sm"
              >
                <Download className="h-4 w-4 text-green-500" />
                {r.name}
              </button>
            ))}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
