"use client";

import { useState, useCallback } from "react";
import { CheckCheck, Loader2, ShieldCheck, ShieldX } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { CopyButton } from "@/components/shared/copy-button";

type HashAlgo = "SHA-256" | "SHA-1";

async function computeHash(file: File, algo: HashAlgo): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest(algo, buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function computeMD5(file: File): Promise<string> {
  const md5 = (await import("js-md5")).default;
  const buffer = await file.arrayBuffer();
  return md5(buffer);
}

export default function HashCompare() {
  const [file, setFile] = useState<File | null>(null);
  const [expectedHash, setExpectedHash] = useState("");
  const [algo, setAlgo] = useState<string>("SHA-256");
  const [computing, setComputing] = useState(false);
  const [computedHash, setComputedHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = useCallback(async () => {
    if (!file || !expectedHash.trim()) return;
    setComputing(true);
    setError(null);
    setComputedHash(null);
    try {
      let hash: string;
      if (algo === "MD5") {
        hash = await computeMD5(file);
      } else {
        hash = await computeHash(file, algo as HashAlgo);
      }
      setComputedHash(hash);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hash computation failed");
    } finally {
      setComputing(false);
    }
  }, [file, expectedHash, algo]);

  const matches = computedHash !== null && expectedHash.trim().toLowerCase() === computedHash.toLowerCase();

  return (
    <ToolShell
      title="Hash Compare"
      description="Compare a file's hash against an expected value to verify integrity."
      icon={<CheckCheck className="h-6 w-6" />}
    >
      <ToolCard title="File">
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setComputedHash(null); }}
          currentFile={file}
          onClear={() => { setFile(null); setComputedHash(null); }}
          label="Drop a file to hash"
        />
      </ToolCard>
      <ToolCard title="Expected Hash">
        <input value={expectedHash} onChange={(e) => setExpectedHash(e.target.value)}
          placeholder="Paste the expected hash here..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
        <div className="flex items-center gap-3">
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1 text-sm">
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-1">SHA-1</option>
            <option value="MD5">MD5</option>
          </select>
          <button onClick={handleCompare} disabled={computing || !file || !expectedHash.trim()}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {computing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
            {computing ? "Computing..." : "Compare"}
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {computedHash !== null && (
        <ToolCard title="Result">
          <div className={`flex items-center gap-3 p-4 rounded-lg border ${
            matches ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20"
          }`}>
            {matches ? (
              <ShieldCheck className="h-8 w-8 text-emerald-500" />
            ) : (
              <ShieldX className="h-8 w-8 text-red-500" />
            )}
            <div>
              <p className={`text-lg font-bold ${matches ? "text-emerald-400" : "text-red-400"}`}>
                {matches ? "MATCH" : "MISMATCH"}
              </p>
              <p className="text-xs text-muted-foreground">
                {matches ? "File integrity verified" : "Hashes do not match"}
              </p>
            </div>
          </div>
          <div className="space-y-2 mt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Computed ({algo}):</span>
              <CopyButton value={computedHash} />
            </div>
            <pre className="text-xs font-mono break-all text-emerald-400">{computedHash}</pre>
            <div>
              <span className="text-xs text-muted-foreground">Expected:</span>
            </div>
            <pre className="text-xs font-mono break-all">{expectedHash.trim().toLowerCase()}</pre>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
