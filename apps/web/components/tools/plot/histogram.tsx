"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { BarChart4 } from "lucide-react";

const SAMPLE_DATA = "2.3, 4.5, 3.1, 6.7, 5.2, 3.8, 7.1, 4.9, 5.5, 3.3, 6.2, 4.1, 5.8, 3.6, 7.4, 4.7, 5.1, 6.5, 3.9, 5.6, 4.3, 6.8, 5.3, 3.4, 7.2, 4.6, 5.9, 6.1, 3.7, 4.8";

export default function HistogramTool() {
  const [input, setInput] = useState(SAMPLE_DATA);
  const [title, setTitle] = useState("Histogram");
  const [bins, setBins] = useState(10);
  const [normalize, setNormalize] = useState(false);
  const [traces, setTraces] = useState<any[]>([]);

  const plot = useCallback(() => {
    const values = input
      .split(/[,\s\n]+/)
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));

    if (values.length === 0) return;

    setTraces([
      {
        x: values,
        type: "histogram",
        nbinsx: bins,
        histnorm: normalize ? "probability" : "",
        marker: { color: "#10b981", line: { color: "#0d9668", width: 1 } },
      },
    ]);
  }, [input, bins, normalize]);

  return (
    <ToolShell title="Histogram" description="Build histograms from numerical data" icon={<BarChart4 className="h-6 w-6" />}>
      <ToolCard title="Data">
        <textarea
          className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[100px]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter comma or space separated numbers"
          spellCheck={false}
        />
        <div className="flex flex-wrap items-center gap-4">
          <input className="w-48 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Bins:</span>
            <input type="range" min={3} max={50} value={bins} onChange={(e) => setBins(Number(e.target.value))} className="accent-green-500" />
            <span className="w-6 text-right">{bins}</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} className="accent-green-500" />
            <span>Normalize</span>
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
                xaxis: { title: { text: "Value" } },
                yaxis: { title: { text: normalize ? "Probability" : "Count" } },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
