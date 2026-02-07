"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp, Plus, Minus } from "lucide-react";
import { jStat } from "jstat";

export default function ChiSquared() {
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(2);
  const [grid, setGrid] = useState<string[][]>([
    ["10", "20"],
    ["30", "40"],
  ]);
  const [alpha, setAlpha] = useState("0.05");

  function updateCell(r: number, c: number, val: string) {
    setGrid((g) => {
      const newG = g.map((row) => [...row]);
      newG[r][c] = val;
      return newG;
    });
  }

  function addRow() {
    setRows((r) => r + 1);
    setGrid((g) => [...g, new Array(cols).fill("0")]);
  }

  function removeRow() {
    if (rows <= 2) return;
    setRows((r) => r - 1);
    setGrid((g) => g.slice(0, -1));
  }

  function addCol() {
    setCols((c) => c + 1);
    setGrid((g) => g.map((row) => [...row, "0"]));
  }

  function removeCol() {
    if (cols <= 2) return;
    setCols((c) => c - 1);
    setGrid((g) => g.map((row) => row.slice(0, -1)));
  }

  const result = useMemo(() => {
    const a = parseFloat(alpha);
    if (isNaN(a) || a <= 0 || a >= 1) return null;

    const observed: number[][] = grid.map((row) =>
      row.map((v) => {
        const n = parseFloat(v);
        return isNaN(n) ? 0 : n;
      })
    );

    const rowTotals = observed.map((row) => row.reduce((s, v) => s + v, 0));
    const colTotals = new Array(cols).fill(0);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        colTotals[c] += observed[r][c];
      }
    }
    const total = rowTotals.reduce((s, v) => s + v, 0);

    if (total === 0) return null;

    const expected: number[][] = observed.map((_, r) =>
      new Array(cols).fill(0).map((_, c) => (rowTotals[r] * colTotals[c]) / total)
    );

    let chiSq = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (expected[r][c] > 0) {
          chiSq += Math.pow(observed[r][c] - expected[r][c], 2) / expected[r][c];
        }
      }
    }

    const df = (rows - 1) * (cols - 1);
    const pValue = 1 - jStat.chisquare.cdf(chiSq, df);
    const reject = pValue < a;

    return {
      chiSquared: chiSq,
      df,
      pValue,
      reject,
      expected,
      rowTotals,
      colTotals,
      total,
    };
  }, [grid, rows, cols, alpha]);

  return (
    <ToolShell
      title="Chi-Squared Test"
      description="Perform chi-squared test of independence on a contingency table"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Observed Frequencies">
        <div className="space-y-3">
          <div className="flex gap-2">
            <button onClick={addRow} className="flex items-center gap-1 px-2 py-1 text-xs bg-secondary rounded-lg hover:bg-secondary/80">
              <Plus className="h-3 w-3" /> Row
            </button>
            <button onClick={removeRow} className="flex items-center gap-1 px-2 py-1 text-xs bg-secondary rounded-lg hover:bg-secondary/80">
              <Minus className="h-3 w-3" /> Row
            </button>
            <button onClick={addCol} className="flex items-center gap-1 px-2 py-1 text-xs bg-secondary rounded-lg hover:bg-secondary/80">
              <Plus className="h-3 w-3" /> Col
            </button>
            <button onClick={removeCol} className="flex items-center gap-1 px-2 py-1 text-xs bg-secondary rounded-lg hover:bg-secondary/80">
              <Minus className="h-3 w-3" /> Col
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="text-sm font-mono">
              <thead>
                <tr>
                  <th className="py-1 px-2 text-muted-foreground text-xs"></th>
                  {new Array(cols).fill(0).map((_, c) => (
                    <th key={c} className="py-1 px-2 text-muted-foreground text-xs">Col {c + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.map((row, r) => (
                  <tr key={r}>
                    <td className="py-1 px-2 text-muted-foreground text-xs">Row {r + 1}</td>
                    {row.map((val, c) => (
                      <td key={c} className="py-1 px-1">
                        <input
                          type="number"
                          className="w-20 bg-background border border-border rounded px-2 py-1 text-sm font-mono text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                          value={val}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Significance Level (alpha)</label>
            <input
              type="number"
              className="w-32 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={alpha}
              onChange={(e) => setAlpha(e.target.value)}
              step="0.01"
              min="0.001"
              max="0.5"
            />
          </div>
        </div>
      </ToolCard>

      {result && (
        <>
          <ToolCard title="Results">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.chiSquared.toFixed(4)}</div>
                <div className="text-xs text-muted-foreground">Chi-squared</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.df}</div>
                <div className="text-xs text-muted-foreground">df</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.pValue < 0.0001 ? result.pValue.toExponential(4) : result.pValue.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">p-value</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.total}</div>
                <div className="text-xs text-muted-foreground">Total N</div>
              </div>
            </div>

            <div
              className={`mt-3 p-4 rounded-lg border-2 text-center font-semibold ${
                result.reject
                  ? "border-red-500/50 bg-red-500/10 text-red-400"
                  : "border-green-500/50 bg-green-500/10 text-green-400"
              }`}
            >
              {result.reject
                ? `Reject H0: Variables are dependent (p = ${result.pValue.toFixed(6)} < ${alpha})`
                : `Fail to reject H0: No evidence of dependence (p = ${result.pValue.toFixed(6)} >= ${alpha})`}
            </div>

            <div className="flex justify-end mt-2">
              <CopyButton
                value={`Chi-squared: ${result.chiSquared.toFixed(4)}\ndf: ${result.df}\np-value: ${result.pValue.toFixed(6)}\nDecision: ${result.reject ? "Reject H0" : "Fail to reject H0"}`}
                label="Copy"
                variant="outline"
                size="sm"
              />
            </div>
          </ToolCard>

          <ToolCard title="Expected Frequencies">
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 px-3 text-muted-foreground text-left"></th>
                    {new Array(cols).fill(0).map((_, c) => (
                      <th key={c} className="py-2 px-3 text-muted-foreground text-left">Col {c + 1}</th>
                    ))}
                    <th className="py-2 px-3 text-muted-foreground text-left">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {result.expected.map((row, r) => (
                    <tr key={r} className="border-b border-border/50">
                      <td className="py-2 px-3 text-muted-foreground">Row {r + 1}</td>
                      {row.map((v, c) => (
                        <td key={c} className="py-2 px-3">{v.toFixed(2)}</td>
                      ))}
                      <td className="py-2 px-3 text-green-400">{result.rowTotals[r]}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-border">
                    <td className="py-2 px-3 text-muted-foreground">Total</td>
                    {result.colTotals.map((v: number, c: number) => (
                      <td key={c} className="py-2 px-3 text-green-400">{v}</td>
                    ))}
                    <td className="py-2 px-3 font-bold text-green-400">{result.total}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
