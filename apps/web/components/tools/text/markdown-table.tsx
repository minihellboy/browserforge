"use client";

import { useState, useMemo } from "react";
import { Table2, Plus, Minus } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type Align = "left" | "center" | "right";

export default function MarkdownTable() {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [cells, setCells] = useState<string[][]>(
    Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 3 }, (_, c) =>
        r === 0 ? `Header ${c + 1}` : `Row ${r} Col ${c + 1}`
      )
    )
  );
  const [alignments, setAlignments] = useState<Align[]>(["left", "left", "left"]);

  const updateCell = (r: number, c: number, value: string) => {
    setCells(prev => prev.map((row, ri) => ri === r ? row.map((cell, ci) => ci === c ? value : cell) : row));
  };

  const addRow = () => {
    setRows(r => r + 1);
    setCells(prev => [...prev, Array(cols).fill("")]);
  };

  const removeRow = () => {
    if (rows <= 1) return;
    setRows(r => r - 1);
    setCells(prev => prev.slice(0, -1));
  };

  const addCol = () => {
    setCols(c => c + 1);
    setCells(prev => prev.map(row => [...row, ""]));
    setAlignments(prev => [...prev, "left"]);
  };

  const removeCol = () => {
    if (cols <= 1) return;
    setCols(c => c - 1);
    setCells(prev => prev.map(row => row.slice(0, -1)));
    setAlignments(prev => prev.slice(0, -1));
  };

  const cycleAlignment = (col: number) => {
    const order: Align[] = ["left", "center", "right"];
    setAlignments(prev => prev.map((a, i) => i === col ? order[(order.indexOf(a) + 1) % 3] : a));
  };

  const markdown = useMemo(() => {
    const header = cells[0] || [];
    const totalRows = rows + 1; // +1 for header
    const allRows = cells.slice(0, totalRows);

    const colWidths = Array.from({ length: cols }, (_, c) =>
      Math.max(3, ...allRows.map(row => (row[c] || "").length))
    );

    const pad = (s: string, w: number, align: Align) => {
      const diff = w - s.length;
      if (diff <= 0) return s;
      if (align === "center") return " ".repeat(Math.floor(diff / 2)) + s + " ".repeat(Math.ceil(diff / 2));
      if (align === "right") return " ".repeat(diff) + s;
      return s + " ".repeat(diff);
    };

    const headerLine = "| " + header.map((h, i) => pad(h || "", colWidths[i], alignments[i])).join(" | ") + " |";

    const sepLine = "| " + colWidths.map((w, i) => {
      const a = alignments[i];
      const inner = "-".repeat(w);
      if (a === "center") return `:${inner.slice(1, -1)}:`;
      if (a === "right") return `${inner.slice(0, -1)}:`;
      return inner;
    }).join(" | ") + " |";

    const dataLines = allRows.slice(1).map(row =>
      "| " + Array.from({ length: cols }, (_, c) =>
        pad(row[c] || "", colWidths[c], alignments[c])
      ).join(" | ") + " |"
    );

    return [headerLine, sepLine, ...dataLines].join("\n");
  }, [cells, rows, cols, alignments]);

  return (
    <ToolShell
      title="Markdown Table Generator"
      description="Create markdown tables with a visual editor."
      icon={<Table2 className="h-6 w-6" />}
    >
      <ToolCard title="Table Editor">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs">Rows:</span>
          <button onClick={removeRow} disabled={rows <= 1} className="p-1 rounded bg-secondary disabled:opacity-50"><Minus className="h-3 w-3" /></button>
          <span className="text-sm font-mono w-6 text-center">{rows}</span>
          <button onClick={addRow} className="p-1 rounded bg-secondary"><Plus className="h-3 w-3" /></button>
          <span className="text-xs ml-4">Cols:</span>
          <button onClick={removeCol} disabled={cols <= 1} className="p-1 rounded bg-secondary disabled:opacity-50"><Minus className="h-3 w-3" /></button>
          <span className="text-sm font-mono w-6 text-center">{cols}</span>
          <button onClick={addCol} className="p-1 rounded bg-secondary"><Plus className="h-3 w-3" /></button>
        </div>
        <div className="overflow-x-auto">
          <table className="border-collapse">
            <thead>
              <tr>
                <th className="p-0.5 w-6" />
                {Array.from({ length: cols }, (_, c) => (
                  <th key={c} className="p-0.5">
                    <button onClick={() => cycleAlignment(c)}
                      className="w-full text-[10px] text-muted-foreground bg-secondary rounded px-1 py-0.5 hover:bg-secondary/80">
                      {alignments[c]}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows + 1 }, (_, r) => (
                <tr key={r}>
                  <td className="p-0.5 text-[10px] text-muted-foreground text-right pr-1">
                    {r === 0 ? "H" : r}
                  </td>
                  {Array.from({ length: cols }, (_, c) => (
                    <td key={c} className="p-0.5">
                      <input value={cells[r]?.[c] || ""} onChange={(e) => updateCell(r, c, e.target.value)}
                        className={`w-full min-w-[80px] rounded border border-input bg-background px-2 py-1 text-xs font-mono ${
                          r === 0 ? "font-bold" : ""
                        }`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolCard>
      <ToolCard title="Markdown Output">
        <div className="flex justify-end"><CopyButton value={markdown} /></div>
        <pre className="text-sm font-mono text-emerald-400 whitespace-pre">{markdown}</pre>
      </ToolCard>
      <ToolCard title="Preview">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-border">
                {cells[0]?.map((h, c) => (
                  <th key={c} className={`p-2 font-bold ${
                    alignments[c] === "center" ? "text-center" : alignments[c] === "right" ? "text-right" : "text-left"
                  }`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cells.slice(1, rows + 1).map((row, r) => (
                <tr key={r} className="border-b border-border/50">
                  {row.map((cell, c) => (
                    <td key={c} className={`p-2 ${
                      alignments[c] === "center" ? "text-center" : alignments[c] === "right" ? "text-right" : "text-left"
                    }`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
