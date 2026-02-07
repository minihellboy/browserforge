"use client";

import React, { useState, useMemo } from "react";
import { GitCompareArrows } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

interface DiffLine {
  left: string;
  right: string;
  type: "equal" | "added" | "removed" | "modified";
  leftNum: number | null;
  rightNum: number | null;
}

function computeLCS(a: string[], b: string[]): boolean[][] {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const inLCS: boolean[][] = [new Array(m).fill(false), new Array(n).fill(false)];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      inLCS[0][i - 1] = true;
      inLCS[1][j - 1] = true;
      i--; j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  return inLCS;
}

function computeDiff(original: string, modified: string): DiffLine[] {
  const a = original.split("\n");
  const b = modified.split("\n");
  const inLCS = computeLCS(a, b);
  const lines: DiffLine[] = [];
  let ai = 0, bi = 0, leftNum = 1, rightNum = 1;

  while (ai < a.length || bi < b.length) {
    if (ai < a.length && inLCS[0][ai] && bi < b.length && inLCS[1][bi]) {
      lines.push({ left: a[ai], right: b[bi], type: "equal", leftNum: leftNum++, rightNum: rightNum++ });
      ai++; bi++;
    } else if (ai < a.length && !inLCS[0][ai]) {
      lines.push({ left: a[ai], right: "", type: "removed", leftNum: leftNum++, rightNum: null });
      ai++;
    } else if (bi < b.length && !inLCS[1][bi]) {
      lines.push({ left: "", right: b[bi], type: "added", leftNum: null, rightNum: rightNum++ });
      bi++;
    } else {
      break;
    }
  }
  return lines;
}

export default function SideBySideDiff() {
  const [original, setOriginal] = useState("function hello() {\n  console.log('hello');\n  return true;\n}");
  const [modified, setModified] = useState("function hello() {\n  console.log('hello world');\n  const x = 1;\n  return true;\n}");

  const diff = useMemo(() => computeDiff(original, modified), [original, modified]);

  const stats = useMemo(() => {
    const added = diff.filter(d => d.type === "added").length;
    const removed = diff.filter(d => d.type === "removed").length;
    const unchanged = diff.filter(d => d.type === "equal").length;
    return { added, removed, unchanged };
  }, [diff]);

  const bgClass = (type: string, side: "left" | "right") => {
    if (type === "removed" && side === "left") return "bg-red-500/10";
    if (type === "added" && side === "right") return "bg-emerald-500/10";
    return "";
  };

  return (
    <ToolShell
      title="Side-by-Side Diff"
      description="Compare two text blocks with a side-by-side diff view."
      icon={<GitCompareArrows className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Original">
          <textarea value={original} onChange={(e) => setOriginal(e.target.value)}
            rows={8} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
        </ToolCard>
        <ToolCard title="Modified">
          <textarea value={modified} onChange={(e) => setModified(e.target.value)}
            rows={8} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
        </ToolCard>
      </div>
      <div className="flex gap-4 text-sm">
        <span className="text-emerald-400">+{stats.added} added</span>
        <span className="text-red-400">-{stats.removed} removed</span>
        <span className="text-muted-foreground">{stats.unchanged} unchanged</span>
      </div>
      <ToolCard title="Diff View">
        <div className="grid grid-cols-2 gap-0 border border-border rounded-lg overflow-hidden font-mono text-xs">
          {diff.map((line, i) => (
            <React.Fragment key={i}>
              <div className={`flex border-b border-border/30 ${bgClass(line.type, "left")}`}>
                <span className="w-8 text-right pr-2 text-muted-foreground select-none shrink-0 border-r border-border/30 py-0.5">
                  {line.leftNum ?? ""}
                </span>
                <span className={`flex-1 px-2 py-0.5 whitespace-pre ${line.type === "removed" ? "text-red-400" : ""}`}>
                  {line.type === "removed" && <span className="text-red-500 mr-1">-</span>}
                  {line.left}
                </span>
              </div>
              <div className={`flex border-b border-border/30 border-l border-border/30 ${bgClass(line.type, "right")}`}>
                <span className="w-8 text-right pr-2 text-muted-foreground select-none shrink-0 border-r border-border/30 py-0.5">
                  {line.rightNum ?? ""}
                </span>
                <span className={`flex-1 px-2 py-0.5 whitespace-pre ${line.type === "added" ? "text-emerald-400" : ""}`}>
                  {line.type === "added" && <span className="text-emerald-500 mr-1">+</span>}
                  {line.right}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
