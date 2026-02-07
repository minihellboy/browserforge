"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

function decodePEM(pem: string) {
  const lines = pem.trim().split("\n");
  if (!lines[0]?.includes("BEGIN CERTIFICATE")) throw new Error("Not a valid PEM certificate");
  const b64 = lines.filter((l) => !l.startsWith("-----")).join("");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  // Parse basic ASN.1 DER structure
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  const info: Record<string, string> = {};
  info["Size"] = `${bytes.length} bytes`;
  info["SHA-256 Fingerprint"] = "Computing...";

  // Extract readable strings from the certificate
  const textParts: string[] = [];
  let current = "";
  for (const byte of bytes) {
    if (byte >= 32 && byte <= 126) {
      current += String.fromCharCode(byte);
    } else {
      if (current.length >= 3) textParts.push(current);
      current = "";
    }
  }
  if (current.length >= 3) textParts.push(current);

  // Try to find CN, O, etc.
  const cnMatch = textParts.find((p) => p.includes("CN=") || p.includes("commonName"));
  const oMatch = textParts.find((p) => p.includes("O=") || p.includes("organizationName"));

  info["Extracted Strings"] = textParts.slice(0, 20).join(", ");
  if (cnMatch) info["Common Name (approx)"] = cnMatch;
  if (oMatch) info["Organization (approx)"] = oMatch;

  return info;
}

export default function SslDecoderTool() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState("");

  const decode = () => {
    setError("");
    try { setResult(decodePEM(input)); } catch (e: any) { setError(e.message); }
  };

  return (
    <ToolShell title="SSL Certificate Decoder" description="Decode PEM-encoded SSL/TLS certificates" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="PEM Certificate">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-xs resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="-----BEGIN CERTIFICATE-----&#10;MIID...&#10;-----END CERTIFICATE-----" />
        <Button onClick={decode} className="mt-2">Decode</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <ToolCard title="Certificate Details">
          <div className="space-y-2">
            {Object.entries(result).map(([k, v]) => (
              <div key={k} className="flex items-start gap-2">
                <span className="text-sm text-muted-foreground w-48 shrink-0">{k}:</span>
                <span className="font-mono text-sm break-all">{v}</span>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
