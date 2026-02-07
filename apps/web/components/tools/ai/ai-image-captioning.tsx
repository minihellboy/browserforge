"use client";

import { useState, useCallback, useRef } from "react";
import { MessageSquare, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { copyToClipboard } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "ViT-GPT2 Image Captioning",
  size: "~100MB",
  description: "Generate natural language descriptions of images.",
};

export default function AiImageCaptioning() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [captions, setCaptions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "image-to-text",
        "Xenova/vit-gpt2-image-captioning",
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
    setCaptions([]);

    try {
      const url = URL.createObjectURL(file);
      const results = await pipeRef.current(url, { max_new_tokens: 50 });
      const caps = results.map((r: any) => r.generated_text);
      setCaptions(caps);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Captioning failed");
    } finally {
      setProcessing(false);
    }
  }, [file]);

  return (
    <ToolShell
      title="AI Image Captioning"
      description="Generate natural language descriptions of images using AI."
      icon={<MessageSquare className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setCaptions([]); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setCaptions([]); }}
          label="Drop an image here"
        />
        {file && modelLoaded && (
          <button onClick={handleProcess} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
            {processing ? "Generating caption..." : "Generate Caption"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && <img src={preview} alt="Source" className="w-full rounded-lg border border-border" />}
          {captions.length > 0 && (
            <div className="space-y-3">
              {captions.map((cap, i) => (
                <div key={i} className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm">{cap}</p>
                  <button onClick={() => copyToClipboard(cap)} className="text-xs text-green-500 mt-1">Copy</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
