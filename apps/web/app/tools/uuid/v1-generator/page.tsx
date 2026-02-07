"use client";

import { useState, useCallback } from "react";
import { Fingerprint, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { v1 as uuidv1 } from "uuid";

export default function UUIDv1GeneratorPage() {
  const [uuid, setUuid] = useState(() => uuidv1());
  const [count, setCount] = useState(1);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    if (count === 1) {
      const id = uuidv1();
      setUuid(id);
      setUuids([]);
    } else {
      const ids = Array.from({ length: count }, () => uuidv1());
      setUuids(ids);
      setUuid(ids[0]);
    }
  }, [count]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allText = uuids.length > 0 ? uuids.join("\n") : uuid;

  return (
    <ToolShell title="UUID v1 Generator" description="Generate time-based UUID v1 identifiers (RFC 4122)" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex items-center gap-4">
          <label className="text-sm text-muted-foreground">Count:</label>
          <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
            className="w-20 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        </div>
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate
        </button>
      </div>

      <ToolCard title="UUID v1">
        {uuids.length > 0 ? (
          <div className="space-y-2">
            <div className="flex justify-end">
              <button onClick={() => handleCopy(allText)} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                {copied ? "Copied!" : "Copy all"}
              </button>
            </div>
            <div className="bg-background border border-border rounded-lg p-3 max-h-[300px] overflow-y-auto">
              {uuids.map((id, i) => (
                <div key={i} className="flex items-center justify-between py-1 group">
                  <code className="text-sm font-mono">{id}</code>
                  <button onClick={() => handleCopy(id)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-secondary transition-all">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input readOnly value={uuid} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
            <button onClick={() => handleCopy(uuid)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
