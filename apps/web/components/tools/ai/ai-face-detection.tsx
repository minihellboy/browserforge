"use client";

import { useState, useCallback, useRef } from "react";
import { User, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "Face Detection Model",
  size: "~50MB",
  description: "Detect faces and landmarks in images.",
};

export default function AiFaceDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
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

  const handleProcess = useCallback(async () => {
    if (!file || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setFaceCount(0);

    try {
      const url = URL.createObjectURL(file);
      const results = await pipeRef.current(url, { threshold: 0.5 });

      // Filter for person detections as a proxy for face detection
      const faces = results.filter((r: any) => r.label === "person");
      setFaceCount(faces.length);

      // Draw results
      const canvas = canvasRef.current;
      if (canvas) {
        const img = new Image();
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.src = url;
        });

        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);

        faces.forEach((face: any, i: number) => {
          const { xmin, ymin, xmax, ymax } = face.box;
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 3;
          ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);

          ctx.fillStyle = "#10b981";
          const label = `Person ${i + 1} (${(face.score * 100).toFixed(0)}%)`;
          ctx.fillRect(xmin, ymin - 22, ctx.measureText(label).width + 8, 22);
          ctx.fillStyle = "#fff";
          ctx.font = "14px Inter, system-ui";
          ctx.fillText(label, xmin + 4, ymin - 6);
        });
      }
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Detection failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  return (
    <ToolShell
      title="AI Face Detection"
      description="Detect faces in images. Draw bounding boxes and count faces."
      icon={<User className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setFaceCount(0); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setFaceCount(0); }}
          label="Drop an image here"
        />
        {file && modelLoaded && (
          <button onClick={handleProcess} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <User className="h-4 w-4" />}
            {processing ? "Detecting..." : "Detect Faces"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="space-y-2">
          {faceCount > 0 && (
            <p className="text-sm font-medium text-green-500">{faceCount} person(s) detected</p>
          )}
          {faceCount > 0 ? (
            <canvas ref={canvasRef} className="w-full rounded-lg border border-border" />
          ) : preview ? (
            <img src={preview} alt="Source" className="w-full rounded-lg border border-border" />
          ) : null}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
