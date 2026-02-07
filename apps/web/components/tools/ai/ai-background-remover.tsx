"use client";

import { useState, useCallback, useRef } from "react";
import { Eraser, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "RMBG-1.4",
  size: "~180MB",
  description: "High-quality background removal model.",
};

export default function AiBackgroundRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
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
        "image-segmentation",
        "briaai/RMBG-1.4",
        (p) => {
          setModelProgress(p.progress);
          setProgressText(p.status);
        }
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
    setResultUrl(null);

    try {
      const { RawImage } = await import("@huggingface/transformers");
      const img = await RawImage.fromURL(URL.createObjectURL(file));
      const result = await pipeRef.current(img);

      // The result should be a mask or segmented image
      if (result && result[0] && result[0].mask) {
        const mask = result[0].mask;
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;

        // Draw original image
        const htmlImg = new Image();
        const originalUrl = URL.createObjectURL(file);
        await new Promise<void>((resolve) => {
          htmlImg.onload = () => resolve();
          htmlImg.src = originalUrl;
        });
        ctx.drawImage(htmlImg, 0, 0);

        // Apply mask as alpha
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const maskData = mask.data;
        for (let i = 0; i < maskData.length; i++) {
          imageData.data[i * 4 + 3] = maskData[i];
        }
        ctx.putImageData(imageData, 0, 0);

        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/png")
        );
        setResultUrl(URL.createObjectURL(blob));
        setResultBlob(blob);
        URL.revokeObjectURL(originalUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  return (
    <ToolShell
      title="AI Background Remover"
      description="Remove backgrounds from images using AI. Runs entirely in your browser."
      icon={<Eraser className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO}
        isLoaded={modelLoaded}
        isLoading={modelLoading}
        progress={modelProgress}
        progressText={progressText}
        error={error}
        onLoad={loadModel}
        backend={backend}
      />

      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setResultUrl(null); }}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResultUrl(null); }}
          label="Drop an image here"
        />

        {file && modelLoaded && (
          <button
            onClick={handleProcess}
            disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
          >
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eraser className="h-4 w-4" />}
            {processing ? "Removing background..." : "Remove Background"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {(preview || resultUrl) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {preview && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Original</p>
                <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />
              </div>
            )}
            {resultUrl && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Background Removed</p>
                <img
                  src={resultUrl}
                  alt="Result"
                  className="w-full rounded-lg border border-border"
                  style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23ccc'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23ccc'/%3E%3C/svg%3E\")" }}
                />
                <button
                  onClick={() => resultBlob && downloadFile(resultBlob, "no_background.png")}
                  className="mt-2 flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
                >
                  <Download className="h-4 w-4" /> Download PNG
                </button>
              </div>
            )}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
