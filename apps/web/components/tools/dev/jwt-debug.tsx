"use client";
import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Bug } from "lucide-react";
import { cn } from "@/lib/utils";

export default function JwtDebugTool() {
  const [token, setToken] = useState("");

  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    try {
      const parts = token.trim().split(".");
      if (parts.length !== 3) return { error: "Invalid JWT: expected 3 parts separated by dots" };
      const decode = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
      const header = decode(parts[0]);
      const payload = decode(parts[1]);
      return { header, payload, signature: parts[2], parts };
    } catch (e: any) {
      return { error: e.message };
    }
  }, [token]);

  return (
    <ToolShell title="JWT Debugger" description="Debug and inspect JSON Web Tokens" icon={<Bug className="h-6 w-6" />}>
      <ToolCard title="Encoded Token">
        <textarea className="w-full min-h-[100px] bg-transparent font-mono text-xs resize-y focus:outline-none" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your JWT here..." />
      </ToolCard>
      {decoded && "error" in decoded && (
        <div className="text-destructive text-sm p-3 glass rounded-lg">{decoded.error}</div>
      )}
      {decoded && !("error" in decoded) && (
        <>
          <ToolCard title="Color-coded Token">
            <pre className="font-mono text-xs break-all">
              <span className="text-red-400">{decoded.parts?.[0]}</span>
              <span className="text-muted-foreground">.</span>
              <span className="text-purple-400">{decoded.parts?.[1]}</span>
              <span className="text-muted-foreground">.</span>
              <span className="text-cyan-400">{decoded.parts?.[2]}</span>
            </pre>
          </ToolCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToolCard title="Header (ALGORITHM & TOKEN TYPE)">
              <div className="flex justify-end mb-2"><CopyButton value={JSON.stringify(decoded.header, null, 2)} /></div>
              <pre className="font-mono text-sm text-red-400">{JSON.stringify(decoded.header, null, 2)}</pre>
            </ToolCard>
            <ToolCard title="Payload (DATA)">
              <div className="flex justify-end mb-2"><CopyButton value={JSON.stringify(decoded.payload, null, 2)} /></div>
              <pre className="font-mono text-sm text-purple-400">{JSON.stringify(decoded.payload, null, 2)}</pre>
            </ToolCard>
          </div>
          {decoded.payload?.exp && (
            <ToolCard title="Token Status">
              <div className={cn("text-lg font-bold", decoded.payload.exp * 1000 < Date.now() ? "text-destructive" : "text-green-400")}>
                {decoded.payload.exp * 1000 < Date.now() ? "EXPIRED" : "NOT EXPIRED"}
              </div>
              <div className="text-sm text-muted-foreground">
                Expires: {new Date(decoded.payload.exp * 1000).toLocaleString()}
              </div>
            </ToolCard>
          )}
        </>
      )}
    </ToolShell>
  );
}
