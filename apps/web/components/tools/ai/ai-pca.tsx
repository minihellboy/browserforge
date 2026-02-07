"use client";

import { useState, useCallback, useRef } from "react";
import { Shrink } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const SAMPLE_DATA = `4.5, 2.3, 6.7, 1.2
3.1, 1.8, 5.3, 0.9
5.2, 3.0, 7.1, 1.5
2.8, 1.5, 4.9, 0.8
4.9, 2.7, 6.5, 1.3
3.5, 2.0, 5.7, 1.0
5.0, 2.9, 6.8, 1.4
3.3, 1.7, 5.1, 0.7`;

export default function AiPca() {
  const [dataText, setDataText] = useState(SAMPLE_DATA);
  const [nComponents, setNComponents] = useState(2);
  const [results, setResults] = useState<{
    explained: number[];
    cumulative: number[];
    projected: number[][];
    loadings: number[][];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const parseData = (text: string): number[][] => {
    return text.trim().split("\n").filter(l => l.trim()).map(line => {
      const parts = line.split(",").map(s => parseFloat(s.trim()));
      if (parts.some(isNaN)) throw new Error(`Invalid number in line: ${line}`);
      return parts;
    });
  };

  const handlePCA = useCallback(async () => {
    setError(null);
    setResults(null);
    try {
      const data = parseData(dataText);
      if (data.length < 3) throw new Error("Need at least 3 data points");
      const dims = data[0].length;
      if (dims < 2) throw new Error("Need at least 2 dimensions");
      const nc = Math.min(nComponents, dims);

      const { PCA } = await import("ml-pca");
      const pca = new PCA(data, { center: true, scale: true });

      const eigenvalues = pca.getEigenvalues();
      const totalVar = eigenvalues.reduce((s: number, v: number) => s + v, 0);
      const explained = eigenvalues.map((v: number) => (v / totalVar) * 100);
      const cumulative: number[] = [];
      explained.forEach((v: number, i: number) => {
        cumulative.push(i === 0 ? v : cumulative[i - 1] + v);
      });

      const projected = pca.predict(data, { nComponents: nc }).to2DArray();
      const loadings = pca.getLoadings().to2DArray().map((row: number[]) => row.slice(0, nc));

      setResults({ explained, cumulative, projected, loadings });

      if (nc >= 2) drawScatter(projected);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PCA failed");
    }
  }, [dataText, nComponents]);

  const drawScatter = (projected: number[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = 500, H = 400;
    canvas.width = W; canvas.height = H;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, W, H);

    const xs = projected.map(p => p[0]);
    const ys = projected.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const padX = (maxX - minX) * 0.15 || 1;
    const padY = (maxY - minY) * 0.15 || 1;

    const scaleX = (x: number) => ((x - minX + padX) / (maxX - minX + 2 * padX)) * (W - 60) + 30;
    const scaleY = (y: number) => H - ((y - minY + padY) / (maxY - minY + 2 * padY)) * (H - 60) - 30;

    // Axes
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1;
    const cx = scaleX(0), cy = scaleY(0);
    if (cx > 30 && cx < W - 30) { ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx, H - 20); ctx.stroke(); }
    if (cy > 20 && cy < H - 20) { ctx.beginPath(); ctx.moveTo(30, cy); ctx.lineTo(W - 30, cy); ctx.stroke(); }

    // Points
    projected.forEach(p => {
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(scaleX(p[0]), scaleY(p[1]), 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Labels
    ctx.fillStyle = "#888";
    ctx.font = "12px monospace";
    ctx.fillText("PC1", W - 30, H - 8);
    ctx.fillText("PC2", 5, 15);
  };

  return (
    <ToolShell
      title="PCA Dimensionality Reduction"
      description="Reduce high-dimensional data using Principal Component Analysis."
      icon={<Shrink className="h-6 w-6" />}
    >
      <ToolCard title="Input Data (comma-separated dimensions per line)">
        <textarea
          value={dataText} onChange={(e) => setDataText(e.target.value)}
          rows={8}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="4.5, 2.3, 6.7, 1.2&#10;..."
        />
        <div className="flex items-center gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">Components: {nComponents}</label>
            <input type="range" min={1} max={10} value={nComponents} onChange={(e) => setNComponents(Number(e.target.value))} className="w-32" />
          </div>
          <button onClick={handlePCA}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Shrink className="h-4 w-4" /> Run PCA
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {results && (
        <>
          {results.projected[0]?.length >= 2 && (
            <ToolCard title="2D Projection">
              <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToolCard title="Explained Variance">
              {results.explained.map((v, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>PC{i + 1}</span>
                    <span className="font-mono">{v.toFixed(1)}% (cum: {results.cumulative[i].toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </ToolCard>
            <ToolCard title="Component Loadings">
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="text-muted-foreground border-b border-border">
                      <th className="text-left pb-1">Var</th>
                      {Array.from({ length: Math.min(nComponents, results.loadings[0]?.length || 0) }).map((_, i) => (
                        <th key={i} className="text-right pb-1">PC{i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.loadings.map((row, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="py-1">X{i + 1}</td>
                        {row.map((v, j) => (
                          <td key={j} className={`py-1 text-right ${Math.abs(v) > 0.5 ? "text-emerald-400" : ""}`}>
                            {v.toFixed(3)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ToolCard>
          </div>
          <ToolCard title="Projected Data">
            <div className="max-h-48 overflow-y-auto text-xs font-mono">
              {results.projected.map((row, i) => (
                <div key={i} className="text-muted-foreground">
                  [{row.map(v => v.toFixed(4)).join(", ")}]
                </div>
              ))}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
