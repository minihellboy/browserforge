"use client";

import { useState, useMemo, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { CSVImport } from "@/components/shared/csv-import";
import { Eye } from "lucide-react";

const CHART_TYPES = ["scatter", "line", "bar", "histogram", "box"] as const;
type ChartType = (typeof CHART_TYPES)[number];

const SAMPLES = [
  {
    label: "Sales",
    data: `name,sales,expenses,profit
Jan,120,80,40
Feb,150,90,60
Mar,170,100,70
Apr,140,85,55
May,200,110,90
Jun,180,95,85`,
  },
  {
    label: "Students",
    data: `student,math,science,english
Alice,85,92,78
Bob,72,68,88
Carol,95,87,90
Dave,60,75,82
Eve,88,94,76`,
  },
  {
    label: "Random",
    data: Array.from({ length: 50 }, (_, i) => {
      const x = (i + 1).toString();
      const y1 = (Math.random() * 100).toFixed(1);
      const y2 = (Math.random() * 100).toFixed(1);
      return `${x},${y1},${y2}`;
    }).join("\n").replace(/^/, "id,metric_a,metric_b\n"),
  },
];

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.trim().split("\n").filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map((h) => h.trim());
  const rows = lines.slice(1).map((l) => l.split(",").map((v) => v.trim()));
  return { headers, rows };
}

function detectNumeric(rows: string[][], colIdx: number): boolean {
  return rows.every((r) => r[colIdx] !== undefined && !isNaN(parseFloat(r[colIdx])));
}

function suggestChartType(headers: string[], rows: string[][]): ChartType {
  const numericCols = headers.filter((_, i) => detectNumeric(rows, i)).length;
  if (numericCols >= 2) return "scatter";
  return "bar";
}

export default function DataVisualizerTool() {
  const [rawData, setRawData] = useState(SAMPLES[0].data);
  const [xCol, setXCol] = useState("");
  const [yCols, setYCols] = useState<string[]>([]);
  const [chartType, setChartType] = useState<ChartType>("bar");

  const { headers, rows } = useMemo(() => parseCSV(rawData), [rawData]);

  // Auto-detect columns and chart type when data changes
  useEffect(() => {
    if (headers.length === 0) return;
    const suggested = suggestChartType(headers, rows);
    setChartType(suggested);

    const numericCols = headers.filter((_, i) => detectNumeric(rows, i));
    const labelCols = headers.filter((_, i) => !detectNumeric(rows, i));

    setXCol(labelCols.length > 0 ? labelCols[0] : numericCols[0] || headers[0]);
    setYCols(numericCols.length > 0 ? [numericCols[0]] : []);
  }, [headers, rows]);

  const toggleYCol = (col: string) => {
    setYCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  const traces = useMemo(() => {
    if (headers.length === 0 || !xCol || yCols.length === 0) return [];

    const xi = headers.indexOf(xCol);
    if (xi === -1) return [];

    const xValues = rows.map((r) => {
      const v = parseFloat(r[xi]);
      return isNaN(v) ? r[xi] : v;
    });

    return yCols.map((yCol, idx) => {
      const yi = headers.indexOf(yCol);
      if (yi === -1) return null;
      const yValues = rows.map((r) => parseFloat(r[yi]) || 0);
      const color = COLORS[idx % COLORS.length];

      switch (chartType) {
        case "scatter":
          return { x: xValues, y: yValues, type: "scatter", mode: "markers", name: yCol, marker: { color, size: 8 } };
        case "line":
          return { x: xValues, y: yValues, type: "scatter", mode: "lines+markers", name: yCol, line: { color } };
        case "bar":
          return { x: xValues, y: yValues, type: "bar", name: yCol, marker: { color } };
        case "histogram":
          return { x: yValues, type: "histogram", name: yCol, marker: { color } };
        case "box":
          return { y: yValues, type: "box", name: yCol, marker: { color } };
        default:
          return null;
      }
    }).filter(Boolean);
  }, [headers, rows, xCol, yCols, chartType]);

  const numericHeaders = headers.filter((_, i) => detectNumeric(rows, i));

  return (
    <ToolShell title="Data Visualizer" description="Auto-visualize CSV/TSV data with smart chart suggestions and multi-series support" icon={<Eye className="h-6 w-6" />}>
      <ToolCard title="Data Input">
        <CSVImport
          value={rawData}
          onChange={setRawData}
          samples={SAMPLES}
          placeholder="Paste CSV data or drag a file..."
        />
      </ToolCard>

      {headers.length > 0 && (
        <ToolCard title="Chart Configuration">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground font-mono text-xs">Type:</span>
                <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm font-mono" value={chartType} onChange={(e) => setChartType(e.target.value as ChartType)}>
                  {CHART_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground font-mono text-xs">X axis:</span>
                <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm font-mono" value={xCol} onChange={(e) => setXCol(e.target.value)}>
                  {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            </div>
            <div>
              <span className="text-muted-foreground font-mono text-xs mr-2">Y columns:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {numericHeaders.map((h, i) => (
                  <button
                    key={h}
                    onClick={() => toggleYCol(h)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                      yCols.includes(h)
                        ? "text-white"
                        : "bg-secondary hover:bg-secondary/80"
                    }`}
                    style={yCols.includes(h) ? { backgroundColor: COLORS[yCols.indexOf(h) % COLORS.length] } : {}}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {headers.length} columns, {rows.length} rows
            </p>
          </div>
        </ToolCard>
      )}

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[450px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                xaxis: { title: { text: xCol } },
                yaxis: { title: { text: yCols.join(", ") } },
                barmode: chartType === "bar" ? "group" : undefined,
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
