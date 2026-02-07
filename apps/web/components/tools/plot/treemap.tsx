"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { LayoutGrid } from "lucide-react";

const SAMPLE_CSV = `label,parent,value
All,,
Frontend,All,
React,Frontend,40
Vue,Frontend,25
Angular,Frontend,20
Svelte,Frontend,15
Backend,All,
Node.js,Backend,35
Python,Backend,30
Go,Backend,20
Rust,Backend,15`;

export default function TreemapTool() {
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [title, setTitle] = useState("Treemap");
  const [traces, setTraces] = useState<any[]>([]);
  const [error, setError] = useState("");

  const plot = useCallback(() => {
    setError("");
    const lines = csv.trim().split("\n").filter(Boolean);
    if (lines.length < 2) {
      setError("Need at least a header and one data row");
      return;
    }

    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const labelIdx = header.indexOf("label");
    const parentIdx = header.indexOf("parent");
    const valueIdx = header.indexOf("value");

    if (labelIdx === -1 || parentIdx === -1) {
      setError("CSV must have 'label' and 'parent' columns");
      return;
    }

    const labels: string[] = [];
    const parents: string[] = [];
    const values: number[] = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",").map((v) => v.trim());
      labels.push(parts[labelIdx] || "");
      parents.push(parts[parentIdx] || "");
      values.push(valueIdx >= 0 ? (parseFloat(parts[valueIdx]) || 0) : 0);
    }

    setTraces([
      {
        type: "treemap",
        labels,
        parents,
        values,
        textinfo: "label+value+percent parent",
        marker: {
          colors: labels.map((_, i) => {
            const hue = (i * 137.508) % 360;
            return `hsl(${hue}, 60%, 45%)`;
          }),
        },
      },
    ]);
  }, [csv]);

  return (
    <ToolShell title="Treemap" description="Build treemap visualizations from hierarchical data" icon={<LayoutGrid className="h-6 w-6" />}>
      <ToolCard title="Data">
        <textarea
          className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[200px]"
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          placeholder="label,parent,value&#10;Root,,&#10;Child1,Root,10"
          spellCheck={false}
        />
        <p className="text-xs text-muted-foreground">
          CSV with columns: label, parent, value. Root nodes have empty parent.
        </p>
        <div className="flex items-center gap-4">
          <input className="w-48 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[450px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                title: { text: title },
                margin: { l: 10, r: 10, t: 40, b: 10 },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
