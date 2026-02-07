"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { BoxSelect, Plus, Trash2 } from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface Dataset {
  name: string;
  data: string;
}

export default function BoxPlotTool() {
  const [datasets, setDatasets] = useState<Dataset[]>([
    { name: "Group A", data: "5, 8, 12, 7, 9, 14, 6, 11, 10, 13, 8, 15, 7, 9, 12" },
    { name: "Group B", data: "3, 6, 9, 4, 7, 11, 5, 8, 10, 6, 12, 7, 4, 8, 5" },
    { name: "Group C", data: "10, 15, 12, 18, 14, 20, 11, 16, 13, 17, 19, 14, 15, 12, 16" },
  ]);
  const [title, setTitle] = useState("Box Plot");
  const [orientation, setOrientation] = useState<"v" | "h">("v");
  const [showPoints, setShowPoints] = useState(false);
  const [traces, setTraces] = useState<any[]>([]);

  const addDataset = () => setDatasets([...datasets, { name: `Group ${datasets.length + 1}`, data: "" }]);

  const removeDataset = (i: number) => {
    if (datasets.length <= 1) return;
    setDatasets(datasets.filter((_, idx) => idx !== i));
  };

  const updateDataset = (i: number, field: keyof Dataset, val: string) => {
    const updated = [...datasets];
    updated[i] = { ...updated[i], [field]: val };
    setDatasets(updated);
  };

  const plot = useCallback(() => {
    const newTraces = datasets.map((ds, i) => {
      const values = ds.data
        .split(/[,\s\n]+/)
        .map((v) => parseFloat(v.trim()))
        .filter((v) => !isNaN(v));

      const trace: any = {
        type: "box",
        name: ds.name,
        marker: { color: COLORS[i % COLORS.length] },
        boxpoints: showPoints ? "all" : false,
        jitter: 0.3,
      };

      if (orientation === "h") {
        trace.x = values;
      } else {
        trace.y = values;
      }

      return trace;
    });

    setTraces(newTraces);
  }, [datasets, orientation, showPoints]);

  return (
    <ToolShell title="Box Plot" description="Build box plots from multiple datasets" icon={<BoxSelect className="h-6 w-6" />}>
      <ToolCard title="Data">
        <div className="space-y-3">
          {datasets.map((ds, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center gap-2">
                <input
                  className="w-32 bg-background border border-border rounded-lg px-3 py-1.5 font-mono text-sm"
                  placeholder="Name"
                  value={ds.name}
                  onChange={(e) => updateDataset(i, "name", e.target.value)}
                />
                <button onClick={() => removeDataset(i)} className="text-muted-foreground hover:text-red-400 p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[50px]"
                placeholder="Comma-separated values"
                value={ds.data}
                onChange={(e) => updateDataset(i, "data", e.target.value)}
                spellCheck={false}
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={addDataset}><Plus className="h-4 w-4 mr-1" />Add Dataset</Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Orientation:</span>
            <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm" value={orientation} onChange={(e) => setOrientation(e.target.value as "v" | "h")}>
              <option value="v">Vertical</option>
              <option value="h">Horizontal</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showPoints} onChange={(e) => setShowPoints(e.target.checked)} className="accent-green-500" />
            <span>Show points</span>
          </label>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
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
