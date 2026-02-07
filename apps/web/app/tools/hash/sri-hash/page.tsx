"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

type SRIAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";

export default function SRIHashPage() {
  const [input, setInput] = useState("");
  const [algorithms, setAlgorithms] = useState<SRIAlgorithm[]>(["SHA-384"]);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [scriptTag, setScriptTag] = useState("");
  const [url, setUrl] = useState("");

  const generateSRI = useCallback(async (data: ArrayBuffer, algs: SRIAlgorithm[]) => {
    const hashes: string[] = [];
    for (const alg of algs) {
      const buf = await crypto.subtle.digest(alg, data);
      const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
      const prefix = alg.replace("-", "").toLowerCase();
      hashes.push(`${prefix}-${b64}`);
    }
    return hashes.join(" ");
  }, []);

  const compute = useCallback(async (data: ArrayBuffer, algs: SRIAlgorithm[], u: string) => {
    const sri = await generateSRI(data, algs);
    setResult(sri);
    if (u) {
      const ext = u.split(".").pop()?.split("?")[0]?.toLowerCase();
      if (ext === "css") {
        setScriptTag(`<link rel="stylesheet" href="${u}" integrity="${sri}" crossorigin="anonymous">`);
      } else {
        setScriptTag(`<script src="${u}" integrity="${sri}" crossorigin="anonymous"><\/script>`);
      }
    } else {
      setScriptTag("");
    }
  }, [generateSRI]);

  const handleInputChange = (text: string) => {
    setInput(text);
    setFile(null);
    if (text) compute(new TextEncoder().encode(text).buffer, algorithms, url);
    else { setResult(""); setScriptTag(""); }
  };

  const handleFileSelect = async (f: File) => {
    setFile(f);
    setInput("");
    const buf = await f.arrayBuffer();
    compute(buf, algorithms, url);
  };

  const toggleAlgorithm = (alg: SRIAlgorithm) => {
    const newAlgs = algorithms.includes(alg) ? algorithms.filter((a) => a !== alg) : [...algorithms, alg].sort();
    if (newAlgs.length === 0) return;
    setAlgorithms(newAlgs);
    if (file) file.arrayBuffer().then((buf) => compute(buf, newAlgs, url));
    else if (input) compute(new TextEncoder().encode(input).buffer, newAlgs, url);
  };

  const handleCopy = (text: string) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="SRI Hash Generator" description="Generate Subresource Integrity (SRI) hashes for scripts and stylesheets" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Resource Content">
        <textarea value={input} onChange={(e) => handleInputChange(e.target.value)} placeholder="Paste resource content (JS/CSS)..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        <div className="text-xs text-muted-foreground">Or upload a file:</div>
        <FileDropzone onFileSelect={handleFileSelect} currentFile={file} onClear={() => { setFile(null); setResult(""); setScriptTag(""); }} accept=".js,.css,.mjs" />
      </ToolCard>

      <ToolCard title="Resource URL (optional)">
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://cdn.example.com/lib.js"
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Algorithms">
        <div className="flex gap-2">
          {(["SHA-256", "SHA-384", "SHA-512"] as const).map((alg) => (
            <button key={alg} onClick={() => toggleAlgorithm(alg)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${algorithms.includes(alg) ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >{alg}</button>
          ))}
        </div>
      </ToolCard>

      {result && (
        <>
          <ToolCard title="SRI Hash">
            <div className="flex items-center gap-2">
              <input readOnly value={result} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
              <button onClick={() => handleCopy(result)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </ToolCard>
          {scriptTag && (
            <ToolCard title="HTML Tag">
              <div className="flex items-start gap-2">
                <code className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-xs break-all whitespace-pre-wrap">{scriptTag}</code>
                <button onClick={() => handleCopy(scriptTag)} className="p-2 rounded-lg hover:bg-secondary transition-colors shrink-0">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </ToolCard>
          )}
        </>
      )}
    </ToolShell>
  );
}
