"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp, Plus, Trash2 } from "lucide-react";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

interface DatasetInput {
  id: number;
  name: string;
  raw: string;
}

let nextId = 2;

export default function DataSummary() {
  const [datasets, setDatasets] = useState<DatasetInput[]>([
    { id: 1, name: "Dataset 1", raw: "" },
  ]);

  function addDataset() {
    setDatasets((d) => [...d, { id: nextId++, name: `Dataset ${d.length + 1}`, raw: "" }]);
  }

  function removeDataset(id: number) {
    if (datasets.length <= 1) return;
    setDatasets((d) => d.filter((ds) => ds.id !== id));
  }

  function updateDataset(id: number, field: "name" | "raw", value: string) {
    setDatasets((d) => d.map((ds) => (ds.id === id ? { ...ds, [field]: value } : ds)));
  }

  const summaries = useMemo(() => {
    return datasets
      .map((ds) => {
        const data = parseData(ds.raw);
        if (data.length === 0) return null;
        const sorted = [...data].sort((a, b) => a - b);
        const min = ss.min(data);
        const q1 = ss.quantile(sorted, 0.25);
        const median = ss.median(sorted);
        const q3 = ss.quantile(sorted, 0.75);
        const max = ss.max(data);
        const iqr = q3 - q1;
        const lowerFence = q1 - 1.5 * iqr;
        const upperFence = q3 + 1.5 * iqr;
        const outliers = data.filter((v) => v < lowerFence || v > upperFence);
        const mean = ss.mean(data);
        const stddev = data.length > 1 ? ss.sampleStandardDeviation(data) : 0;
        return {
          name: ds.name,
          count: data.length,
          min,
          q1,
          median,
          q3,
          max,
          iqr,
          lowerFence,
          upperFence,
          outliers,
          mean,
          stddev,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [datasets]);

  const allText = summaries
    .map(
      (s) =>
        `${s.name}: Min=${s.min}, Q1=${s.q1}, Median=${s.median}, Q3=${s.q3}, Max=${s.max}, IQR=${s.iqr}, Mean=${s.mean.toFixed(4)}, StdDev=${s.stddev.toFixed(4)}, Outliers=[${s.outliers.join(", ")}]`
    )
    .join("\n");

  return (
    <ToolShell
      title="Five-Number Summary"
      description="Calculate five-number summary (min, Q1, median, Q3, max), IQR, and detect outliers for multiple datasets"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      {datasets.map((ds) => (
        <ToolCard key={ds.id} title={ds.name}>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={ds.name}
                onChange={(e) => updateDataset(ds.id, "name", e.target.value)}
                placeholder="Dataset name"
              />
              {datasets.length > 1 && (
                <button
                  onClick={() => removeDataset(ds.id)}
                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <textarea
              className="w-full min-h-[80px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
              value={ds.raw}
              onChange={(e) => updateDataset(ds.id, "raw", e.target.value)}
              placeholder="Enter numbers separated by commas, spaces, or newlines..."
            />
            <div className="text-xs text-muted-foreground">{parseData(ds.raw).length} values</div>
          </div>
        </ToolCard>
      ))}

      <button
        onClick={addDataset}
        className="flex items-center gap-2 px-3 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-mono transition-colors"
      >
        <Plus className="h-4 w-4" /> Add Dataset
      </button>

      {summaries.length > 0 && (
        <ToolCard title="Summary">
          <div className="flex justify-end mb-2">
            <CopyButton value={allText} label="Copy All" variant="outline" size="sm" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-muted-foreground">Dataset</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">n</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Min</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Q1</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Median</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Q3</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Max</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">IQR</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Mean</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">StdDev</th>
                  <th className="text-left py-2 px-3 text-muted-foreground">Outliers</th>
                </tr>
              </thead>
              <tbody>
                {summaries.map((s, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2 px-3 font-medium">{s.name}</td>
                    <td className="py-2 px-3">{s.count}</td>
                    <td className="py-2 px-3">{s.min.toPrecision(6)}</td>
                    <td className="py-2 px-3">{s.q1.toPrecision(6)}</td>
                    <td className="py-2 px-3 text-green-400">{s.median.toPrecision(6)}</td>
                    <td className="py-2 px-3">{s.q3.toPrecision(6)}</td>
                    <td className="py-2 px-3">{s.max.toPrecision(6)}</td>
                    <td className="py-2 px-3">{s.iqr.toPrecision(6)}</td>
                    <td className="py-2 px-3">{s.mean.toFixed(4)}</td>
                    <td className="py-2 px-3">{s.stddev.toFixed(4)}</td>
                    <td className="py-2 px-3">
                      {s.outliers.length === 0 ? (
                        <span className="text-muted-foreground">None</span>
                      ) : (
                        <span className="text-red-400">{s.outliers.length} ({s.outliers.join(", ")})</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {summaries.map((s, i) => (
            <div key={i} className="mt-3 glass rounded-lg p-3">
              <div className="text-sm font-medium mb-1">{s.name} - Fences</div>
              <div className="font-mono text-xs text-muted-foreground">
                Lower fence: {s.lowerFence.toFixed(4)} | Upper fence: {s.upperFence.toFixed(4)}
              </div>
            </div>
          ))}
        </ToolCard>
      )}
    </ToolShell>
  );
}
