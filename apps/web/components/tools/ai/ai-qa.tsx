"use client";

import { useState, useCallback, useRef } from "react";
import { HelpCircle, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DistilBERT QA",
  size: "~65MB",
  description: "Question answering fine-tuned on SQuAD.",
};

interface QAResult {
  answer: string;
  score: number;
  start: number;
  end: number;
}

export default function AiQA() {
  const [context, setContext] = useState("");
  const [question, setQuestion] = useState("");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<QAResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "question-answering",
        "Xenova/distilbert-base-cased-distilled-squad",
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

  const handleAsk = useCallback(async () => {
    if (!context.trim() || !question.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const res = await pipeRef.current(question, context);
      setResult(res as QAResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Question answering failed");
    } finally {
      setProcessing(false);
    }
  }, [context, question]);

  const renderHighlighted = () => {
    if (!result) return null;
    const before = context.slice(0, result.start);
    const answer = context.slice(result.start, result.end);
    const after = context.slice(result.end);
    return (
      <div className="text-sm leading-relaxed">
        <span>{before}</span>
        <span className="bg-green-500/30 text-green-300 px-1 rounded border border-green-500/40 font-medium">{answer}</span>
        <span>{after}</span>
      </div>
    );
  };

  return (
    <ToolShell
      title="AI Question Answering"
      description="Ask questions about a passage of text using DistilBERT."
      icon={<HelpCircle className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard title="Context">
        <textarea
          value={context} onChange={(e) => setContext(e.target.value)}
          placeholder="Paste the context paragraph here..."
          rows={6}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </ToolCard>
      <ToolCard title="Question">
        <input
          value={question} onChange={(e) => setQuestion(e.target.value)}
          placeholder="What do you want to know about the context?"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        {modelLoaded && (
          <button onClick={handleAsk} disabled={processing || !context.trim() || !question.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <HelpCircle className="h-4 w-4" />}
            {processing ? "Thinking..." : "Ask Question"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {result && (
        <ToolCard title="Answer">
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <p className="text-lg font-medium text-green-400">{result.answer}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Confidence: {(result.score * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Answer in Context</p>
              {renderHighlighted()}
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
