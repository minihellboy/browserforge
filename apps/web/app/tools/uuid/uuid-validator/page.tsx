"use client";

import { useState } from "react";
import { Fingerprint, CheckCircle2, XCircle } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { validate as uuidValidate, version as uuidVersion } from "uuid";

export default function UUIDValidatorPage() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<Array<{ uuid: string; valid: boolean; version: number | null }>>([]);

  const handleChange = (value: string) => {
    setInput(value);
    if (!value.trim()) { setResults([]); return; }

    const lines = value.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
    const checked = lines.map((line) => {
      const valid = uuidValidate(line);
      return {
        uuid: line,
        valid,
        version: valid ? uuidVersion(line) : null,
      };
    });
    setResults(checked);
  };

  const validCount = results.filter((r) => r.valid).length;
  const invalidCount = results.filter((r) => !r.valid).length;

  return (
    <ToolShell title="UUID Validator" description="Validate UUIDs for RFC 4122 compliance" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea value={input} onChange={(e) => handleChange(e.target.value)}
          placeholder="Enter one or more UUIDs (one per line, or comma-separated)..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      {results.length > 0 && (
        <>
          <ToolCard>
            <div className="flex gap-4 text-sm">
              <span className="text-green-500 font-medium">{validCount} valid</span>
              {invalidCount > 0 && <span className="text-destructive font-medium">{invalidCount} invalid</span>}
            </div>
          </ToolCard>

          <ToolCard title="Results">
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {results.map((r, i) => (
                <div key={i} className={`flex items-center gap-3 p-2 rounded-lg ${r.valid ? "bg-green-500/5" : "bg-destructive/5"}`}>
                  {r.valid ? <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" /> : <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                  <code className="text-sm font-mono flex-1 break-all">{r.uuid}</code>
                  {r.valid && <span className="text-xs text-muted-foreground shrink-0">v{r.version}</span>}
                </div>
              ))}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
