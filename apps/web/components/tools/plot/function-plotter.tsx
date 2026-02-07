"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import PlotlyWrapper from "@/components/shared/plotly-wrapper";
import { Button } from "@/components/ui/button";
import { FunctionSquare, Plus, Trash2 } from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface FuncEntry {
  expr: string;
}

export default function FunctionPlotterTool() {
  const [functions, setFunctions] = useState<FuncEntry[]>([
    { expr: "sin(x)" },
    { expr: "cos(x)" },
  ]);
  const [xMin, setXMin] = useState("-10");
  const [xMax, setXMax] = useState("10");
  const [points, setPoints] = useState(200);
  const [title, setTitle] = useState("Function Plot");
  const [traces, setTraces] = useState<any[]>([]);
  const [error, setError] = useState("");

  const addFunc = () => setFunctions([...functions, { expr: "" }]);

  const removeFunc = (i: number) => {
    if (functions.length <= 1) return;
    setFunctions(functions.filter((_, idx) => idx !== i));
  };

  const plot = useCallback(async () => {
    setError("");
    try {
      const { evaluate } = await import("mathjs");
      const min = parseFloat(xMin);
      const max = parseFloat(xMax);
      if (isNaN(min) || isNaN(max) || min >= max) {
        setError("Invalid x range");
        return;
      }

      const step = (max - min) / points;
      const xValues: number[] = [];
      for (let i = 0; i <= points; i++) {
        xValues.push(min + i * step);
      }

      const newTraces = functions
        .filter((f) => f.expr.trim())
        .map((f, i) => {
          const yValues = xValues.map((x) => {
            try {
              const result = evaluate(f.expr, { x });
              return typeof result === "number" && isFinite(result) ? result : null;
            } catch {
              return null;
            }
          });

          return {
            x: xValues,
            y: yValues,
            type: "scatter" as const,
            mode: "lines" as const,
            name: `f(x) = ${f.expr}`,
            line: { color: COLORS[i % COLORS.length], width: 2 },
            connectgaps: false,
          };
        });

      if (newTraces.length === 0) {
        setError("No valid functions to plot");
        return;
      }

      setTraces(newTraces);
    } catch (e: any) {
      setError(e.message || "Error evaluating expression");
    }
  }, [functions, xMin, xMax, points]);

  return (
    <ToolShell title="Function Plotter" description="Plot mathematical functions using mathjs expressions" icon={<FunctionSquare className="h-6 w-6" />}>
      <ToolCard title="Functions">
        <div className="space-y-2">
          {functions.map((f, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="text-sm text-muted-foreground w-14">f(x) =</span>
              <input
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm"
                placeholder="e.g. sin(x), x^2 + 2*x - 1"
                value={f.expr}
                onChange={(e) => {
                  const updated = [...functions];
                  updated[i] = { expr: e.target.value };
                  setFunctions(updated);
                }}
              />
              <button onClick={() => removeFunc(i)} className="text-muted-foreground hover:text-red-400 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={addFunc}><Plus className="h-4 w-4 mr-1" />Add Function</Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">X min:</span>
            <input className="w-20 bg-background border border-border rounded-lg px-2 py-1 font-mono text-sm" value={xMin} onChange={(e) => setXMin(e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">X max:</span>
            <input className="w-20 bg-background border border-border rounded-lg px-2 py-1 font-mono text-sm" value={xMax} onChange={(e) => setXMax(e.target.value)} />
          </label>
          <Button onClick={plot} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Plot</Button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <p className="text-xs text-muted-foreground">
          Supports mathjs expressions: sin, cos, tan, log, sqrt, abs, exp, pi, e, ^, etc.
        </p>
      </ToolCard>

      {traces.length > 0 && (
        <ToolCard title="Chart">
          <div className="h-[400px]">
            <PlotlyWrapper
              data={traces}
              layout={{
                title: { text: title },
                xaxis: { title: { text: "x" }, zeroline: true, zerolinecolor: "#555" },
                yaxis: { title: { text: "f(x)" }, zeroline: true, zerolinecolor: "#555" },
              }}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
