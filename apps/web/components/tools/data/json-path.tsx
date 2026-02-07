"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function evaluateJsonPath(data: any, path: string): any[] {
  const parts = path.replace(/^\$\.?/, "").split(".").filter(Boolean);
  let current: any[] = [data];

  for (const part of parts) {
    const next: any[] = [];
    const arrayMatch = part.match(/^(\w+)\[(\d+|\*)\]$/);

    for (const item of current) {
      if (arrayMatch) {
        const key = arrayMatch[1];
        const index = arrayMatch[2];
        const val = item?.[key];
        if (Array.isArray(val)) {
          if (index === "*") {
            next.push(...val);
          } else {
            const i = parseInt(index, 10);
            if (i < val.length) next.push(val[i]);
          }
        }
      } else if (part === "*") {
        if (typeof item === "object" && item !== null) {
          next.push(...Object.values(item));
        }
      } else if (part.startsWith("[") && part.endsWith("]")) {
        const inner = part.slice(1, -1);
        if (inner === "*" && Array.isArray(item)) {
          next.push(...item);
        } else {
          const idx = parseInt(inner, 10);
          if (Array.isArray(item) && idx < item.length) next.push(item[idx]);
        }
      } else {
        if (item && typeof item === "object" && part in item) {
          next.push(item[part]);
        }
      }
    }
    current = next;
  }

  return current;
}

export default function JsonPathTool() {
  const [json, setJson] = useState("");
  const [path, setPath] = useState("$.");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [matchCount, setMatchCount] = useState(0);

  const evaluate = () => {
    setError("");
    try {
      const data = JSON.parse(json);
      const results = evaluateJsonPath(data, path);
      setMatchCount(results.length);
      setOutput(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
      setMatchCount(0);
    }
  };

  return (
    <ToolShell title="JSON Path Evaluator" description="Test JSONPath expressions against JSON data" icon={<Route className="h-6 w-6" />}>
      <ToolCard title="JSON Data">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={json} onChange={(e) => setJson(e.target.value)} placeholder='{"store":{"book":[{"title":"Book 1","price":10},{"title":"Book 2","price":20}]}}' />
      </ToolCard>

      <ToolCard title="JSONPath Expression">
        <div className="flex gap-2">
          <Input value={path} onChange={(e) => setPath(e.target.value)} placeholder="$.store.book[0].title" className="font-mono" />
          <Button onClick={evaluate}>Evaluate</Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground space-y-1">
          <p>Examples: <code className="text-foreground">$.store.book[0].title</code> | <code className="text-foreground">$.store.book[*].price</code> | <code className="text-foreground">$.store.*</code></p>
        </div>
      </ToolCard>

      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}

      {output && (
        <ToolCard title={`Result (${matchCount} match${matchCount !== 1 ? "es" : ""})`}>
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
