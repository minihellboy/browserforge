"use client";

import { useState, useCallback, useRef } from "react";
import { Layers, Loader2, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DPT Depth Estimation",
  size: "~120MB",
  description: "Generate depth maps from images using DPT model.",
};

export default function AiDepthEstimation() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [depthUrl, setDepthUrl] = useState<string | null>(null);
  const [depthBlob, setDepthBlob] = useState<Blob | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "depth-estimation",
        "Xenova/dpt-hybrid-midas",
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
    setDepthUrl(null);

    try {
      const url = URL.createObjectURL(file);
      const result = await pipeRef.current(url);

      if (result && result.depth) {
        // Render depth map to canvas with colormap
        const depthData = result.depth;
        const canvas = document.createElement("canvas");
        canvas.width = depthData.width;
        canvas.height = depthData.height;
        const ctx = canvas.getContext("2d")!;
        const imageData = ctx.createImageData(depthData.width, depthData.height);

        // Normalize and apply Turbo colormap
        const data = depthData.data;
        let min = Infinity, max = -Infinity;
        for (let i = 0; i < data.length; i++) {
          if (data[i] < min) min = data[i];
          if (data[i] > max) max = data[i];
        }
        const range = max - min || 1;

        for (let i = 0; i < data.length; i++) {
          const normalized = (data[i] - min) / range;
          // Viridis-like colormap
          const r = Math.round(Math.max(0, Math.min(255, (1 - normalized) * 255)));
          const g = Math.round(Math.max(0, Math.min(255, normalized * 200 + 55)));
          const b = Math.round(Math.max(0, Math.min(255, normalized * 255)));
          imageData.data[i * 4] = r;
          imageData.data[i * 4 + 1] = g;
          imageData.data[i * 4 + 2] = b;
          imageData.data[i * 4 + 3] = 255;
        }

        ctx.putImageData(imageData, 0, 0);
        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/png")
        );
        setDepthUrl(URL.createObjectURL(blob));
        setDepthBlob(blob);
      }
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Depth estimation failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  return (
    <ToolShell
      title="AI Depth Estimation"
      description="Generate depth maps from images using DPT/MiDaS."
      icon={<Layers className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setDepthUrl(null); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setDepthUrl(null); }}
          label="Drop an image here"
        />
        {file && modelLoaded && (
          <button onClick={handleProcess} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
            {processing ? "Estimating depth..." : "Generate Depth Map"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Original</p>
              <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />
            </div>
          )}
          {depthUrl && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Depth Map</p>
              <img src={depthUrl} alt="Depth" className="w-full rounded-lg border border-border" />
              <button onClick={() => depthBlob && downloadFile(depthBlob, "depth_map.png")}
                className="mt-2 flex items-center gap-1 text-xs text-green-500">
                <Download className="h-3 w-3" /> Download
              </button>
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
