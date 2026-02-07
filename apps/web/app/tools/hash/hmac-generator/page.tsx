"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

type HmacAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

export default function HMACGeneratorPage() {
  const [message, setMessage] = useState("");
  const [secret, setSecret] = useState("");
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>("SHA-256");
  const [outputFormat, setOutputFormat] = useState<"hex" | "base64">("hex");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = useCallback(async () => {
    if (!message || !secret) { setResult(""); return; }
    try {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(secret),
        { name: "HMAC", hash: algorithm },
        false,
        ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
      setResult(outputFormat === "base64" ? toBase64(sig) : toHex(sig));
    } catch (e) {
      setResult(`Error: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  }, [message, secret, algorithm, outputFormat]);

  const handleCopy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="HMAC Generator" description="Generate HMAC (Hash-based Message Authentication Code) using Web Crypto API" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Message">
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Enter message..."
          className="w-full min-h-[100px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Secret Key">
        <input type="text" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Enter secret key..."
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Algorithm:</span>
            <div className="flex gap-2">
              {(["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const).map((alg) => (
                <button key={alg} onClick={() => setAlgorithm(alg)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${algorithm === alg ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{alg}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Output:</span>
            <div className="flex gap-2">
              {(["hex", "base64"] as const).map((fmt) => (
                <button key={fmt} onClick={() => setOutputFormat(fmt)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${outputFormat === fmt ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{fmt.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </div>
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={generate} disabled={!message || !secret}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          Generate HMAC
        </button>
      </div>

      <ToolCard title="HMAC Result">
        <div className="flex items-center gap-2">
          <input readOnly value={result} placeholder="HMAC will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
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
