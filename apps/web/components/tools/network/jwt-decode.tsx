"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

function decodeJWT(token: string) {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT format (expected 3 parts)");

  const decodeB64 = (s: string) => {
    const padded = s.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(padded));
  };

  const header = decodeB64(parts[0]);
  const payload = decodeB64(parts[1]);

  const isExpired = payload.exp ? payload.exp * 1000 < Date.now() : null;
  const issuedAt = payload.iat ? new Date(payload.iat * 1000).toISOString() : null;
  const expiresAt = payload.exp ? new Date(payload.exp * 1000).toISOString() : null;

  return { header, payload, signature: parts[2], isExpired, issuedAt, expiresAt };
}

export default function JwtDecodeTool() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ReturnType<typeof decodeJWT> | null>(null);
  const [error, setError] = useState("");

  const decode = () => {
    setError("");
    try {
      setResult(decodeJWT(input));
    } catch (e: any) {
      setError(e.message);
      setResult(null);
    }
  };

  return (
    <ToolShell title="JWT Decoder" description="Decode and inspect JSON Web Tokens" icon={<Eye className="h-6 w-6" />}>
      <ToolCard title="JWT Token">
        <textarea className="w-full min-h-[100px] bg-transparent font-mono text-xs resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." />
        <Button onClick={decode} className="mt-2">Decode</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <>
          <ToolCard title="Header">
            <div className="flex justify-end mb-2"><CopyButton value={JSON.stringify(result.header, null, 2)} /></div>
            <pre className="font-mono text-sm text-red-400">{JSON.stringify(result.header, null, 2)}</pre>
          </ToolCard>
          <ToolCard title="Payload">
            <div className="flex justify-end mb-2"><CopyButton value={JSON.stringify(result.payload, null, 2)} /></div>
            <pre className="font-mono text-sm text-purple-400">{JSON.stringify(result.payload, null, 2)}</pre>
          </ToolCard>
          <ToolCard title="Status">
            <div className="flex flex-wrap gap-4 text-sm">
              {result.issuedAt && <div>Issued: <span className="font-mono">{result.issuedAt}</span></div>}
              {result.expiresAt && <div>Expires: <span className="font-mono">{result.expiresAt}</span></div>}
              {result.isExpired !== null && (
                <div className={result.isExpired ? "text-destructive" : "text-green-400"}>
                  {result.isExpired ? "EXPIRED" : "VALID (not expired)"}
                </div>
              )}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
