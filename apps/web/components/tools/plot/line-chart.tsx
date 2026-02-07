"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { CSVImport } from "@/components/shared/csv-import";
import { LineChart as LineChartIcon } from "lucide-react";

const SAMPLES = [
  {
    label: "Sales",
    data: `Month,Revenue,Cost
Jan,120,80
Feb,150,90
Mar,170,100
Apr,140,85
May,200,110
Jun,180,95`,
  },
  {
    label: "Temp",
    data: `Hour,Indoor,Outdoor
0,22,15
4,21,12
8,23,18
12,25,28
16,24,26
20,22,20`,
  },
  {
    label: "Sine",
    data: Array.from({ length: 50 }, (_, i) => {
      const x = (i / 50) * 4 * Math.PI;
      return `${x.toFixed(2)},${Math.sin(x).toFixed(4)},${Math.cos(x).toFixed(4)}`;
    }).join("\n").replace(/^/, "x,sin(x),cos(x)\n"),
  },
];

const LINE_STYLES: Record<string, string> = {
  solid: "solid",
  dash: "dash",
  dot: "dot",
  dashdot: "dashdot",
};

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];

export default function LineChartTool() {
  const [csv, setCsv] = useState(SAMPLES[0].data);
  const [title, setTitle] = useState("Line Chart");
  const [xLabel, setXLabel] = useState("");
  const [yLabel, setYLabel] = useState("");
  const [lineStyle, setLineStyle] = useState("solid");
  const [showMarkers, setShowMarkers] = useState(false);

  const traces = useMemo(() => {
    const lines = csv.trim().split("\n").filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((l) => l.split(",").map((v) => v.trim()));

    const xValues = rows.map((r) => {
      const v = parseFloat(r[0]);
      return isNaN(v) ? r[0] : v;
    });

    return headers.slice(1).map((name, i) => ({
      x: xValues,
      y: rows.map((r) => parseFloat(r[i + 1]) || 0),
      type: "scatter" as const,
      mode: (showMarkers ? "lines+markers" : "lines") as "lines" | "lines+markers",
      name,
      line: { dash: LINE_STYLES[lineStyle], color: COLORS[i % COLORS.length], width: 2 },
      marker: { size: 6 },
    }));
  }, [csv, lineStyle, showMarkers]);

  return (
    <ToolShell title="Line Chart" description="Build interactive line charts from CSV data with multiple series support" icon={<LineChartIcon className="h-6 w-6" />}>
      <ToolCard title="Data">
        <CSVImport
          value={csv}
          onChange={setCsv}
          samples={SAMPLES}
          placeholder="x,Series A,Series B&#10;0,1,3&#10;1,3,2"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <input className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="X-axis label" value={xLabel} onChange={(e) => setXLabel(e.target.value)} />
          <input className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Y-axis label" value={yLabel} onChange={(e) => setYLabel(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-2">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Style:</span>
            <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm" value={lineStyle} onChange={(e) => setLineStyle(e.target.value)}>
              {Object.keys(LINE_STYLES).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showMarkers} onChange={(e) => setShowMarkers(e.target.checked)} className="accent-green-500" />
            <span>Show markers</span>
          </label>
        </div>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[400px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                title: { text: title },
                xaxis: { title: { text: xLabel } },
                yaxis: { title: { text: yLabel } },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
