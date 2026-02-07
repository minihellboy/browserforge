"use client";

import { useState, useCallback } from "react";
import { Code2, Download, Copy, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { downloadFile, formatFileSize, copyToClipboard } from "@/lib/utils";

export default function SvgOptimizer() {
  const [file, setFile] = useState<File | null>(null);
  const [svgInput, setSvgInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ svg: string; originalSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    const text = await f.text();
    setSvgInput(text);
    setResult(null);
  }, []);

  const handleOptimize = useCallback(async () => {
    if (!svgInput) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Basic SVG optimization: remove comments, unnecessary whitespace, default attrs
      let optimized = svgInput
        // Remove XML comments
        .replace(/<!--[\s\S]*?-->/g, "")
        // Remove unnecessary whitespace between tags
        .replace(/>\s+</g, "><")
        // Remove empty attributes
        .replace(/\s+(\w+)=""/g, "")
        // Remove metadata
        .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
        // Remove editor-specific attributes
        .replace(/\s+(inkscape|sodipodi|xmlns:inkscape|xmlns:sodipodi)[^=]*="[^"]*"/g, "")
        // Remove empty groups
        .replace(/<g>\s*<\/g>/g, "")
        // Normalize whitespace
        .replace(/\s{2,}/g, " ")
        .trim();

      setResult({
        svg: optimized,
        originalSize: new Blob([svgInput]).size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to optimize SVG");
    } finally {
      setProcessing(false);
    }
  }, [svgInput]);

  const savings = result
    ? ((1 - new Blob([result.svg]).size / result.originalSize) * 100).toFixed(1)
    : null;

  return (
    <ToolShell
      title="SVG Optimizer"
      description="Optimize SVG files by removing unnecessary metadata and whitespace."
      icon={<Code2 className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept=".svg"
          currentFile={file}
          onClear={() => { setFile(null); setSvgInput(""); setResult(null); }}
          label="Drop an SVG file or paste code below"
        />

        <textarea
          value={svgInput}
          onChange={(e) => { setSvgInput(e.target.value); setResult(null); }}
          placeholder="Or paste SVG code here..."
          rows={6}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
        />

        {svgInput && (
          <button
            onClick={handleOptimize}
            disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
          >
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Code2 className="h-4 w-4" />}
            {processing ? "Optimizing..." : "Optimize SVG"}
          </button>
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
                <p className="text-xs text-muted-foreground">Optimized</p>
                <p className="text-sm font-medium">{formatFileSize(new Blob([result.svg]).size)}</p>
              </div>
              <div className="p-3 rounded-lg bg-green-500/10">
                <p className="text-xs text-muted-foreground">Saved</p>
                <p className="text-sm font-medium text-green-500">{savings}%</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  copyToClipboard(result.svg);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
              >
                <Copy className="h-4 w-4" />
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={() => downloadFile(result.svg, "optimized.svg", "image/svg+xml")}
                className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>

            <pre className="max-h-48 overflow-auto rounded-md bg-secondary/50 p-3 text-xs font-mono">
              {result.svg.substring(0, 2000)}
              {result.svg.length > 2000 && "..."}
            </pre>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
