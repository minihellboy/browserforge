"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { GitCompare } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiffLine {
  type: "equal" | "add" | "remove";
  content: string;
  oldLine?: number;
  newLine?: number;
}

function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const result: DiffLine[] = [];

  // Simple LCS-based diff
  const m = oldLines.length;
  const n = newLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  let i = m, j = n;
  const backtrack: DiffLine[] = [];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      backtrack.push({ type: "equal", content: oldLines[i - 1], oldLine: i, newLine: j });
      i--; j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      backtrack.push({ type: "add", content: newLines[j - 1], newLine: j });
      j--;
    } else {
      backtrack.push({ type: "remove", content: oldLines[i - 1], oldLine: i });
      i--;
    }
  }

  return backtrack.reverse();
}

export default function TextDiffTool() {
  const [oldText, setOldText] = useState("");
  const [newText, setNewText] = useState("");
  const [viewMode, setViewMode] = useState<"side" | "inline">("side");

  const diff = useMemo(() => computeDiff(oldText, newText), [oldText, newText]);
  const stats = useMemo(() => ({
    added: diff.filter((d) => d.type === "add").length,
    removed: diff.filter((d) => d.type === "remove").length,
    unchanged: diff.filter((d) => d.type === "equal").length,
  }), [diff]);

  const unifiedDiff = useMemo(() => {
    const lines: string[] = [];
    for (const d of diff) {
      if (d.type === "add") lines.push(`+${d.content}`);
      else if (d.type === "remove") lines.push(`-${d.content}`);
      else lines.push(` ${d.content}`);
    }
    return lines.join("\n");
  }, [diff]);

  return (
    <ToolShell title="Text Diff" description="Compare two texts and see differences" icon={<GitCompare className="h-6 w-6" />}>
      <div className="flex gap-2">
        <button onClick={() => setViewMode("side")} className={cn("px-3 py-1 rounded text-sm", viewMode === "side" ? "bg-green-500/20 text-green-400" : "text-muted-foreground")}>Side by Side</button>
        <button onClick={() => setViewMode("inline")} className={cn("px-3 py-1 rounded text-sm", viewMode === "inline" ? "bg-green-500/20 text-green-400" : "text-muted-foreground")}>Inline</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Original">
          <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={oldText} onChange={(e) => setOldText(e.target.value)} placeholder="Paste original text..." />
        </ToolCard>
        <ToolCard title="Modified">
          <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Paste modified text..." />
        </ToolCard>
      </div>

      {(oldText || newText) && (
        <>
          <div className="flex gap-4 text-sm">
            <span className="text-green-400">+{stats.added} added</span>
            <span className="text-red-400">-{stats.removed} removed</span>
            <span className="text-muted-foreground">{stats.unchanged} unchanged</span>
          </div>

          <ToolCard title="Diff">
            <div className="flex justify-end mb-2"><CopyButton value={unifiedDiff} /></div>
            <div className="font-mono text-sm overflow-auto max-h-[500px]">
              {diff.map((d, idx) => (
                <div key={idx} className={cn("px-2 py-0.5 whitespace-pre", d.type === "add" && "bg-green-500/10 text-green-400", d.type === "remove" && "bg-red-500/10 text-red-400")}>
                  <span className="inline-block w-6 text-muted-foreground text-right mr-2">{d.type === "remove" ? d.oldLine : d.type === "add" ? "" : d.oldLine}</span>
                  <span className="inline-block w-6 text-muted-foreground text-right mr-2">{d.type === "add" ? d.newLine : d.type === "remove" ? "" : d.newLine}</span>
                  <span className="inline-block w-4">{d.type === "add" ? "+" : d.type === "remove" ? "-" : " "}</span>
                  {d.content}
                </div>
              ))}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
