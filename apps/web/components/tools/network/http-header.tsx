"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";

function parseHeaders(raw: string): { name: string; value: string; description: string }[] {
  const KNOWN: Record<string, string> = {
    "content-type": "Media type of the resource", "authorization": "Authentication credentials",
    "cache-control": "Caching directives", "accept": "Acceptable media types",
    "content-length": "Size of the body in bytes", "user-agent": "Client software identifier",
    "host": "Target host", "cookie": "Client cookies", "set-cookie": "Server cookies",
    "x-forwarded-for": "Original client IP (proxy)", "access-control-allow-origin": "CORS origin",
    "content-encoding": "Compression encoding", "transfer-encoding": "Transfer coding",
    "etag": "Resource version identifier", "last-modified": "Last modification date",
    "location": "Redirect URL", "server": "Server software",
  };
  return raw.split("\n").filter((l) => l.includes(":")).map((line) => {
    const idx = line.indexOf(":");
    const name = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    return { name, value, description: KNOWN[name.toLowerCase()] || "" };
  });
}

export default function HttpHeaderTool() {
  const [input, setInput] = useState("Content-Type: application/json\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9\nCache-Control: max-age=3600\nX-Request-ID: abc123");
  const [headers, setHeaders] = useState<ReturnType<typeof parseHeaders>>([]);

  return (
    <ToolShell title="HTTP Header Parser" description="Parse and analyze HTTP headers" icon={<FileCode className="h-6 w-6" />}>
      <ToolCard title="Raw Headers">
        <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Content-Type: application/json" />
        <Button onClick={() => setHeaders(parseHeaders(input))} className="mt-2">Parse</Button>
      </ToolCard>
      {headers.length > 0 && (
        <ToolCard title={`Parsed Headers (${headers.length})`}>
          <div className="space-y-3">
            {headers.map((h, i) => (
              <div key={i} className="glass rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-green-400">{h.name}</span>
                  <CopyButton value={`${h.name}: ${h.value}`} />
                </div>
                <div className="font-mono text-sm mt-1 break-all">{h.value}</div>
                {h.description && <div className="text-xs text-muted-foreground mt-1">{h.description}</div>}
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
