"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { v4 as uuidv4 } from "uuid";

export default function UUIDv4BulkGeneratorPage() {
  const [count, setCount] = useState(10);
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 10 }, () => uuidv4()));
  const [format, setFormat] = useState<"plain" | "quoted" | "array">("plain");
  const [copied, setCopied] = useState(false);
  const [uppercase, setUppercase] = useState(false);

  const generate = () => {
    setUuids(Array.from({ length: count }, () => uuidv4()));
  };

  const formatUuids = (ids: string[]): string => {
    const formatted = uppercase ? ids.map((id) => id.toUpperCase()) : ids;
    switch (format) {
      case "quoted": return formatted.map((id) => `"${id}"`).join("\n");
      case "array": return `[\n  ${formatted.map((id) => `"${id}"`).join(",\n  ")}\n]`;
      default: return formatted.join("\n");
    }
  };

  const output = formatUuids(uuids);

  const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const handleDownload = () => {
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `uuids-${count}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell title="UUID v4 Bulk Generator" description="Generate multiple UUID v4 identifiers at once" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Count:</label>
            <input type="number" min={1} max={10000} value={count} onChange={(e) => setCount(Math.min(10000, Math.max(1, Number(e.target.value))))}
              className="w-24 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Format:</span>
            <div className="flex gap-2">
              {([["plain", "Plain"], ["quoted", "Quoted"], ["array", "JSON Array"]] as const).map(([f, label]) => (
                <button key={f} onClick={() => setFormat(f)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${format === f ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{label}</button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="rounded accent-green-500" />
            Uppercase
          </label>
        </div>
      </ToolCard>

      <div className="flex justify-center gap-3">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate {count} UUIDs
        </button>
      </div>

      <ToolCard title={`Generated UUIDs (${uuids.length})`}>
        <div className="relative">
          <textarea readOnly value={output}
            className="w-full bg-background border border-border rounded-lg p-3 font-mono text-xs min-h-[200px] max-h-[500px] resize-y focus:outline-none" />
          <div className="absolute top-2 right-2 flex gap-1">
            <button onClick={handleCopy} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Copy all">
              {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button onClick={handleDownload} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Download">
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
