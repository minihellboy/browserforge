"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { parseData } from "@/components/shared/data-table-input";

type MAType = "sma" | "ema" | "wma";

function computeSMA(data: number[], window: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = i - window + 1; j <= i; j++) {
        sum += data[j];
      }
      result.push(sum / window);
    }
  }
  return result;
}

function computeEMA(data: number[], window: number): (number | null)[] {
  if (data.length === 0) return [];
  const k = 2 / (window + 1);
  const result: (number | null)[] = [];

  // Start with SMA for first `window` values
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      sum += data[i];
      result.push(null);
    } else if (i === window - 1) {
      sum += data[i];
      result.push(sum / window);
    } else {
      const prev = result[i - 1]!;
      result.push(data[i] * k + prev * (1 - k));
    }
  }
  return result;
}

function computeWMA(data: number[], window: number): (number | null)[] {
  const result: (number | null)[] = [];
  const denominator = (window * (window + 1)) / 2;
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(null);
    } else {
      let num = 0;
      for (let j = 0; j < window; j++) {
        num += data[i - window + 1 + j] * (j + 1);
      }
      result.push(num / denominator);
    }
  }
  return result;
}

export default function MovingAverage() {
  const [input, setInput] = useState("");
  const [maType, setMAType] = useState<MAType>("sma");
  const [window, setWindow] = useState(3);

  const data = useMemo(() => parseData(input), [input]);

  const maValues = useMemo(() => {
    if (data.length === 0 || window < 1 || window > data.length) return [];
    switch (maType) {
      case "sma":
        return computeSMA(data, window);
      case "ema":
        return computeEMA(data, window);
      case "wma":
        return computeWMA(data, window);
    }
  }, [data, maType, window]);

  const outputText = data
    .map((v, i) => `${i + 1}\t${v}\t${maValues[i] !== null ? maValues[i]!.toFixed(4) : "-"}`)
    .join("\n");

  return (
    <ToolShell
      title="Moving Average Calculator"
      description="Calculate Simple (SMA), Exponential (EMA), and Weighted (WMA) moving averages for time series data"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Data Input">
        <textarea
          className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter time series values separated by commas, spaces, or newlines..."
        />
        <div className="text-xs text-muted-foreground">{data.length} values</div>
      </ToolCard>

      <ToolCard title="Settings">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Type</div>
            <div className="flex gap-2">
              {([
                { value: "sma" as MAType, label: "SMA" },
                { value: "ema" as MAType, label: "EMA" },
                { value: "wma" as MAType, label: "WMA" },
              ]).map((t) => (
                <button
                  key={t.value}
                  onClick={() => setMAType(t.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                    maType === t.value ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Window Size</label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="2"
                max={Math.max(2, data.length)}
                value={window}
                onChange={(e) => setWindow(parseInt(e.target.value))}
                className="w-40"
              />
              <input
                type="number"
                className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                value={window}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  if (!isNaN(v) && v >= 2) setWindow(v);
                }}
                min="2"
              />
            </div>
          </div>
        </div>
      </ToolCard>

      {maValues.length > 0 && (
        <ToolCard title="Results">
          <div className="flex justify-end mb-2">
            <CopyButton value={outputText} label="Copy" variant="outline" size="sm" />
          </div>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-muted-foreground">#</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Value</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">
                    {maType.toUpperCase()}({window})
                  </th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Diff</th>
                </tr>
              </thead>
              <tbody>
                {data.map((v, i) => {
                  const ma = maValues[i];
                  const diff = ma !== null ? v - ma : null;
                  return (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-2 px-3 text-muted-foreground">{i + 1}</td>
                      <td className="py-2 px-3">{v}</td>
                      <td className="py-2 px-3 text-green-400">
                        {ma !== null ? ma.toFixed(4) : "-"}
                      </td>
                      <td
                        className={`py-2 px-3 ${
                          diff === null
                            ? "text-muted-foreground"
                            : diff >= 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {diff !== null ? (diff >= 0 ? "+" : "") + diff.toFixed(4) : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
