"use client";

import { useState, useCallback } from "react";
import { AlertTriangle } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const SAMPLE_DATA = `12, 15, 14, 13, 16, 14, 15, 100, 13, 14, 15, 12, 14, -50, 13`;

type Method = "zscore" | "iqr";

interface AnomalyResult {
  index: number;
  value: number;
  isAnomaly: boolean;
  score: number;
}

export default function AiAnomaly() {
  const [dataText, setDataText] = useState(SAMPLE_DATA);
  const [method, setMethod] = useState<Method>("zscore");
  const [threshold, setThreshold] = useState(2.0);
  const [results, setResults] = useState<AnomalyResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const parseData = (text: string): number[] => {
    return text.split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s => {
      const n = parseFloat(s);
      if (isNaN(n)) throw new Error(`Invalid number: ${s}`);
      return n;
    });
  };

  const handleDetect = useCallback(() => {
    setError(null);
    setResults([]);
    try {
      const data = parseData(dataText);
      if (data.length < 3) throw new Error("Need at least 3 data points");

      if (method === "zscore") {
        const mean = data.reduce((s, v) => s + v, 0) / data.length;
        const std = Math.sqrt(data.reduce((s, v) => s + (v - mean) ** 2, 0) / data.length);
        setResults(data.map((value, index) => {
          const score = std === 0 ? 0 : Math.abs((value - mean) / std);
          return { index, value, isAnomaly: score > threshold, score };
        }));
      } else {
        const sorted = [...data].sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)];
        const q3 = sorted[Math.floor(sorted.length * 0.75)];
        const iqr = q3 - q1;
        const lower = q1 - threshold * iqr;
        const upper = q3 + threshold * iqr;
        setResults(data.map((value, index) => {
          const score = value < lower ? (lower - value) / iqr : value > upper ? (value - upper) / iqr : 0;
          return { index, value, isAnomaly: value < lower || value > upper, score };
        }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Detection failed");
    }
  }, [dataText, method, threshold]);

  const anomalyCount = results.filter(r => r.isAnomaly).length;

  return (
    <ToolShell
      title="Anomaly Detection"
      description="Detect anomalies/outliers in data using Z-score or IQR methods."
      icon={<AlertTriangle className="h-6 w-6" />}
    >
      <ToolCard title="Input Data (comma or newline separated)">
        <textarea
          value={dataText} onChange={(e) => setDataText(e.target.value)}
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="12, 15, 14, 100, 13, -50, 15"
        />
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium">Method:</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as Method)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              <option value="zscore">Z-Score</option>
              <option value="iqr">IQR</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">
              Threshold: {threshold.toFixed(1)} {method === "zscore" ? "std devs" : "x IQR"}
            </label>
            <input type="range" min={1.0} max={4.0} step={0.1} value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))} className="w-32" />
          </div>
          <button onClick={handleDetect}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <AlertTriangle className="h-4 w-4" /> Detect
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {results.length > 0 && (
        <>
          <ToolCard title={`Results: ${anomalyCount} anomalies found out of ${results.length} points`}>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {results.map((r) => (
                <span key={r.index} className={`px-2 py-1 rounded text-sm font-mono ${
                  r.isAnomaly ? "bg-red-500/20 text-red-400 border border-red-500/40" : "bg-secondary text-muted-foreground"
                }`}>
                  {r.value}
                </span>
              ))}
            </div>
          </ToolCard>
          <ToolCard title="Details">
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted-foreground border-b border-border">
                    <th className="pb-1 pr-4">#</th>
                    <th className="pb-1 pr-4">Value</th>
                    <th className="pb-1 pr-4">Score</th>
                    <th className="pb-1">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.index} className={`border-b border-border/50 ${r.isAnomaly ? "text-red-400" : ""}`}>
                      <td className="py-1 pr-4 font-mono text-xs">{r.index}</td>
                      <td className="py-1 pr-4 font-mono">{r.value}</td>
                      <td className="py-1 pr-4 font-mono">{r.score.toFixed(3)}</td>
                      <td className="py-1">
                        {r.isAnomaly ? (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">ANOMALY</span>
                        ) : (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">NORMAL</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
