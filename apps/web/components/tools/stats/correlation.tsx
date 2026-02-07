"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

function spearmanCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  function rankArray(arr: number[]): number[] {
    const sorted = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Array(n);
    let i = 0;
    while (i < n) {
      let j = i;
      while (j < n - 1 && sorted[j + 1].v === sorted[j].v) j++;
      const avgRank = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) ranks[sorted[k].i] = avgRank;
      i = j + 1;
    }
    return ranks;
  }
  const rx = rankArray(x);
  const ry = rankArray(y);
  return ss.sampleCorrelation(rx, ry);
}

function interpretCorrelation(r: number): { label: string; color: string } {
  const abs = Math.abs(r);
  if (abs >= 0.9) return { label: "Very strong", color: "text-green-400" };
  if (abs >= 0.7) return { label: "Strong", color: "text-green-400" };
  if (abs >= 0.5) return { label: "Moderate", color: "text-yellow-400" };
  if (abs >= 0.3) return { label: "Weak", color: "text-orange-400" };
  return { label: "Very weak / none", color: "text-red-400" };
}

export default function Correlation() {
  const [xInput, setXInput] = useState("");
  const [yInput, setYInput] = useState("");

  const xData = useMemo(() => parseData(xInput), [xInput]);
  const yData = useMemo(() => parseData(yInput), [yInput]);

  const result = useMemo(() => {
    const n = Math.min(xData.length, yData.length);
    if (n < 3) return null;
    const x = xData.slice(0, n);
    const y = yData.slice(0, n);
    const pearson = ss.sampleCorrelation(x, y);
    const spearman = spearmanCorrelation(x, y);
    const rSquared = pearson * pearson;
    return { pearson, spearman, rSquared, n };
  }, [xData, yData]);

  const pearsonInterp = result ? interpretCorrelation(result.pearson) : null;
  const spearmanInterp = result ? interpretCorrelation(result.spearman) : null;

  return (
    <ToolShell
      title="Correlation Calculator"
      description="Calculate Pearson and Spearman correlation coefficients between two datasets"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="X Data">
          <textarea
            className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
            value={xInput}
            onChange={(e) => setXInput(e.target.value)}
            placeholder="Enter X values..."
          />
          <div className="text-xs text-muted-foreground">{xData.length} values</div>
        </ToolCard>
        <ToolCard title="Y Data">
          <textarea
            className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
            value={yInput}
            onChange={(e) => setYInput(e.target.value)}
            placeholder="Enter Y values..."
          />
          <div className="text-xs text-muted-foreground">{yData.length} values</div>
        </ToolCard>
      </div>

      {xData.length !== yData.length && xData.length > 0 && yData.length > 0 && (
        <div className="text-sm text-yellow-400">
          Datasets have different lengths ({xData.length} vs {yData.length}). Using first {Math.min(xData.length, yData.length)} pairs.
        </div>
      )}

      {result && (
        <ToolCard title="Results">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass rounded-lg p-4 text-center space-y-1">
              <div className="text-2xl font-bold font-mono text-green-400">
                {result.pearson.toFixed(6)}
              </div>
              <div className="text-xs text-muted-foreground">Pearson r</div>
              <div className={`text-sm font-medium ${pearsonInterp!.color}`}>
                {pearsonInterp!.label} {result.pearson >= 0 ? "positive" : "negative"}
              </div>
            </div>
            <div className="glass rounded-lg p-4 text-center space-y-1">
              <div className="text-2xl font-bold font-mono text-green-400">
                {result.spearman.toFixed(6)}
              </div>
              <div className="text-xs text-muted-foreground">Spearman rho</div>
              <div className={`text-sm font-medium ${spearmanInterp!.color}`}>
                {spearmanInterp!.label} {result.spearman >= 0 ? "positive" : "negative"}
              </div>
            </div>
            <div className="glass rounded-lg p-4 text-center space-y-1">
              <div className="text-2xl font-bold font-mono text-green-400">
                {result.rSquared.toFixed(6)}
              </div>
              <div className="text-xs text-muted-foreground">R-squared</div>
              <div className="text-sm text-muted-foreground">
                {(result.rSquared * 100).toFixed(1)}% variance explained
              </div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            Based on {result.n} paired observations
          </div>
          <div className="flex justify-end">
            <CopyButton
              value={`Pearson r: ${result.pearson.toFixed(6)}\nSpearman rho: ${result.spearman.toFixed(6)}\nR-squared: ${result.rSquared.toFixed(6)}\nn: ${result.n}`}
              label="Copy"
              variant="outline"
              size="sm"
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
