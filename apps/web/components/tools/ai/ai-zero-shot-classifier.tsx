"use client";

import { useState, useCallback, useRef } from "react";
import { Tags, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "BART-large-MNLI",
  size: "~400MB",
  description: "Zero-shot text classification without training.",
};

export default function AiZeroShotClassifier() {
  const [text, setText] = useState("");
  const [labels, setLabels] = useState("positive, negative, neutral");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<{ labels: string[]; scores: number[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "zero-shot-classification",
        "Xenova/bart-large-mnli",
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

  const handleClassify = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setResults(null);

    try {
      const labelList = labels.split(",").map((l) => l.trim()).filter(Boolean);
      const result = await pipeRef.current(text, labelList);
      setResults({ labels: result.labels, scores: result.scores });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Classification failed");
    } finally {
      setProcessing(false);
    }
  }, [text, labels]);

  return (
    <ToolShell
      title="AI Zero-Shot Classifier"
      description="Classify text into custom categories without any training data."
      icon={<Tags className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to classify..."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <div>
          <label className="text-sm font-medium">Custom Labels (comma-separated)</label>
          <input
            value={labels} onChange={(e) => setLabels(e.target.value)}
            placeholder="e.g. politics, sports, technology, science"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        {modelLoaded && (
          <button onClick={handleClassify} disabled={processing || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tags className="h-4 w-4" />}
            {processing ? "Classifying..." : "Classify"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {results && (
          <div className="space-y-2">
            {results.labels.map((label, i) => (
              <div key={label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{label}</span>
                  <span className="font-mono text-green-500">{(results.scores[i] * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${results.scores[i] * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
