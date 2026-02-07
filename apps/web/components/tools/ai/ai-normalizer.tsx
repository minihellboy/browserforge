"use client";

import { useState, useCallback } from "react";
import { Scaling } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

const SAMPLE_DATA = `10, 20, 30, 40, 50, 100, 200, 500`;

type NormMethod = "minmax" | "zscore" | "robust" | "log";

export default function AiNormalizer() {
  const [dataText, setDataText] = useState(SAMPLE_DATA);
  const [method, setMethod] = useState<NormMethod>("minmax");
  const [results, setResults] = useState<{ original: number[]; normalized: number[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parseData = (text: string): number[] => {
    return text.split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s => {
      const n = parseFloat(s);
      if (isNaN(n)) throw new Error(`Invalid number: ${s}`);
      return n;
    });
  };

  const handleNormalize = useCallback(() => {
    setError(null);
    setResults(null);
    try {
      const data = parseData(dataText);
      if (data.length < 2) throw new Error("Need at least 2 data points");

      let normalized: number[];
      switch (method) {
        case "minmax": {
          const min = Math.min(...data), max = Math.max(...data);
          const range = max - min || 1;
          normalized = data.map(v => (v - min) / range);
          break;
        }
        case "zscore": {
          const mean = data.reduce((s, v) => s + v, 0) / data.length;
          const std = Math.sqrt(data.reduce((s, v) => s + (v - mean) ** 2, 0) / data.length) || 1;
          normalized = data.map(v => (v - mean) / std);
          break;
        }
        case "robust": {
          const sorted = [...data].sort((a, b) => a - b);
          const median = sorted[Math.floor(sorted.length / 2)];
          const q1 = sorted[Math.floor(sorted.length * 0.25)];
          const q3 = sorted[Math.floor(sorted.length * 0.75)];
          const iqr = q3 - q1 || 1;
          normalized = data.map(v => (v - median) / iqr);
          break;
        }
        case "log": {
          const minVal = Math.min(...data);
          const offset = minVal <= 0 ? Math.abs(minVal) + 1 : 0;
          normalized = data.map(v => Math.log(v + offset));
          break;
        }
        default:
          normalized = data;
      }
      setResults({ original: data, normalized });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Normalization failed");
    }
  }, [dataText, method]);

  const methodDescriptions: Record<NormMethod, string> = {
    minmax: "Scales values to [0, 1] range. x' = (x - min) / (max - min)",
    zscore: "Centers to mean=0, std=1. x' = (x - mean) / std",
    robust: "Uses median and IQR, robust to outliers. x' = (x - median) / IQR",
    log: "Applies log transform to reduce skew. x' = log(x)",
  };

  return (
    <ToolShell
      title="Data Normalizer"
      description="Normalize data using Min-Max, Z-score, Robust, or Log transforms."
      icon={<Scaling className="h-6 w-6" />}
    >
      <ToolCard title="Input Data (comma or newline separated)">
        <textarea
          value={dataText} onChange={(e) => setDataText(e.target.value)}
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="10, 20, 30, 40, 50"
        />
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium">Method:</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as NormMethod)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              <option value="minmax">Min-Max</option>
              <option value="zscore">Z-Score</option>
              <option value="robust">Robust (Median/IQR)</option>
              <option value="log">Log Transform</option>
            </select>
          </div>
          <button onClick={handleNormalize}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Scaling className="h-4 w-4" /> Normalize
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{methodDescriptions[method]}</p>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {results && (
        <ToolCard title="Results">
          <div className="flex justify-end">
            <CopyButton value={results.normalized.map(v => v.toFixed(6)).join(", ")} />
          </div>
          <div className="max-h-60 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-1 pr-4">#</th>
                  <th className="pb-1 pr-4">Original</th>
                  <th className="pb-1">Normalized</th>
                </tr>
              </thead>
              <tbody>
                {results.original.map((orig, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-1 pr-4 text-muted-foreground font-mono text-xs">{i}</td>
                    <td className="py-1 pr-4 font-mono">{orig}</td>
                    <td className="py-1 font-mono text-emerald-400">{results.normalized[i].toFixed(6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-muted-foreground space-y-1">
            <p>Normalized range: [{Math.min(...results.normalized).toFixed(4)}, {Math.max(...results.normalized).toFixed(4)}]</p>
            <p>Normalized mean: {(results.normalized.reduce((s, v) => s + v, 0) / results.normalized.length).toFixed(4)}</p>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
