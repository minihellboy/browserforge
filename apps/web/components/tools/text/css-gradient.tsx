"use client";

import { useState, useCallback } from "react";
import { Paintbrush, Plus, X } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type GradientType = "linear" | "radial" | "conic";

interface ColorStop {
  color: string;
  position: number;
}

export default function CssGradient() {
  const [type, setType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(90);
  const [stops, setStops] = useState<ColorStop[]>([
    { color: "#10b981", position: 0 },
    { color: "#3b82f6", position: 50 },
    { color: "#8b5cf6", position: 100 },
  ]);

  const updateStop = (idx: number, field: keyof ColorStop, value: string | number) => {
    setStops(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };

  const addStop = () => {
    setStops(prev => [...prev, { color: "#f59e0b", position: 100 }]);
  };

  const removeStop = (idx: number) => {
    if (stops.length <= 2) return;
    setStops(prev => prev.filter((_, i) => i !== idx));
  };

  const stopsStr = stops.map(s => `${s.color} ${s.position}%`).join(", ");

  const cssValue = type === "linear"
    ? `linear-gradient(${angle}deg, ${stopsStr})`
    : type === "radial"
    ? `radial-gradient(circle, ${stopsStr})`
    : `conic-gradient(from ${angle}deg, ${stopsStr})`;

  const cssCode = `background: ${cssValue};`;

  return (
    <ToolShell
      title="CSS Gradient Generator"
      description="Create beautiful CSS gradients with live preview."
      icon={<Paintbrush className="h-6 w-6" />}
    >
      <ToolCard title="Preview">
        <div className="w-full h-40 rounded-lg border border-border" style={{ background: cssValue }} />
      </ToolCard>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Settings">
          <div className="flex items-center gap-3 mb-3">
            <label className="text-xs font-medium">Type:</label>
            {(["linear", "radial", "conic"] as GradientType[]).map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`px-3 py-1 rounded text-sm ${type === t ? "bg-emerald-600 text-white" : "bg-secondary"}`}>
                {t}
              </button>
            ))}
          </div>
          {(type === "linear" || type === "conic") && (
            <div className="space-y-1 mb-3">
              <label className="text-xs font-medium">Angle: {angle}deg</label>
              <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Color Stops</label>
              <button onClick={addStop} className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300">
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            {stops.map((stop, i) => (
              <div key={i} className="flex items-center gap-2">
                <input type="color" value={stop.color} onChange={(e) => updateStop(i, "color", e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0" />
                <input value={stop.color} onChange={(e) => updateStop(i, "color", e.target.value)}
                  className="w-24 rounded-md border border-input bg-background px-2 py-1 text-xs font-mono" />
                <input type="range" min={0} max={100} value={stop.position}
                  onChange={(e) => updateStop(i, "position", Number(e.target.value))} className="flex-1" />
                <span className="text-xs font-mono w-10 text-right">{stop.position}%</span>
                {stops.length > 2 && (
                  <button onClick={() => removeStop(i)} className="text-muted-foreground hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </ToolCard>
        <ToolCard title="CSS Code">
          <div className="flex justify-end"><CopyButton value={cssCode} /></div>
          <pre className="text-sm font-mono text-emerald-400 whitespace-pre-wrap">{cssCode}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
