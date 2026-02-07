"use client";

import { useState, useCallback, useRef } from "react";
import { Binary, Loader2, Download, Plus, X } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "all-MiniLM-L6-v2",
  size: "~25MB",
  description: "Sentence embedding model for semantic similarity.",
};

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export default function AiTextEmbeddings() {
  const [texts, setTexts] = useState<string[]>(["", ""]);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [embeddings, setEmbeddings] = useState<number[][] | null>(null);
  const [similarities, setSimilarities] = useState<number[][] | null>(null);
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
        "Xenova/all-MiniLM-L6-v2",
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

  const handleCompute = useCallback(async () => {
    if (!pipeRef.current) return;
    const validTexts = texts.filter((t) => t.trim());
    if (validTexts.length < 1) return;
    setProcessing(true);
    setError(null);

    try {
      const results = await Promise.all(
        validTexts.map((t) => pipeRef.current(t, { pooling: "mean", normalize: true }))
      );
      const embs = results.map((r: any) => Array.from(r.data as Float32Array));
      setEmbeddings(embs);

      // Compute similarity matrix
      const sims: number[][] = [];
      for (let i = 0; i < embs.length; i++) {
        sims[i] = [];
        for (let j = 0; j < embs.length; j++) {
          sims[i][j] = cosineSimilarity(embs[i], embs[j]);
        }
      }
      setSimilarities(sims);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Embedding failed");
    } finally {
      setProcessing(false);
    }
  }, [texts]);

  const addText = () => setTexts((prev) => [...prev, ""]);
  const removeText = (i: number) => setTexts((prev) => prev.filter((_, idx) => idx !== i));
  const updateText = (i: number, val: string) => setTexts((prev) => prev.map((t, idx) => idx === i ? val : t));

  return (
    <ToolShell
      title="AI Text Embeddings"
      description="Generate text embeddings and compute semantic similarity between texts."
      icon={<Binary className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <div className="space-y-2">
          {texts.map((t, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={t} onChange={(e) => updateText(i, e.target.value)}
                placeholder={`Text ${i + 1}...`}
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              {texts.length > 2 && (
                <button onClick={() => removeText(i)} className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          <button onClick={addText} className="flex items-center gap-1 text-xs text-green-500">
            <Plus className="h-3 w-3" /> Add text
          </button>
        </div>

        {modelLoaded && (
          <button onClick={handleCompute} disabled={processing}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Binary className="h-4 w-4" />}
            {processing ? "Computing..." : "Compute Embeddings"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {similarities && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Similarity Matrix</h3>
            <div className="overflow-auto">
              <table className="text-xs font-mono">
                <thead>
                  <tr>
                    <th className="p-1"></th>
                    {texts.filter((t) => t.trim()).map((_, i) => (
                      <th key={i} className="p-1 text-center">T{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {similarities.map((row, i) => (
                    <tr key={i}>
                      <td className="p-1 font-medium">T{i + 1}</td>
                      {row.map((val, j) => (
                        <td key={j} className="p-1 text-center" style={{
                          backgroundColor: `rgba(16, 185, 129, ${val * 0.3})`,
                        }}>
                          {val.toFixed(3)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {embeddings && (
              <button
                onClick={() => downloadFile(JSON.stringify(embeddings, null, 2), "embeddings.json", "application/json")}
                className="flex items-center gap-1 text-xs text-green-500"
              >
                <Download className="h-3 w-3" /> Export as JSON
              </button>
            )}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
