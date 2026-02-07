"use client";

import { useState, useCallback, useRef } from "react";
import { PersonStanding, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DETR ResNet-50",
  size: "~160MB",
  description: "Detect objects and people in images for pose analysis.",
};

interface Detection {
  label: string;
  score: number;
  box: { xmin: number; ymin: number; xmax: number; ymax: number };
}

export default function AiPoseEstimation() {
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

      const personColor = "#10b981";
      const otherColor = "#3b82f6";

      dets.forEach((det) => {
        const isPerson = det.label === "person";
        const color = isPerson ? personColor : otherColor;
        const { xmin, ymin, xmax, ymax } = det.box;

        ctx.strokeStyle = color;
        ctx.lineWidth = isPerson ? 4 : 2;
        ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);

        if (isPerson) {
          const cx = (xmin + xmax) / 2;
          const cy = (ymin + ymax) / 2;
          const w = xmax - xmin;
          const h = ymax - ymin;

          ctx.fillStyle = personColor;
          ctx.globalAlpha = 0.15;
          ctx.fillRect(xmin, ymin, w, h);
          ctx.globalAlpha = 1;

          // Skeleton approximation
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          // Head
          ctx.beginPath();
          ctx.arc(cx, ymin + h * 0.08, w * 0.06, 0, Math.PI * 2);
          ctx.stroke();
          // Spine
          ctx.beginPath();
          ctx.moveTo(cx, ymin + h * 0.14);
          ctx.lineTo(cx, ymin + h * 0.55);
          ctx.stroke();
          // Arms
          ctx.beginPath();
          ctx.moveTo(xmin + w * 0.15, ymin + h * 0.4);
          ctx.lineTo(cx, ymin + h * 0.22);
          ctx.lineTo(xmin + w * 0.85, ymin + h * 0.4);
          ctx.stroke();
          // Legs
          ctx.beginPath();
          ctx.moveTo(xmin + w * 0.25, ymin + h * 0.95);
          ctx.lineTo(cx, ymin + h * 0.55);
          ctx.lineTo(xmin + w * 0.75, ymin + h * 0.95);
          ctx.stroke();
        }

        ctx.fillStyle = color;
        const label = `${det.label} ${(det.score * 100).toFixed(0)}%`;
        const tw = ctx.measureText(label).width;
        ctx.fillRect(xmin, ymin - 20, tw + 8, 20);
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
        label: r.label, score: r.score, box: r.box,
      }));
      setDetections(dets);
      drawDetections(dets, url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Detection failed");
    } finally {
      setProcessing(false);
    }
  }, [file, threshold, drawDetections]);

  const personCount = detections.filter(d => d.label === "person").length;
  const objectCounts = detections.reduce((acc, d) => {
    acc[d.label] = (acc[d.label] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <ToolShell
      title="AI Object & Pose Detection"
      description="Detect objects and people with approximate pose estimation using DETR."
      icon={<PersonStanding className="h-6 w-6" />}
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
              <input type="range" min="0.1" max="0.95" step="0.05" value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))} className="w-32 ml-2" />
            </div>
            <button onClick={handleProcess} disabled={processing}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <PersonStanding className="h-4 w-4" />}
              {processing ? "Detecting..." : "Detect"}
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
              <p className="text-sm font-medium">{detections.length} detections ({personCount} people)</p>
              {Object.entries(objectCounts).map(([label, count]) => (
                <div key={label} className="flex justify-between text-sm p-2 rounded bg-secondary/50">
                  <span>{label}</span>
                  <span className="font-mono">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
