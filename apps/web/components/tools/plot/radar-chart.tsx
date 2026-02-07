"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { Radar, Plus, Trash2 } from "lucide-react";

interface DataPoint {
  category: string;
  value: number;
}

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

interface Series {
  name: string;
  points: DataPoint[];
}

export default function RadarChartTool() {
  const [categories, setCategories] = useState(["Speed", "Reliability", "Comfort", "Safety", "Efficiency"]);
  const [series, setSeries] = useState<Series[]>([
    { name: "Product A", points: [{ category: "Speed", value: 80 }, { category: "Reliability", value: 90 }, { category: "Comfort", value: 70 }, { category: "Safety", value: 85 }, { category: "Efficiency", value: 75 }] },
    { name: "Product B", points: [{ category: "Speed", value: 65 }, { category: "Reliability", value: 75 }, { category: "Comfort", value: 90 }, { category: "Safety", value: 80 }, { category: "Efficiency", value: 85 }] },
  ]);
  const [title, setTitle] = useState("Radar Chart");
  const [traces, setTraces] = useState<any[]>([]);

  const updateCategory = (i: number, val: string) => {
    const updated = [...categories];
    updated[i] = val;
    setCategories(updated);
    setSeries(series.map((s) => ({
      ...s,
      points: s.points.map((p, j) => j === i ? { ...p, category: val } : p),
    })));
  };

  const addCategory = () => {
    const name = `Category ${categories.length + 1}`;
    setCategories([...categories, name]);
    setSeries(series.map((s) => ({
      ...s,
      points: [...s.points, { category: name, value: 50 }],
    })));
  };

  const removeCategory = (i: number) => {
    if (categories.length <= 3) return;
    setCategories(categories.filter((_, idx) => idx !== i));
    setSeries(series.map((s) => ({
      ...s,
      points: s.points.filter((_, idx) => idx !== i),
    })));
  };

  const updateSeriesValue = (si: number, pi: number, val: number) => {
    const updated = [...series];
    updated[si] = {
      ...updated[si],
      points: updated[si].points.map((p, j) => j === pi ? { ...p, value: val } : p),
    };
    setSeries(updated);
  };

  const addSeries = () => {
    setSeries([...series, {
      name: `Series ${series.length + 1}`,
      points: categories.map((c) => ({ category: c, value: 50 })),
    }]);
  };

  const removeSeries = (i: number) => {
    if (series.length <= 1) return;
    setSeries(series.filter((_, idx) => idx !== i));
  };

  const plot = useCallback(() => {
    const newTraces = series.map((s, i) => ({
      type: "scatterpolar" as const,
      r: [...s.points.map((p) => p.value), s.points[0]?.value],
      theta: [...categories, categories[0]],
      fill: "toself" as const,
      name: s.name,
      fillcolor: COLORS[i % COLORS.length] + "33",
      line: { color: COLORS[i % COLORS.length] },
    }));
    setTraces(newTraces);
  }, [series, categories]);

  return (
    <ToolShell title="Radar Chart" description="Build radar / spider charts" icon={<Radar className="h-6 w-6" />}>
      <ToolCard title="Categories">
        <div className="space-y-2">
          {categories.map((cat, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 font-mono text-sm"
                value={cat}
                onChange={(e) => updateCategory(i, e.target.value)}
              />
              <button onClick={() => removeCategory(i)} className="text-muted-foreground hover:text-red-400 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={addCategory}><Plus className="h-4 w-4 mr-1" />Add Category</Button>
      </ToolCard>

      <ToolCard title="Series">
        {series.map((s, si) => (
          <div key={si} className="space-y-2 pb-3 border-b border-border last:border-0 last:pb-0">
            <div className="flex items-center gap-2">
              <input
                className="w-32 bg-background border border-border rounded-lg px-3 py-1.5 font-mono text-sm"
                value={s.name}
                onChange={(e) => {
                  const updated = [...series];
                  updated[si] = { ...updated[si], name: e.target.value };
                  setSeries(updated);
                }}
              />
              <button onClick={() => removeSeries(si)} className="text-muted-foreground hover:text-red-400 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
              {s.points.map((p, pi) => (
                <label key={pi} className="text-xs">
                  <span className="text-muted-foreground">{p.category}</span>
                  <input
                    className="w-full bg-background border border-border rounded-lg px-2 py-1 font-mono text-sm mt-0.5"
                    type="number"
                    value={p.value}
                    onChange={(e) => updateSeriesValue(si, pi, parseFloat(e.target.value) || 0)}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={addSeries}><Plus className="h-4 w-4 mr-1" />Add Series</Button>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[450px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                title: { text: title },
                polar: {
                  radialaxis: { visible: true, range: [0, 100], gridcolor: "#272730" },
                  angularaxis: { gridcolor: "#272730" },
                  bgcolor: "transparent",
                },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
