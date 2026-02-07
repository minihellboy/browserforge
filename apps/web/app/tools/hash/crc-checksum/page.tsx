"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

type CRCVariant = "crc32" | "crc32c" | "crc16";

function crc32(data: Uint8Array): number {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function crc32c(data: Uint8Array): number {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0x82F63B78 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function crc16(data: Uint8Array): number {
  let crc = 0xFFFF;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xA001 : 0);
    }
  }
  return crc;
}

const CRC_FNS: Record<CRCVariant, (data: Uint8Array) => number> = { crc32, crc32c, crc16 };
const CRC_LABELS: Record<CRCVariant, string> = { crc32: "CRC-32", crc32c: "CRC-32C", crc16: "CRC-16" };

export default function CRCChecksumPage() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [variant, setVariant] = useState<CRCVariant>("crc32");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const compute = useCallback((data: Uint8Array, v: CRCVariant) => {
    const val = CRC_FNS[v](data);
    const hexLen = v === "crc16" ? 4 : 8;
    return val.toString(16).padStart(hexLen, "0").toUpperCase();
  }, []);

  const hashText = useCallback((text: string, v: CRCVariant) => {
    if (!text) { setResult(""); return; }
    setResult(compute(new TextEncoder().encode(text), v));
  }, [compute]);

  const hashFile = useCallback(async (f: File, v: CRCVariant) => {
    const buf = await f.arrayBuffer();
    setResult(compute(new Uint8Array(buf), v));
  }, [compute]);

  const handleInputChange = (text: string) => { setInput(text); setFile(null); hashText(text, variant); };
  const handleFileSelect = (f: File) => { setFile(f); setInput(""); hashFile(f, variant); };
  const handleVariantChange = (v: CRCVariant) => { setVariant(v); if (file) hashFile(file, v); else if (input) hashText(input, v); };

  const handleCopy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="CRC Checksum Calculator" description="Calculate CRC-32, CRC-32C, or CRC-16 checksums" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="Enter text..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone onFileSelect={handleFileSelect} currentFile={file} onClear={() => { setFile(null); setResult(""); }} />
      </ToolCard>

      <ToolCard title="Variant">
        <div className="flex gap-2">
          {(Object.keys(CRC_LABELS) as CRCVariant[]).map((v) => (
            <button key={v} onClick={() => handleVariantChange(v)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${variant === v ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >{CRC_LABELS[v]}</button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Checksum Result">
        <div className="flex items-center gap-2">
          <input readOnly value={result} placeholder="Checksum will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          {result && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
