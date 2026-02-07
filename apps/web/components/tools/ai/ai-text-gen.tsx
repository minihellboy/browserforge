"use client";

import { useState, useCallback, useRef } from "react";
import { Wand2, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { CopyButton } from "@/components/shared/copy-button";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "DistilGPT-2",
  size: "~85MB",
  description: "Small GPT-2 variant for text generation.",
};

export default function AiTextGen() {
  const [prompt, setPrompt] = useState("");
  const [maxLength, setMaxLength] = useState(100);
  const [temperature, setTemperature] = useState(1.0);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [generated, setGenerated] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "text-generation",
        "Xenova/distilgpt2",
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

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setGenerated("");
    try {
      const result = await pipeRef.current(prompt, {
        max_new_tokens: maxLength,
        temperature,
        do_sample: temperature > 0,
        top_k: 50,
      });
      const text = Array.isArray(result) ? result[0]?.generated_text || "" : result?.generated_text || "";
      setGenerated(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setProcessing(false);
    }
  }, [prompt, maxLength, temperature]);

  return (
    <ToolShell
      title="AI Text Generation"
      description="Generate text continuations using DistilGPT-2."
      icon={<Wand2 className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <textarea
          value={prompt} onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a prompt to continue..."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-6 items-end">
          <div className="space-y-1">
            <label className="text-xs font-medium">Max Tokens: {maxLength}</label>
            <input type="range" min={10} max={200} step={10} value={maxLength}
              onChange={(e) => setMaxLength(Number(e.target.value))} className="w-40" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Temperature: {temperature.toFixed(1)}</label>
            <input type="range" min={0.1} max={2.0} step={0.1} value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))} className="w-40" />
          </div>
        </div>
        {modelLoaded && (
          <button onClick={handleGenerate} disabled={processing || !prompt.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {processing ? "Generating..." : "Generate"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {generated && (
        <ToolCard title="Generated Text">
          <div className="flex justify-end"><CopyButton value={generated} /></div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            <span className="text-green-400">{prompt}</span>
            <span>{generated.slice(prompt.length)}</span>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
