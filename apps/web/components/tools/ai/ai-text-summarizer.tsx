"use client";

import { useState, useCallback, useRef } from "react";
import { FileText, Loader2, Copy } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { copyToClipboard } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DistilBART Summarizer",
  size: "~120MB",
  description: "Abstractive text summarization model.",
};

export default function AiTextSummarizer() {
  const [text, setText] = useState("");
  const [maxLength, setMaxLength] = useState(150);
  const [minLength, setMinLength] = useState(30);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "summarization",
        "Xenova/distilbart-cnn-6-6",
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

  const handleSummarize = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setSummary(null);

    try {
      const result = await pipeRef.current(text, {
        max_length: maxLength,
        min_length: minLength,
      });
      setSummary(result[0].summary_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Summarization failed");
    } finally {
      setProcessing(false);
    }
  }, [text, maxLength, minLength]);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const summaryWordCount = summary ? summary.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <ToolShell
      title="AI Text Summarizer"
      description="Summarize long text using DistilBART. Runs entirely in your browser."
      icon={<FileText className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <textarea
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here to summarize..."
              rows={12}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <p className="text-xs text-muted-foreground">{wordCount} words</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">Min length: {minLength}</label>
                <input type="range" min="10" max="100" value={minLength} onChange={(e) => setMinLength(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Max length: {maxLength}</label>
                <input type="range" min="50" max="500" value={maxLength} onChange={(e) => setMaxLength(Number(e.target.value))} className="w-full" />
              </div>
            </div>

            {modelLoaded && (
              <button onClick={handleSummarize} disabled={processing || !text.trim()}
                className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                {processing ? "Summarizing..." : "Summarize"}
              </button>
            )}
          </div>

          <div>
            {summary && (
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm">{summary}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {summaryWordCount} words ({wordCount > 0 ? ((summaryWordCount / wordCount) * 100).toFixed(0) : 0}% of original)
                  </p>
                  <button onClick={() => copyToClipboard(summary)} className="text-xs text-green-500">
                    <Copy className="h-3 w-3 inline mr-1" />Copy
                  </button>
                </div>
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
