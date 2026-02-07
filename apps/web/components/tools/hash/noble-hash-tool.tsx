"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

interface NobleHashToolProps {
  title: string;
  description: string;
  hashFn: (data: Uint8Array) => Uint8Array;
}

export function NobleHashTool({ title, description, hashFn }: NobleHashToolProps) {
  const [input, setInput] = useState("");
  const [hash, setHash] = useState("");
  const [outputFormat, setOutputFormat] = useState<"hex" | "base64">("hex");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const [progress, setProgress] = useState(0);

  const format = useCallback((bytes: Uint8Array, fmt: "hex" | "base64") => {
    return fmt === "base64" ? toBase64(bytes) : toHex(bytes);
  }, []);

  const hashText = useCallback(async (text: string, fmt: "hex" | "base64") => {
    if (!text) { setHash(""); return; }
    const data = new TextEncoder().encode(text);
    setHash(format(hashFn(data), fmt));
  }, [hashFn, format]);

  const hashFile = useCallback(async (f: File, fmt: "hex" | "base64") => {
    setIsHashing(true);
    setProgress(0);
    try {
      const reader = f.stream().getReader();
      const chunks: Uint8Array[] = [];
      let bytesRead = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        bytesRead += value.byteLength;
        setProgress(Math.round((bytesRead / f.size) * 100));
      }
      const combined = new Uint8Array(bytesRead);
      let offset = 0;
      for (const chunk of chunks) {
        combined.set(chunk, offset);
        offset += chunk.byteLength;
      }
      setHash(format(hashFn(combined), fmt));
    } finally {
      setIsHashing(false);
    }
  }, [hashFn, format]);

  const handleInputChange = (text: string) => {
    setInput(text);
    setFile(null);
    hashText(text, outputFormat);
  };

  const handleFileSelect = (f: File) => {
    setFile(f);
    setInput("");
    hashFile(f, outputFormat);
  };

  const handleFormatChange = (fmt: "hex" | "base64") => {
    setOutputFormat(fmt);
    if (file) hashFile(file, fmt);
    else if (input) hashText(input, fmt);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolShell title={title} description={description} icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Enter text to hash..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50"
        />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone
          onFileSelect={handleFileSelect}
          currentFile={file}
          onClear={() => { setFile(null); setHash(""); }}
        />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Output format:</span>
          <div className="flex gap-2">
            {(["hex", "base64"] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleFormatChange(fmt)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  outputFormat === fmt ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </ToolCard>

      {isHashing && (
        <ToolCard>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Hashing file...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </ToolCard>
      )}

      <ToolCard title={`${title} Result`}>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={hash}
            placeholder="Hash will appear here..."
            className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none"
          />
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
