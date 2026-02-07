"use client";

import { useState, useCallback, useRef } from "react";
import { Crosshair } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const CLUSTER_COLORS = [
  "#10b981", "#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#14b8a6", "#a855f7",
];

const SAMPLE_DATA = `1.0, 1.2
1.5, 1.8
1.2, 1.5
5.0, 5.1
5.5, 5.8
5.2, 5.3
9.0, 1.0
9.5, 1.5
9.2, 1.2`;

export default function AiKmeans() {
  const [dataText, setDataText] = useState(SAMPLE_DATA);
  const [k, setK] = useState(3);
  const [results, setResults] = useState<{ clusters: number[]; centroids: number[][] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const parseData = (text: string): number[][] => {
    return text.trim().split("\n").filter(l => l.trim()).map(line => {
      const parts = line.split(",").map(s => parseFloat(s.trim()));
      if (parts.some(isNaN)) throw new Error(`Invalid number in line: ${line}`);
      return parts;
    });
  };

  const handleCluster = useCallback(async () => {
    setError(null);
    setResults(null);
    try {
      const data = parseData(dataText);
      if (data.length < k) throw new Error("Need at least K data points");
      if (data[0].length !== 2) throw new Error("Please provide 2D data (x, y per line)");

      const { kmeans } = await import("ml-kmeans");
      const result = kmeans(data, k, { initialization: "kmeans++" });
      setResults({ clusters: result.clusters, centroids: result.centroids });
      drawChart(data, result.clusters, result.centroids);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Clustering failed");
    }
  }, [dataText, k]);

  const drawChart = (data: number[][], clusters: number[], centroids: number[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = 500, H = 400;
    canvas.width = W; canvas.height = H;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, W, H);

    const allX = data.map(d => d[0]);
    const allY = data.map(d => d[1]);
    const minX = Math.min(...allX), maxX = Math.max(...allX);
    const minY = Math.min(...allY), maxY = Math.max(...allY);
    const padX = (maxX - minX) * 0.1 || 1;
    const padY = (maxY - minY) * 0.1 || 1;

    const scaleX = (x: number) => ((x - minX + padX) / (maxX - minX + 2 * padX)) * (W - 40) + 20;
    const scaleY = (y: number) => H - ((y - minY + padY) / (maxY - minY + 2 * padY)) * (H - 40) - 20;

    data.forEach((point, i) => {
      const color = CLUSTER_COLORS[clusters[i] % CLUSTER_COLORS.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(scaleX(point[0]), scaleY(point[1]), 6, 0, Math.PI * 2);
      ctx.fill();
    });

    centroids.forEach((c, i) => {
      const color = CLUSTER_COLORS[i % CLUSTER_COLORS.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const cx = scaleX(c[0]), cy = scaleY(c[1]);
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8);
      ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8);
      ctx.stroke();
    });
  };

  const data = (() => { try { return parseData(dataText); } catch { return []; } })();

  return (
    <ToolShell
      title="K-Means Clustering"
      description="Cluster 2D data points using the K-Means algorithm."
      icon={<Crosshair className="h-6 w-6" />}
    >
      <ToolCard title="Input Data (x, y per line)">
        <textarea
          value={dataText} onChange={(e) => setDataText(e.target.value)}
          rows={8}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="1.0, 1.2&#10;5.0, 5.1&#10;..."
        />
        <div className="flex items-center gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">K (clusters): {k}</label>
            <input type="range" min={2} max={10} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-32" />
          </div>
          <button onClick={handleCluster}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Crosshair className="h-4 w-4" /> Cluster
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{data.length} data points</p>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {results && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <ToolCard title="Cluster Visualization">
              <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
            </ToolCard>
          </div>
          <ToolCard title="Results">
            <div className="space-y-2">
              {Array.from({ length: k }).map((_, i) => {
                const count = results.clusters.filter(c => c === i).length;
                return (
                  <div key={i} className="flex items-center justify-between text-sm p-2 rounded bg-secondary/50">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }} />
                      <span>Cluster {i}</span>
                    </div>
                    <span className="font-mono">{count} pts</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Centroids</p>
              {results.centroids.map((c, i) => (
                <div key={i} className="text-xs font-mono text-muted-foreground">
                  C{i}: ({c.map(v => v.toFixed(2)).join(", ")})
                </div>
              ))}
            </div>
          </ToolCard>
        </div>
      )}
    </ToolShell>
  );
}
