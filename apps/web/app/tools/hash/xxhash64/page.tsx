"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

export default function XXHash64Page() {
  const [input, setInput] = useState("");
  const [hash, setHash] = useState("");
  const [seed, setSeed] = useState("0");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const hasherRef = useRef<any>(null);

  useEffect(() => {
    import("xxhash-wasm").then((mod) => {
      mod.default().then((hasher) => {
        hasherRef.current = hasher;
      });
    });
  }, []);

  const hashText = useCallback(async (text: string, s: string) => {
    if (!text || !hasherRef.current) { setHash(""); return; }
    try {
      setHash(hasherRef.current.h64(text, BigInt(s || "0")));
    } catch { setHash("Invalid seed"); }
  }, []);

  const hashFile = useCallback(async (f: File, s: string) => {
    if (!hasherRef.current) return;
    setIsHashing(true);
    try {
      const buf = await f.arrayBuffer();
      const result = hasherRef.current.h64Raw(new Uint8Array(buf), BigInt(s || "0"));
      setHash(result.toString(16).padStart(16, "0"));
    } catch { setHash("Error hashing file"); }
    finally { setIsHashing(false); }
  }, []);

  const handleInputChange = (text: string) => { setInput(text); setFile(null); hashText(text, seed); };
  const handleFileSelect = (f: File) => { setFile(f); setInput(""); hashFile(f, seed); };
  const handleSeedChange = (s: string) => { setSeed(s); if (file) hashFile(file, s); else if (input) hashText(input, s); };

  const handleCopy = () => { navigator.clipboard.writeText(hash); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="xxHash XXH64" description="Generate xxHash XXH64 (fast, non-cryptographic) 64-bit hash from text or file" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="Enter text to hash..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone onFileSelect={handleFileSelect} currentFile={file} onClear={() => { setFile(null); setHash(""); }} />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex items-center gap-4">
          <label className="text-sm text-muted-foreground">Seed (bigint):</label>
          <input type="text" value={seed} onChange={(e) => handleSeedChange(e.target.value)}
            className="w-48 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50"
            placeholder="0" />
        </div>
      </ToolCard>

      {isHashing && <ToolCard><p className="text-sm text-muted-foreground">Hashing file...</p></ToolCard>}

      <ToolCard title="XXH64 Hash Result">
        <div className="flex items-center gap-2">
          <input readOnly value={hash} placeholder="Hash will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          {hash && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
