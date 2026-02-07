"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

export default function DescriptiveStats() {
  const [input, setInput] = useState("");

  const data = useMemo(() => parseData(input), [input]);

  const stats = useMemo(() => {
    if (data.length === 0) return null;
    const sorted = [...data].sort((a, b) => a - b);
    const mean = ss.mean(data);
    const median = ss.median(sorted);
    const mode = ss.mode(data);
    const variance = data.length > 1 ? ss.variance(data) : 0;
    const stddev = data.length > 1 ? ss.standardDeviation(data) : 0;
    const sampleVariance = data.length > 1 ? ss.sampleVariance(data) : 0;
    const sampleStddev = data.length > 1 ? ss.sampleStandardDeviation(data) : 0;
    const min = ss.min(data);
    const max = ss.max(data);
    const range = max - min;
    const q1 = ss.quantile(sorted, 0.25);
    const q3 = ss.quantile(sorted, 0.75);
    const iqr = ss.interquartileRange(data);
    const skewness = data.length > 2 ? ss.sampleSkewness(data) : 0;
    const kurtosis = data.length > 3 ? ss.sampleKurtosis(data) : 0;
    const sum = ss.sum(data);
    const count = data.length;

    return {
      count,
      sum,
      mean,
      median,
      mode,
      variance,
      stddev,
      sampleVariance,
      sampleStddev,
      min,
      max,
      range,
      q1,
      q3,
      iqr,
      skewness,
      kurtosis,
    };
  }, [data]);

  const statsText = stats
    ? Object.entries(stats)
        .map(([k, v]) => `${k}: ${typeof v === "number" ? v.toPrecision(8) : v}`)
        .join("\n")
    : "";

  return (
    <ToolShell
      title="Descriptive Statistics"
      description="Calculate mean, median, mode, variance, standard deviation, quartiles, skewness, and kurtosis"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Data Input">
        <textarea
          className="w-full min-h-[150px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter numbers separated by commas, spaces, tabs, or newlines..."
        />
        {data.length > 0 && (
          <div className="text-xs text-muted-foreground">
            {data.length} values parsed
          </div>
        )}
      </ToolCard>

      {stats && (
        <>
          <div className="flex justify-end">
            <CopyButton value={statsText} label="Copy All" variant="outline" size="sm" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {([
              ["Count", stats.count],
              ["Sum", stats.sum.toPrecision(8)],
              ["Mean", stats.mean.toPrecision(8)],
              ["Median", stats.median.toPrecision(8)],
              ["Mode", typeof stats.mode === "number" ? stats.mode.toPrecision(8) : String(stats.mode)],
              ["Min", stats.min.toPrecision(8)],
              ["Max", stats.max.toPrecision(8)],
              ["Range", stats.range.toPrecision(8)],
              ["Variance (pop)", stats.variance.toPrecision(8)],
              ["Std Dev (pop)", stats.stddev.toPrecision(8)],
              ["Variance (sample)", stats.sampleVariance.toPrecision(8)],
              ["Std Dev (sample)", stats.sampleStddev.toPrecision(8)],
              ["Q1 (25th)", stats.q1.toPrecision(8)],
              ["Q3 (75th)", stats.q3.toPrecision(8)],
              ["IQR", stats.iqr.toPrecision(8)],
              ["Skewness", stats.skewness.toPrecision(8)],
              ["Kurtosis", stats.kurtosis.toPrecision(8)],
            ] as [string, string | number][]).map(([label, value]) => (
              <div key={label} className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400 truncate">
                  {value}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </ToolShell>
  );
}
