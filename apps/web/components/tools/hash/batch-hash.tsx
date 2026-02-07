"use client";

import { useState, useCallback, useRef } from "react";
import { Files, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type Algo = "SHA-256" | "SHA-1" | "MD5";

interface FileHash {
  name: string;
  size: number;
  hashes: Record<string, string>;
}

async function computeWebCryptoHash(buffer: ArrayBuffer, algo: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algo, buffer);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function computeMD5Hash(buffer: ArrayBuffer): Promise<string> {
  const md5 = (await import("js-md5")).default;
  return md5(buffer);
}

export default function BatchHash() {
  const [files, setFiles] = useState<File[]>([]);
  const [algos, setAlgos] = useState<Record<Algo, boolean>>({ "SHA-256": true, "SHA-1": false, "MD5": false });
  const [results, setResults] = useState<FileHash[]>([]);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setResults([]);
    }
  };

  const toggleAlgo = (algo: Algo) => {
    setAlgos(prev => ({ ...prev, [algo]: !prev[algo] }));
  };

  const handleCompute = useCallback(async () => {
    if (files.length === 0) return;
    const selectedAlgos = (Object.entries(algos) as [Algo, boolean][]).filter(([, v]) => v).map(([k]) => k);
    if (selectedAlgos.length === 0) return;

    setComputing(true);
    setError(null);
    setResults([]);
    try {
      const res: FileHash[] = [];
      for (const file of files) {
        const buffer = await file.arrayBuffer();
        const hashes: Record<string, string> = {};
        for (const algo of selectedAlgos) {
          if (algo === "MD5") {
            hashes[algo] = await computeMD5Hash(buffer);
          } else {
            hashes[algo] = await computeWebCryptoHash(buffer, algo);
          }
        }
        res.push({ name: file.name, size: file.size, hashes });
      }
      setResults(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hashing failed");
    } finally {
      setComputing(false);
    }
  }, [files, algos]);

  const selectedAlgos = (Object.entries(algos) as [Algo, boolean][]).filter(([, v]) => v).map(([k]) => k);

  const exportText = results.map(r =>
    `${r.name}\n${Object.entries(r.hashes).map(([a, h]) => `  ${a}: ${h}`).join("\n")}`
  ).join("\n\n");

  return (
    <ToolShell
      title="Batch Hash Generator"
      description="Compute hashes for multiple files at once with multiple algorithms."
      icon={<Files className="h-6 w-6" />}
    >
      <ToolCard title="Files">
        <input ref={inputRef} type="file" multiple onChange={handleFiles}
          className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-emerald-600 file:text-white hover:file:bg-emerald-700" />
        {files.length > 0 && <p className="text-xs text-muted-foreground">{files.length} files selected</p>}
      </ToolCard>
      <ToolCard title="Algorithms">
        <div className="flex flex-wrap gap-2">
          {(["SHA-256", "SHA-1", "MD5"] as Algo[]).map(algo => (
            <button key={algo} onClick={() => toggleAlgo(algo)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                algos[algo] ? "bg-emerald-600 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}>
              {algo}
            </button>
          ))}
        </div>
        <button onClick={handleCompute} disabled={computing || files.length === 0 || selectedAlgos.length === 0}
          className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
          {computing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Files className="h-4 w-4" />}
          {computing ? "Computing..." : "Hash All"}
        </button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {results.length > 0 && (
        <ToolCard title="Results">
          <div className="flex justify-end"><CopyButton value={exportText} /></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-2 pr-4">File</th>
                  {selectedAlgos.map(a => <th key={a} className="pb-2 pr-4">{a}</th>)}
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2 pr-4">
                      <span className="font-medium">{r.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">({(r.size / 1024).toFixed(1)}KB)</span>
                    </td>
                    {selectedAlgos.map(a => (
                      <td key={a} className="py-2 pr-4">
                        <div className="flex items-center gap-1">
                          <code className="text-xs font-mono text-emerald-400 break-all max-w-[200px] truncate">
                            {r.hashes[a]}
                          </code>
                          <CopyButton value={r.hashes[a]} />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
