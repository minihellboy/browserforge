"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { GitCompare } from "lucide-react";
import { Button } from "@/components/ui/button";

function generateUnifiedDiff(oldText: string, newText: string, oldName = "a/file", newName = "b/file"): string {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const lines: string[] = [`--- ${oldName}`, `+++ ${newName}`];

  // Simple diff algorithm
  const m = oldLines.length, n = newLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = oldLines[i - 1] === newLines[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);

  const ops: { type: string; oldIdx: number; newIdx: number; text: string }[] = [];
  let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      ops.unshift({ type: " ", oldIdx: i, newIdx: j, text: oldLines[i - 1] });
      i--; j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.unshift({ type: "+", oldIdx: -1, newIdx: j, text: newLines[j - 1] });
      j--;
    } else {
      ops.unshift({ type: "-", oldIdx: i, newIdx: -1, text: oldLines[i - 1] });
      i--;
    }
  }

  // Group into hunks with 3 lines context
  let hunkStart = -1;
  for (let k = 0; k < ops.length; k++) {
    if (ops[k].type !== " ") {
      if (hunkStart === -1) hunkStart = Math.max(0, k - 3);
      const hunkEnd = Math.min(ops.length, k + 4);
      const oldStart = ops[hunkStart].oldIdx > 0 ? ops[hunkStart].oldIdx : 1;
      const newStart = ops[hunkStart].newIdx > 0 ? ops[hunkStart].newIdx : 1;
      lines.push(`@@ -${oldStart},${hunkEnd - hunkStart} +${newStart},${hunkEnd - hunkStart} @@`);
      for (let h = hunkStart; h < hunkEnd; h++) {
        lines.push(`${ops[h].type}${ops[h].text}`);
      }
      hunkStart = -1;
      k = hunkEnd - 1;
    }
  }

  return lines.join("\n");
}

export default function DiffPatchTool() {
  const [oldText, setOldText] = useState("");
  const [newText, setNewText] = useState("");
  const [oldName, setOldName] = useState("a/file.txt");
  const [newName, setNewName] = useState("b/file.txt");
  const [output, setOutput] = useState("");

  const generate = () => {
    setOutput(generateUnifiedDiff(oldText, newText, oldName, newName));
  };

  return (
    <ToolShell title="Diff/Patch Generator" description="Generate unified diff format patches" icon={<GitCompare className="h-6 w-6" />}>
      <ToolCard title="File Names">
        <div className="flex gap-2">
          <input className="flex-1 bg-secondary rounded px-2 py-1 text-sm font-mono" value={oldName} onChange={(e) => setOldName(e.target.value)} />
          <input className="flex-1 bg-secondary rounded px-2 py-1 text-sm font-mono" value={newName} onChange={(e) => setNewName(e.target.value)} />
        </div>
      </ToolCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Original">
          <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={oldText} onChange={(e) => setOldText(e.target.value)} placeholder="Original content..." />
        </ToolCard>
        <ToolCard title="Modified">
          <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Modified content..." />
        </ToolCard>
      </div>

      <Button onClick={generate}>Generate Patch</Button>

      {output && (
        <ToolCard title="Unified Diff">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap overflow-auto max-h-[400px]">
            {output.split("\n").map((line, i) => (
              <div key={i} className={line.startsWith("+") && !line.startsWith("+++") ? "text-green-400 bg-green-500/10" : line.startsWith("-") && !line.startsWith("---") ? "text-red-400 bg-red-500/10" : line.startsWith("@@") ? "text-cyan-400" : ""}>
                {line}
              </div>
            ))}
          </pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
