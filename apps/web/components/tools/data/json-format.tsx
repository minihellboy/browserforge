"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Braces } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function JsonFormatTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState(2);

  const format = () => {
    setError("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const minify = () => {
    setError("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const sortKeys = () => {
    setError("");
    try {
      const parsed = JSON.parse(input);
      const sorted = sortObjectKeys(parsed);
      setOutput(JSON.stringify(sorted, null, indent));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  function sortObjectKeys(obj: any): any {
    if (Array.isArray(obj)) return obj.map(sortObjectKeys);
    if (typeof obj === "object" && obj !== null) {
      return Object.keys(obj).sort().reduce((acc: any, key) => {
        acc[key] = sortObjectKeys(obj[key]);
        return acc;
      }, {});
    }
    return obj;
  }

  const stats = (() => {
    try {
      const parsed = JSON.parse(input || "null");
      const countNodes = (obj: any): number => {
        if (Array.isArray(obj)) return 1 + obj.reduce((s, i) => s + countNodes(i), 0);
        if (typeof obj === "object" && obj !== null) return 1 + Object.values(obj).reduce((s: number, v) => s + countNodes(v), 0);
        return 1;
      };
      return {
        type: Array.isArray(parsed) ? "array" : typeof parsed,
        nodes: countNodes(parsed),
        size: new Blob([input]).size,
      };
    } catch {
      return null;
    }
  })();

  return (
    <ToolShell title="JSON Formatter" description="Format, minify, and sort JSON with configurable indentation" icon={<Braces className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Indent:</label>
            <select className="bg-secondary rounded px-2 py-1 text-sm" value={indent} onChange={(e) => setIndent(Number(e.target.value))}>
              <option value={1}>1 space</option>
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
              <option value={8}>Tab (8)</option>
            </select>
          </div>
          <Button onClick={format} size="sm">Format</Button>
          <Button onClick={minify} size="sm" variant="secondary">Minify</Button>
          <Button onClick={sortKeys} size="sm" variant="secondary">Sort Keys</Button>
        </div>
      </ToolCard>

      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder='{"name":"John","age":30,"city":"NYC"}' />
      </ToolCard>

      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}

      {stats && (
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>Type: <span className="text-foreground">{stats.type}</span></span>
          <span>Nodes: <span className="text-foreground">{stats.nodes}</span></span>
          <span>Size: <span className="text-foreground">{stats.size} bytes</span></span>
        </div>
      )}

      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
