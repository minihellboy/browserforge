"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

type Method = "zscore" | "iqr";

export default function OutlierDetector() {
  const [input, setInput] = useState("");
  const [method, setMethod] = useState<Method>("zscore");
  const [zThreshold, setZThreshold] = useState(2);
  const [iqrMultiplier, setIqrMultiplier] = useState(1.5);

  const data = useMemo(() => parseData(input), [input]);

  const result = useMemo(() => {
    if (data.length < 3) return null;

    const mean = ss.mean(data);
    const stddev = ss.standardDeviation(data);
    const sorted = [...data].sort((a, b) => a - b);
    const q1 = ss.quantile(sorted, 0.25);
    const q3 = ss.quantile(sorted, 0.75);
    const iqr = q3 - q1;

    const items = data.map((value, index) => {
      const zScore = stddev > 0 ? (value - mean) / stddev : 0;
      let isOutlier = false;

      if (method === "zscore") {
        isOutlier = Math.abs(zScore) > zThreshold;
      } else {
        const lower = q1 - iqrMultiplier * iqr;
        const upper = q3 + iqrMultiplier * iqr;
        isOutlier = value < lower || value > upper;
      }

      return { index, value, zScore, isOutlier };
    });

    const outliers = items.filter((i) => i.isOutlier);
    const cleaned = items.filter((i) => !i.isOutlier).map((i) => i.value);

    return {
      items,
      outliers,
      cleaned,
      mean,
      stddev,
      q1,
      q3,
      iqr,
      lowerFence: method === "iqr" ? q1 - iqrMultiplier * iqr : mean - zThreshold * stddev,
      upperFence: method === "iqr" ? q3 + iqrMultiplier * iqr : mean + zThreshold * stddev,
    };
  }, [data, method, zThreshold, iqrMultiplier]);

  return (
    <ToolShell
      title="Outlier Detector"
      description="Detect outliers in your data using Z-score or IQR methods"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Data Input">
        <textarea
          className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter numbers separated by commas, spaces, or newlines..."
        />
        <div className="text-xs text-muted-foreground">{data.length} values</div>
      </ToolCard>

      <ToolCard title="Detection Method">
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setMethod("zscore")}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                method === "zscore" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              Z-Score
            </button>
            <button
              onClick={() => setMethod("iqr")}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                method === "iqr" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              IQR Method
            </button>
          </div>

          {method === "zscore" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">
                Z-Score Threshold: {zThreshold.toFixed(1)}
              </label>
              <input
                type="range"
                min="1"
                max="4"
                step="0.1"
                value={zThreshold}
                onChange={(e) => setZThreshold(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs text-muted-foreground">
                Values with |z-score| {">"} {zThreshold.toFixed(1)} are flagged as outliers
              </div>
            </div>
          )}

          {method === "iqr" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">
                IQR Multiplier: {iqrMultiplier.toFixed(1)}
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={iqrMultiplier}
                onChange={(e) => setIqrMultiplier(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs text-muted-foreground">
                Values outside [Q1 - {iqrMultiplier.toFixed(1)}*IQR, Q3 + {iqrMultiplier.toFixed(1)}*IQR] are flagged
              </div>
            </div>
          )}
        </div>
      </ToolCard>

      {result && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="glass rounded-lg p-3 text-center">
              <div className="text-lg font-bold font-mono text-green-400">{data.length}</div>
              <div className="text-xs text-muted-foreground">Total Values</div>
            </div>
            <div className="glass rounded-lg p-3 text-center">
              <div className="text-lg font-bold font-mono text-red-400">{result.outliers.length}</div>
              <div className="text-xs text-muted-foreground">Outliers</div>
            </div>
            <div className="glass rounded-lg p-3 text-center">
              <div className="text-lg font-bold font-mono text-green-400">{result.cleaned.length}</div>
              <div className="text-xs text-muted-foreground">Clean Values</div>
            </div>
            <div className="glass rounded-lg p-3 text-center">
              <div className="text-lg font-bold font-mono text-green-400">
                [{result.lowerFence.toFixed(2)}, {result.upperFence.toFixed(2)}]
              </div>
              <div className="text-xs text-muted-foreground">Fences</div>
            </div>
          </div>

          <ToolCard title="All Values">
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground">#</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Value</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Z-Score</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((item) => (
                    <tr
                      key={item.index}
                      className={`border-b border-border/50 ${
                        item.isOutlier ? "bg-red-500/5" : ""
                      }`}
                    >
                      <td className="py-2 px-3 text-muted-foreground">{item.index + 1}</td>
                      <td className="py-2 px-3">{item.value}</td>
                      <td className="py-2 px-3">{item.zScore.toFixed(4)}</td>
                      <td className="py-2 px-3">
                        {item.isOutlier ? (
                          <span className="text-red-400 font-medium">Outlier</span>
                        ) : (
                          <span className="text-muted-foreground">Normal</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ToolCard>

          {result.cleaned.length > 0 && (
            <ToolCard title="Cleaned Dataset">
              <div className="flex justify-end mb-2">
                <CopyButton value={result.cleaned.join(", ")} label="Copy Cleaned" variant="outline" size="sm" />
              </div>
              <div className="font-mono text-sm break-all text-muted-foreground">
                {result.cleaned.join(", ")}
              </div>
            </ToolCard>
          )}

          {result.outliers.length > 0 && (
            <ToolCard title="Outlier Values">
              <div className="flex justify-end mb-2">
                <CopyButton
                  value={result.outliers.map((o) => o.value).join(", ")}
                  label="Copy Outliers"
                  variant="outline"
                  size="sm"
                />
              </div>
              <div className="font-mono text-sm text-red-400 break-all">
                {result.outliers.map((o) => o.value).join(", ")}
              </div>
            </ToolCard>
          )}
        </>
      )}
    </ToolShell>
  );
}
