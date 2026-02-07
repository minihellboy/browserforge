"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { PieChart as PieIcon, Plus, Trash2 } from "lucide-react";

interface Slice {
  label: string;
  value: number;
}

export default function PieChartTool() {
  const [slices, setSlices] = useState<Slice[]>([
    { label: "JavaScript", value: 40 },
    { label: "TypeScript", value: 30 },
    { label: "Python", value: 20 },
    { label: "Go", value: 10 },
  ]);
  const [title, setTitle] = useState("Pie Chart");
  const [donut, setDonut] = useState(false);
  const [showPercent, setShowPercent] = useState(true);
  const [traces, setTraces] = useState<any[]>([]);

  const addSlice = () => setSlices([...slices, { label: "", value: 0 }]);

  const removeSlice = (i: number) => {
    if (slices.length <= 1) return;
    setSlices(slices.filter((_, idx) => idx !== i));
  };

  const updateSlice = (i: number, field: keyof Slice, val: string) => {
    const updated = [...slices];
    if (field === "value") {
      updated[i] = { ...updated[i], value: parseFloat(val) || 0 };
    } else {
      updated[i] = { ...updated[i], label: val };
    }
    setSlices(updated);
  };

  const plot = useCallback(() => {
    setTraces([
      {
        type: "pie",
        labels: slices.map((s) => s.label),
        values: slices.map((s) => s.value),
        hole: donut ? 0.4 : 0,
        textinfo: showPercent ? "percent+label" : "label",
        marker: {
          colors: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"],
        },
      },
    ]);
  }, [slices, donut, showPercent]);

  return (
    <ToolShell title="Pie / Donut Chart" description="Build pie and donut charts" icon={<PieIcon className="h-6 w-6" />}>
      <ToolCard title="Data">
        <div className="space-y-2">
          {slices.map((s, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm"
                placeholder="Label"
                value={s.label}
                onChange={(e) => updateSlice(i, "label", e.target.value)}
              />
              <input
                className="w-28 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm"
                type="number"
                placeholder="Value"
                value={s.value}
                onChange={(e) => updateSlice(i, "value", e.target.value)}
              />
              <button onClick={() => removeSlice(i)} className="text-muted-foreground hover:text-red-400 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={addSlice}><Plus className="h-4 w-4 mr-1" />Add Slice</Button>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={donut} onChange={(e) => setDonut(e.target.checked)} className="accent-green-500" />
            <span>Donut</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showPercent} onChange={(e) => setShowPercent(e.target.checked)} className="accent-green-500" />
            <span>Show percentages</span>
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
