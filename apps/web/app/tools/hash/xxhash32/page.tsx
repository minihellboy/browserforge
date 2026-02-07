"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

export default function XXHash32Page() {
  const [input, setInput] = useState("");
  const [hash, setHash] = useState("");
  const [seed, setSeed] = useState(0);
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

  const hashText = useCallback(async (text: string, s: number) => {
    if (!text || !hasherRef.current) { setHash(""); return; }
    setHash(hasherRef.current.h32(text, s));
  }, []);

  const hashFile = useCallback(async (f: File, s: number) => {
    if (!hasherRef.current) return;
    setIsHashing(true);
    try {
      const buf = await f.arrayBuffer();
      const result = hasherRef.current.h32Raw(new Uint8Array(buf), s);
      setHash(result.toString(16).padStart(8, "0"));
    } finally {
      setIsHashing(false);
    }
  }, []);

  const handleInputChange = (text: string) => { setInput(text); setFile(null); hashText(text, seed); };
  const handleFileSelect = (f: File) => { setFile(f); setInput(""); hashFile(f, seed); };
  const handleSeedChange = (s: number) => { setSeed(s); if (file) hashFile(file, s); else if (input) hashText(input, s); };

  const handleCopy = () => { navigator.clipboard.writeText(hash); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="xxHash XXH32" description="Generate xxHash XXH32 (fast, non-cryptographic) hash from text or file" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="Enter text to hash..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone onFileSelect={handleFileSelect} currentFile={file} onClear={() => { setFile(null); setHash(""); }} />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex items-center gap-4">
          <label className="text-sm text-muted-foreground">Seed:</label>
          <input type="number" value={seed} onChange={(e) => handleSeedChange(Number(e.target.value))}
            className="w-32 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        </div>
      </ToolCard>

      {isHashing && <ToolCard><p className="text-sm text-muted-foreground">Hashing file...</p></ToolCard>}

      <ToolCard title="XXH32 Hash Result">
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
