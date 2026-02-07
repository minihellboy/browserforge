"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { Grid3X3 } from "lucide-react";

const SAMPLE = `1,2,3,4,5
2,4,6,8,10
3,6,9,12,15
4,8,12,16,20
5,10,15,20,25`;

const COLOR_SCALES = ["Viridis", "Plasma", "Inferno", "Blues", "Reds", "YlOrRd", "Hot", "Electric"];

export default function HeatmapTool() {
  const [csv, setCsv] = useState(SAMPLE);
  const [title, setTitle] = useState("Heatmap");
  const [colorScale, setColorScale] = useState("Viridis");
  const [showValues, setShowValues] = useState(true);
  const [traces, setTraces] = useState<any[]>([]);

  const plot = useCallback(() => {
    const lines = csv.trim().split("\n").filter(Boolean);
    const z = lines.map((line) =>
      line.split(",").map((v) => parseFloat(v.trim()) || 0)
    );

    if (z.length === 0) return;

    const trace: any = {
      z,
      type: "heatmap",
      colorscale: colorScale,
      showscale: true,
    };

    if (showValues) {
      const textValues = z.map((row) => row.map((v) => String(v)));
      trace.text = textValues;
      trace.texttemplate = "%{text}";
      trace.textfont = { size: 11 };
    }

    setTraces([trace]);
  }, [csv, colorScale, showValues]);

  return (
    <ToolShell title="Heatmap" description="Build heatmaps from matrix data" icon={<Grid3X3 className="h-6 w-6" />}>
      <ToolCard title="Data">
        <textarea
          className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[140px]"
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          placeholder="CSV matrix (one row per line, comma-separated)"
          spellCheck={false}
        />
        <div className="flex flex-wrap items-center gap-4">
          <input className="w-48 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Color scale:</span>
            <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm" value={colorScale} onChange={(e) => setColorScale(e.target.value)}>
              {COLOR_SCALES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showValues} onChange={(e) => setShowValues(e.target.checked)} className="accent-green-500" />
            <span>Show values</span>
          </label>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[400px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                title: { text: title },
                xaxis: { showgrid: false },
                yaxis: { showgrid: false, autorange: "reversed" },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
