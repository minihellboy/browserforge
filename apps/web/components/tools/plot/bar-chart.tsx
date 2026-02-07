"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { BarChart3, Plus, Trash2 } from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];

interface DataRow {
  label: string;
  value: number;
}

export default function BarChartTool() {
  const [rows, setRows] = useState<DataRow[]>([
    { label: "Mon", value: 20 },
    { label: "Tue", value: 35 },
    { label: "Wed", value: 28 },
    { label: "Thu", value: 45 },
    { label: "Fri", value: 38 },
  ]);
  const [title, setTitle] = useState("Bar Chart");
  const [orientation, setOrientation] = useState<"v" | "h">("v");
  const [barMode, setBarMode] = useState<"group" | "stack">("group");
  const [traces, setTraces] = useState<any[]>([]);

  const addRow = () => setRows([...rows, { label: "", value: 0 }]);

  const removeRow = (i: number) => {
    if (rows.length <= 1) return;
    setRows(rows.filter((_, idx) => idx !== i));
  };

  const updateRow = (i: number, field: keyof DataRow, val: string) => {
    const updated = [...rows];
    if (field === "value") {
      updated[i] = { ...updated[i], value: parseFloat(val) || 0 };
    } else {
      updated[i] = { ...updated[i], label: val };
    }
    setRows(updated);
  };

  const plot = useCallback(() => {
    const labels = rows.map((r) => r.label);
    const values = rows.map((r) => r.value);
    const colors = rows.map((_, i) => COLORS[i % COLORS.length]);

    const trace: any = {
      type: "bar",
      marker: { color: colors },
    };

    if (orientation === "h") {
      trace.x = values;
      trace.y = labels;
      trace.orientation = "h";
    } else {
      trace.x = labels;
      trace.y = values;
    }

    setTraces([trace]);
  }, [rows, orientation]);

  return (
    <ToolShell title="Bar Chart" description="Build bar charts with grouped or stacked layout" icon={<BarChart3 className="h-6 w-6" />}>
      <ToolCard title="Data">
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm"
                placeholder="Label"
                value={row.label}
                onChange={(e) => updateRow(i, "label", e.target.value)}
              />
              <input
                className="w-28 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm"
                type="number"
                placeholder="Value"
                value={row.value}
                onChange={(e) => updateRow(i, "value", e.target.value)}
              />
              <button onClick={() => removeRow(i)} className="text-muted-foreground hover:text-red-400 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={addRow}><Plus className="h-4 w-4 mr-1" />Add Row</Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Orientation:</span>
            <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm" value={orientation} onChange={(e) => setOrientation(e.target.value as "v" | "h")}>
              <option value="v">Vertical</option>
              <option value="h">Horizontal</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Mode:</span>
            <select className="bg-background border border-border rounded-lg px-2 py-1 text-sm" value={barMode} onChange={(e) => setBarMode(e.target.value as "group" | "stack")}>
              <option value="group">Grouped</option>
              <option value="stack">Stacked</option>
            </select>
          </label>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[400px]">
            <PlotlyWrapper data={traces} layout={{ title: { text: title }, barmode: barMode }} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
