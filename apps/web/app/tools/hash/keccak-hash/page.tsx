"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { keccak_256, keccak_384, keccak_512 } from "@noble/hashes/sha3";

type KeccakVariant = "256" | "384" | "512";

const VARIANTS: Record<KeccakVariant, (data: Uint8Array) => Uint8Array> = {
  "256": keccak_256,
  "384": keccak_384,
  "512": keccak_512,
};

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function KeccakHashPage() {
  const [input, setInput] = useState("");
  const [hash, setHash] = useState("");
  const [variant, setVariant] = useState<KeccakVariant>("256");
  const [outputFormat, setOutputFormat] = useState<"hex" | "base64">("hex");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const [progress, setProgress] = useState(0);

  const format = useCallback((bytes: Uint8Array, fmt: "hex" | "base64") => {
    return fmt === "base64" ? btoa(String.fromCharCode(...bytes)) : toHex(bytes);
  }, []);

  const computeHash = useCallback((data: Uint8Array, v: KeccakVariant, fmt: "hex" | "base64") => {
    return format(VARIANTS[v](data), fmt);
  }, [format]);

  const hashText = useCallback((text: string, v: KeccakVariant, fmt: "hex" | "base64") => {
    if (!text) { setHash(""); return; }
    setHash(computeHash(new TextEncoder().encode(text), v, fmt));
  }, [computeHash]);

  const hashFile = useCallback(async (f: File, v: KeccakVariant, fmt: "hex" | "base64") => {
    setIsHashing(true);
    setProgress(0);
    try {
      const buf = await f.arrayBuffer();
      setProgress(100);
      setHash(computeHash(new Uint8Array(buf), v, fmt));
    } finally {
      setIsHashing(false);
    }
  }, [computeHash]);

  const handleInputChange = (text: string) => {
    setInput(text);
    setFile(null);
    hashText(text, variant, outputFormat);
  };

  const handleFileSelect = (f: File) => {
    setFile(f);
    setInput("");
    hashFile(f, variant, outputFormat);
  };

  const handleVariantChange = (v: KeccakVariant) => {
    setVariant(v);
    if (file) hashFile(file, v, outputFormat);
    else if (input) hashText(input, v, outputFormat);
  };

  const handleFormatChange = (fmt: "hex" | "base64") => {
    setOutputFormat(fmt);
    if (file) hashFile(file, variant, fmt);
    else if (input) hashText(input, variant, fmt);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolShell title="Keccak Hash" description="Generate Keccak hash (SHA-3 family) from text or file" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="Enter text to hash..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone onFileSelect={handleFileSelect} currentFile={file} onClear={() => { setFile(null); setHash(""); }} />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Variant:</span>
            <div className="flex gap-2">
              {(["256", "384", "512"] as const).map((v) => (
                <button key={v} onClick={() => handleVariantChange(v)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${variant === v ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >Keccak-{v}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Output:</span>
            <div className="flex gap-2">
              {(["hex", "base64"] as const).map((fmt) => (
                <button key={fmt} onClick={() => handleFormatChange(fmt)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${outputFormat === fmt ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{fmt.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </div>
      </ToolCard>

      {isHashing && (
        <ToolCard>
          <div className="space-y-2">
            <div className="flex justify-between text-sm"><span>Hashing file...</span><span>{progress}%</span></div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </ToolCard>
      )}

      <ToolCard title="Keccak Hash Result">
        <div className="flex items-center gap-2">
          <input readOnly value={hash} placeholder="Hash will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          {hash && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors" title="Copy to clipboard">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
