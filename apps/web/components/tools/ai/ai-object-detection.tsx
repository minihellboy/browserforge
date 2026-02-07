"use client";

import { useState, useCallback, useRef } from "react";
import { Search, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DETR Object Detection",
  size: "~160MB",
  description: "Detect and label objects in images.",
};

interface Detection {
  label: string;
  score: number;
  box: { xmin: number; ymin: number; xmax: number; ymax: number };
}

export default function AiObjectDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const [threshold, setThreshold] = useState(0.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "object-detection",
        "Xenova/detr-resnet-50",
        (p) => { setModelProgress(p.progress); setProgressText(p.status); }
      );
      pipeRef.current = pipe;
      setBackend(b);
      setModelLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load model");
    } finally {
      setModelLoading(false);
    }
  }, []);

  const drawDetections = useCallback((dets: Detection[], imgUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const colors = ["#10b981", "#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];
      dets.forEach((det, i) => {
        const color = colors[i % colors.length];
        const { xmin, ymin, xmax, ymax } = det.box;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);

        ctx.fillStyle = color;
        const label = `${det.label} ${(det.score * 100).toFixed(0)}%`;
        const textWidth = ctx.measureText(label).width;
        ctx.fillRect(xmin, ymin - 20, textWidth + 8, 20);
        ctx.fillStyle = "#fff";
        ctx.font = "14px Inter, system-ui";
        ctx.fillText(label, xmin + 4, ymin - 5);
      });
    };
    img.src = imgUrl;
  }, []);

  const handleProcess = useCallback(async () => {
    if (!file || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setDetections([]);

    try {
      const url = URL.createObjectURL(file);
      const results = await pipeRef.current(url, { threshold });
      const dets: Detection[] = results.map((r: any) => ({
        label: r.label,
        score: r.score,
        box: r.box,
      }));
      setDetections(dets);
      drawDetections(dets, url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Detection failed");
    } finally {
      setProcessing(false);
    }
  }, [file, threshold, drawDetections]);

  // Count objects by label
  const objectCounts = detections.reduce((acc, d) => {
    acc[d.label] = (acc[d.label] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <ToolShell
      title="AI Object Detection"
      description="Detect and label objects in images using DETR model."
      icon={<Search className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setDetections([]); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setDetections([]); }}
          label="Drop an image here"
        />
        {file && modelLoaded && (
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm font-medium">Confidence: {(threshold * 100).toFixed(0)}%</label>
              <input type="range" min="0.1" max="0.95" step="0.05" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-32 ml-2" />
            </div>
            <button onClick={handleProcess} disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {processing ? "Detecting..." : "Detect Objects"}
            </button>
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            {detections.length > 0 ? (
              <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
            ) : preview ? (
              <img src={preview} alt="Source" className="w-full rounded-lg border border-border" />
            ) : null}
          </div>
          {detections.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{detections.length} objects detected</p>
              {Object.entries(objectCounts).map(([label, count]) => (
                <div key={label} className="flex justify-between text-sm p-2 rounded bg-secondary/50">
                  <span>{label}</span>
                  <span className="font-mono">{count}</span>
                </div>
              ))}
              <div className="space-y-1 mt-3">
                <p className="text-xs text-muted-foreground">Details:</p>
                {detections.map((d, i) => (
                  <div key={i} className="text-xs flex justify-between">
                    <span>{d.label}</span>
                    <span className="text-green-500">{(d.score * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
