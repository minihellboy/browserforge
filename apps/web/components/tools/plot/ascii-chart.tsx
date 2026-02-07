"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Button } from "@/components/ui/button";
import { Terminal } from "lucide-react";

export default function AsciiChartTool() {
  const [input, setInput] = useState("1, 3, 5, 8, 6, 9, 12, 10, 14, 11, 15, 18, 16, 20, 17");
  const [height, setHeight] = useState(15);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const plot = useCallback(async () => {
    setError("");
    try {
      const asciichartModule = await import("asciichart");
      const values = input
        .split(/[,\s\n]+/)
        .map((v) => parseFloat(v.trim()))
        .filter((v) => !isNaN(v));

      if (values.length === 0) {
        setError("No valid numbers found");
        return;
      }

      const chart = asciichartModule.plot(values, {
        height: Math.max(5, Math.min(height, 40)),
      });

      setOutput(chart);
    } catch (e: any) {
      setError(e.message || "Failed to generate chart");
    }
  }, [input, height]);

  return (
    <ToolShell title="ASCII Chart" description="Generate ASCII line charts in the terminal" icon={<Terminal className="h-6 w-6" />}>
      <ToolCard title="Data">
        <textarea
          className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[80px]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter comma-separated numbers"
          spellCheck={false}
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Height:</span>
            <input type="range" min={5} max={30} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="accent-green-500" />
            <span className="w-6 text-right">{height}</span>
          </label>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </ToolCard>

      {output && (
        <ToolCard title="ASCII Chart">
          <div className="flex justify-end mb-2">
            <CopyButton value={output} />
          </div>
          <pre className="font-mono text-xs leading-tight whitespace-pre overflow-x-auto bg-background/50 rounded-lg p-4">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
