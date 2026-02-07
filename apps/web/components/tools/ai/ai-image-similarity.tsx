"use client";

import { useState, useCallback, useRef } from "react";
import { ScanSearch, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "CLIP ViT-B/16",
  size: "~90MB",
  description: "Compare image similarity using CLIP embeddings.",
};

export default function AiImageSimilarity() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [preview1, setPreview1] = useState<string | null>(null);
  const [preview2, setPreview2] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [similarity, setSimilarity] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "feature-extraction",
        "Xenova/clip-vit-base-patch16",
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

  function cosineSim(a: number[], b: number[]): number {
    let dot = 0, magA = 0, magB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  const handleCompare = useCallback(async () => {
    if (!file1 || !file2 || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setSimilarity(null);
    try {
      const url1 = URL.createObjectURL(file1);
      const url2 = URL.createObjectURL(file2);
      const [emb1, emb2] = await Promise.all([
        pipeRef.current(url1, { pooling: "mean", normalize: true }),
        pipeRef.current(url2, { pooling: "mean", normalize: true }),
      ]);
      const vec1 = Array.from(emb1.data as Float32Array);
      const vec2 = Array.from(emb2.data as Float32Array);
      const sim = cosineSim(vec1, vec2);
      setSimilarity(sim);
      URL.revokeObjectURL(url1);
      URL.revokeObjectURL(url2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setProcessing(false);
    }
  }, [file1, file2]);

  const handleFile = (which: 1 | 2) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    if (which === 1) { setFile1(f); setPreview1(url); }
    else { setFile2(f); setPreview2(url); }
    setSimilarity(null);
  };

  const simColor = similarity !== null
    ? similarity > 0.8 ? "text-green-400" : similarity > 0.5 ? "text-amber-400" : "text-red-400"
    : "";

  return (
    <ToolShell
      title="AI Image Similarity"
      description="Compare two images using CLIP embeddings and cosine similarity."
      icon={<ScanSearch className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Image 1">
          <input type="file" accept="image/*" onChange={handleFile(1)}
            className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-green-600 file:text-white hover:file:bg-green-700" />
          {preview1 && <img src={preview1} alt="Image 1" className="w-full rounded-lg border border-border mt-2" />}
        </ToolCard>
        <ToolCard title="Image 2">
          <input type="file" accept="image/*" onChange={handleFile(2)}
            className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-green-600 file:text-white hover:file:bg-green-700" />
          {preview2 && <img src={preview2} alt="Image 2" className="w-full rounded-lg border border-border mt-2" />}
        </ToolCard>
      </div>
      {modelLoaded && file1 && file2 && (
        <ToolCard>
          <button onClick={handleCompare} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}
            {processing ? "Comparing..." : "Compare Images"}
          </button>
        </ToolCard>
      )}
      {error && <p className="text-sm text-destructive p-3">{error}</p>}
      {similarity !== null && (
        <ToolCard title="Similarity Result">
          <div className="text-center space-y-2">
            <p className={`text-4xl font-bold font-mono ${simColor}`}>
              {(similarity * 100).toFixed(1)}%
            </p>
            <div className="w-full bg-secondary rounded-full h-4 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${
                similarity > 0.8 ? "bg-green-500" : similarity > 0.5 ? "bg-amber-500" : "bg-red-500"
              }`} style={{ width: `${Math.max(0, similarity * 100)}%` }} />
            </div>
            <p className="text-sm text-muted-foreground">
              {similarity > 0.8 ? "Very similar images" : similarity > 0.5 ? "Somewhat similar" : "Different images"}
            </p>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
