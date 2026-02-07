"use client";

import { useState, useCallback, useRef } from "react";
import { TextCursorInput, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "BERT Base Uncased",
  size: "~110MB",
  description: "Predict masked words in text using BERT.",
};

interface Prediction {
  score: number;
  token_str: string;
  sequence: string;
}

export default function AiFillMask() {
  const [text, setText] = useState("The capital of France is [MASK].");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "fill-mask",
        "Xenova/bert-base-uncased",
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

  const handlePredict = useCallback(async () => {
    if (!text.includes("[MASK]") || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setPredictions([]);
    try {
      const result = await pipeRef.current(text, { topk: 5 });
      setPredictions(Array.isArray(result) ? result : [result]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed");
    } finally {
      setProcessing(false);
    }
  }, [text]);

  const hasMask = text.includes("[MASK]");

  return (
    <ToolShell
      title="AI Fill Mask / Word Prediction"
      description="Predict masked words in text using BERT. Use [MASK] as placeholder."
      icon={<TextCursorInput className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter text with [MASK] token... e.g. 'The capital of France is [MASK].'"
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        {!hasMask && text.trim() && (
          <p className="text-xs text-amber-400">Text must contain [MASK] token</p>
        )}
        {modelLoaded && (
          <button onClick={handlePredict} disabled={processing || !hasMask}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <TextCursorInput className="h-4 w-4" />}
            {processing ? "Predicting..." : "Predict [MASK]"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {predictions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Top 5 Predictions</p>
            {predictions.map((p, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>
                    <span className="font-mono text-green-400 font-bold">{p.token_str}</span>
                    <span className="text-xs text-muted-foreground ml-2">#{i + 1}</span>
                  </span>
                  <span className="font-mono">{(p.score * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${p.score * 100}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{p.sequence}</p>
              </div>
            ))}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
