"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BasicAuthDecodeTool() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ username: string; password: string } | null>(null);
  const [error, setError] = useState("");

  const decode = () => {
    setError("");
    try {
      let b64 = input.trim();
      if (b64.toLowerCase().startsWith("basic ")) b64 = b64.slice(6);
      if (b64.startsWith("Authorization:")) b64 = b64.replace(/^Authorization:\s*Basic\s*/i, "");
      const decoded = atob(b64.trim());
      const colonIdx = decoded.indexOf(":");
      if (colonIdx === -1) throw new Error("Invalid format");
      setResult({ username: decoded.slice(0, colonIdx), password: decoded.slice(colonIdx + 1) });
    } catch (e: any) {
      setError("Invalid Basic Auth string");
      setResult(null);
    }
  };

  return (
    <ToolShell title="Basic Auth Decoder" description="Decode HTTP Basic Authentication headers" icon={<Unlock className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[80px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Authorization: Basic dXNlcjpwYXNz" />
        <Button onClick={decode} className="mt-2">Decode</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <ToolCard title="Decoded Credentials">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Username:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono">{result.username}</span>
                <CopyButton value={result.username} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Password:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono">{result.password}</span>
                <CopyButton value={result.password} />
              </div>
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
