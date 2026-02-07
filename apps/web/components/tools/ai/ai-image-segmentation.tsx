"use client";

import { useState, useCallback, useRef } from "react";
import { Layers3, Loader2, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "Image Segmentation Model",
  size: "~100MB",
  description: "Segment objects in images with colored overlays.",
};

interface Segment {
  label: string;
  score: number;
  color: string;
  maskUrl?: string;
}

const COLORS = [
  "rgba(16, 185, 129, 0.5)",
  "rgba(59, 130, 246, 0.5)",
  "rgba(239, 68, 68, 0.5)",
  "rgba(245, 158, 11, 0.5)",
  "rgba(139, 92, 246, 0.5)",
  "rgba(236, 72, 153, 0.5)",
  "rgba(6, 182, 212, 0.5)",
  "rgba(34, 197, 94, 0.5)",
];

export default function AiImageSegmentation() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "image-segmentation",
        "Xenova/detr-resnet-50-panoptic",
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

  const handleProcess = useCallback(async () => {
    if (!file || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setSegments([]);

    try {
      const url = URL.createObjectURL(file);
      const results = await pipeRef.current(url);

      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = url;
      });

      const canvas = canvasRef.current!;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const segs: Segment[] = [];
      results.forEach((seg: any, i: number) => {
        const color = COLORS[i % COLORS.length];
        segs.push({
          label: seg.label,
          score: seg.score,
          color,
        });

        // Draw mask overlay
        if (seg.mask) {
          const maskCanvas = document.createElement("canvas");
          maskCanvas.width = img.naturalWidth;
          maskCanvas.height = img.naturalHeight;
          const maskCtx = maskCanvas.getContext("2d")!;

          const maskData = seg.mask;
          const imageData = maskCtx.createImageData(maskData.width, maskData.height);

          // Parse color for overlay
          const match = color.match(/\d+/g);
          const [r, g, b] = match ? match.map(Number) : [16, 185, 129];

          for (let j = 0; j < maskData.data.length; j++) {
            if (maskData.data[j] > 0) {
              imageData.data[j * 4] = r;
              imageData.data[j * 4 + 1] = g;
              imageData.data[j * 4 + 2] = b;
              imageData.data[j * 4 + 3] = 100;
            }
          }
          maskCtx.putImageData(imageData, 0, 0);
          ctx.drawImage(maskCanvas, 0, 0, img.naturalWidth, img.naturalHeight);
        }
      });

      setSegments(segs);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Segmentation failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  return (
    <ToolShell
      title="AI Image Segmentation"
      description="Segment objects in images with colored overlays and labels."
      icon={<Layers3 className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setSegments([]); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setSegments([]); }}
          label="Drop an image here"
        />
        {file && modelLoaded && (
          <button onClick={handleProcess} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers3 className="h-4 w-4" />}
            {processing ? "Segmenting..." : "Segment Image"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            {segments.length > 0 ? (
              <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
            ) : preview ? (
              <img src={preview} alt="Source" className="w-full rounded-lg border border-border" />
            ) : null}
          </div>
          {segments.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{segments.length} segments found</p>
              {segments.map((seg, i) => (
                <div key={i} className="flex items-center gap-2 text-sm p-2 rounded bg-secondary/50">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color.replace("0.5", "1") }} />
                  <span className="flex-1">{seg.label}</span>
                  <span className="text-xs text-muted-foreground">{(seg.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
