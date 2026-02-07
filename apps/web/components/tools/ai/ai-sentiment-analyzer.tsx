"use client";

import { useState, useCallback, useRef } from "react";
import { SmilePlus, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DistilBERT Sentiment",
  size: "~70MB",
  description: "Sentiment analysis fine-tuned on SST-2.",
};

interface SentimentResult {
  label: string;
  score: number;
}

export default function AiSentimentAnalyzer() {
  const [text, setText] = useState("");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<SentimentResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "sentiment-analysis",
        "Xenova/distilbert-base-uncased-finetuned-sst-2-english",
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

  const handleAnalyze = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setResults([]);

    try {
      const result = await pipeRef.current(text, { topk: null });
      setResults(Array.isArray(result[0]) ? result[0] : result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setProcessing(false);
    }
  }, [text]);

  const sentimentColor = (label: string) => {
    if (label === "POSITIVE") return "text-green-500";
    if (label === "NEGATIVE") return "text-red-500";
    return "text-amber-500";
  };

  const sentimentEmoji = (label: string) => {
    if (label === "POSITIVE") return "Positive";
    if (label === "NEGATIVE") return "Negative";
    return "Neutral";
  };

  return (
    <ToolShell
      title="AI Sentiment Analyzer"
      description="Analyze text sentiment using DistilBERT. Positive, negative, or neutral."
      icon={<SmilePlus className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to analyze sentiment..."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />

        {modelLoaded && (
          <button onClick={handleAnalyze} disabled={processing || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <SmilePlus className="h-4 w-4" />}
            {processing ? "Analyzing..." : "Analyze Sentiment"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className={sentimentColor(r.label)}>{sentimentEmoji(r.label)}</span>
                  <span className="font-mono">{(r.score * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      r.label === "POSITIVE" ? "bg-green-500" : r.label === "NEGATIVE" ? "bg-red-500" : "bg-amber-500"
                    }`}
                    style={{ width: `${r.score * 100}%` }}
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
