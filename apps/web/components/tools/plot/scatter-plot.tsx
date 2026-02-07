"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { CSVImport } from "@/components/shared/csv-import";
import { Circle } from "lucide-react";

const SAMPLES = [
  {
    label: "Linear",
    data: `x,y
1,2
2,4.1
3,5.8
4,8.2
5,9.9
6,12.1
7,14.3
8,15.9
9,18.2
10,20.1`,
  },
  {
    label: "Clusters",
    data: Array.from({ length: 60 }, (_, i) => {
      const cluster = Math.floor(i / 20);
      const cx = [3, 8, 5][cluster];
      const cy = [3, 7, 12][cluster];
      const x = cx + (Math.random() - 0.5) * 3;
      const y = cy + (Math.random() - 0.5) * 3;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join("\n").replace(/^/, "x,y\n"),
  },
  {
    label: "Quadratic",
    data: Array.from({ length: 30 }, (_, i) => {
      const x = i * 0.5 - 7;
      const y = 0.3 * x * x + (Math.random() - 0.5) * 2;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join("\n").replace(/^/, "x,y\n"),
  },
];

function linearRegression(xs: number[], ys: number[]) {
  const n = xs.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
    sumXY += xs[i] * ys[i];
    sumX2 += xs[i] * xs[i];
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export default function ScatterPlotTool() {
  const [csv, setCsv] = useState(SAMPLES[0].data);
  const [title, setTitle] = useState("Scatter Plot");
  const [pointSize, setPointSize] = useState(8);
  const [showTrend, setShowTrend] = useState(false);

  const traces = useMemo(() => {
    const lines = csv.trim().split("\n").filter(Boolean);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",").map((v) => parseFloat(v.trim()));
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        xs.push(parts[0]);
        ys.push(parts[1]);
      }
    }
    if (xs.length === 0) return [];

    const result: any[] = [
      {
        x: xs,
        y: ys,
        type: "scatter",
        mode: "markers",
        name: "Data",
        marker: { size: pointSize, color: "#10b981" },
      },
    ];

    if (showTrend && xs.length >= 2) {
      const { slope, intercept } = linearRegression(xs, ys);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      result.push({
        x: [minX, maxX],
        y: [slope * minX + intercept, slope * maxX + intercept],
        type: "scatter",
        mode: "lines",
        name: `y = ${slope.toFixed(2)}x + ${intercept.toFixed(2)}`,
        line: { color: "#f59e0b", dash: "dash", width: 2 },
      });
    }

    return result;
  }, [csv, pointSize, showTrend]);

  return (
    <ToolShell title="Scatter Plot" description="Build scatter plots with optional trend lines from CSV or pasted data" icon={<Circle className="h-6 w-6" />}>
      <ToolCard title="Data">
        <CSVImport
          value={csv}
          onChange={setCsv}
          samples={SAMPLES}
          placeholder="x,y&#10;1,2&#10;2,4"
        />
        <div className="flex flex-wrap items-center gap-4 mt-3">
          <input className="w-48 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Point size:</span>
            <input type="range" min={3} max={20} value={pointSize} onChange={(e) => setPointSize(Number(e.target.value))} className="accent-green-500" />
            <span className="w-6 text-right font-mono text-xs">{pointSize}</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showTrend} onChange={(e) => setShowTrend(e.target.checked)} className="accent-green-500" />
            <span>Trend line</span>
          </label>
        </div>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[400px]">
            <PlotlyWrapper data={traces} layout={{ title: { text: title } }} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
