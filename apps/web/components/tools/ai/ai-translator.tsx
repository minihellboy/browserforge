"use client";

import { useState, useCallback, useRef } from "react";
import { Languages, Loader2, Copy, ArrowLeftRight } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { copyToClipboard } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const LANGUAGE_PAIRS = [
  { src: "en", tgt: "fr", model: "Xenova/opus-mt-en-fr", label: "English -> French" },
  { src: "en", tgt: "de", model: "Xenova/opus-mt-en-de", label: "English -> German" },
  { src: "en", tgt: "es", model: "Xenova/opus-mt-en-es", label: "English -> Spanish" },
  { src: "en", tgt: "it", model: "Xenova/opus-mt-en-it", label: "English -> Italian" },
  { src: "en", tgt: "pt", model: "Xenova/opus-mt-en-pt", label: "English -> Portuguese" },
  { src: "en", tgt: "ru", model: "Xenova/opus-mt-en-ru", label: "English -> Russian" },
  { src: "en", tgt: "zh", model: "Xenova/opus-mt-en-zh", label: "English -> Chinese" },
  { src: "en", tgt: "ja", model: "Xenova/opus-mt-en-jap", label: "English -> Japanese" },
  { src: "fr", tgt: "en", model: "Xenova/opus-mt-fr-en", label: "French -> English" },
  { src: "de", tgt: "en", model: "Xenova/opus-mt-de-en", label: "German -> English" },
  { src: "es", tgt: "en", model: "Xenova/opus-mt-es-en", label: "Spanish -> English" },
];

export default function AiTranslator() {
  const [text, setText] = useState("");
  const [pairIndex, setPairIndex] = useState(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [translation, setTranslation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const [loadedModel, setLoadedModel] = useState<string | null>(null);
  const pipeRef = useRef<any>(null);

  const currentPair = LANGUAGE_PAIRS[pairIndex];
  const modelInfo: ModelInfo = {
    name: `MarianMT ${currentPair.label}`,
    size: "~60-80MB",
    description: "Translation model for the selected language pair.",
  };

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "translation",
        currentPair.model,
        (p) => { setModelProgress(p.progress); setProgressText(p.status); }
      );
      pipeRef.current = pipe;
      setBackend(b);
      setModelLoaded(true);
      setLoadedModel(currentPair.model);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load model");
    } finally {
      setModelLoading(false);
    }
  }, [currentPair.model]);

  const handleTranslate = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setTranslation(null);

    try {
      const result = await pipeRef.current(text);
      setTranslation(result[0].translation_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setProcessing(false);
    }
  }, [text]);

  const needsReload = loadedModel !== currentPair.model;

  return (
    <ToolShell
      title="AI Language Translator"
      description="Translate text between languages using MarianMT. Runs in your browser."
      icon={<Languages className="h-6 w-6" />}
    >
      <ToolCard>
        <div>
          <label className="text-sm font-medium">Language Pair</label>
          <select
            value={pairIndex}
            onChange={(e) => { setPairIndex(Number(e.target.value)); setModelLoaded(false); setTranslation(null); }}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {LANGUAGE_PAIRS.map((p, i) => (
              <option key={i} value={i}>{p.label}</option>
            ))}
          </select>
        </div>

        <ModelLoader
          modelInfo={modelInfo}
          isLoaded={modelLoaded && !needsReload}
          isLoading={modelLoading}
          progress={modelProgress}
          progressText={progressText}
          error={error}
          onLoad={loadModel}
          backend={backend}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{currentPair.src.toUpperCase()}</label>
            <textarea
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to translate..."
              rows={6}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{currentPair.tgt.toUpperCase()}</label>
            <div className="w-full min-h-[150px] rounded-md border border-input bg-secondary/30 px-3 py-2 text-sm">
              {translation || <span className="text-muted-foreground">Translation will appear here...</span>}
            </div>
            {translation && (
              <button onClick={() => copyToClipboard(translation)} className="text-xs text-green-500">
                <Copy className="h-3 w-3 inline mr-1" />Copy
              </button>
            )}
          </div>
        </div>

        {modelLoaded && !needsReload && (
          <button onClick={handleTranslate} disabled={processing || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
            {processing ? "Translating..." : "Translate"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
    </ToolShell>
  );
}
