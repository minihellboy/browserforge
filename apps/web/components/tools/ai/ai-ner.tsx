"use client";

import { useState, useCallback, useRef } from "react";
import { Tags, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "BERT NER",
  size: "~180MB",
  description: "Named entity recognition using BERT base NER.",
};

interface Entity {
  entity_group: string;
  word: string;
  score: number;
  start: number;
  end: number;
}

const ENTITY_COLORS: Record<string, string> = {
  PER: "bg-blue-500/20 text-blue-400 border-blue-500/40",
  LOC: "bg-green-500/20 text-green-400 border-green-500/40",
  ORG: "bg-purple-500/20 text-purple-400 border-purple-500/40",
  MISC: "bg-amber-500/20 text-amber-400 border-amber-500/40",
};

export default function AiNer() {
  const [text, setText] = useState("");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const pipeRef = useRef<any>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "token-classification",
        "Xenova/bert-base-NER",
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

  const handleExtract = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setEntities([]);
    try {
      const result = await pipeRef.current(text, { aggregation_strategy: "simple" });
      setEntities(result as Entity[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Extraction failed");
    } finally {
      setProcessing(false);
    }
  }, [text]);

  const renderHighlighted = () => {
    if (entities.length === 0) return null;
    const sorted = [...entities].sort((a, b) => a.start - b.start);
    const parts: React.ReactNode[] = [];
    let lastEnd = 0;
    sorted.forEach((ent, i) => {
      if (ent.start > lastEnd) {
        parts.push(<span key={`t-${i}`}>{text.slice(lastEnd, ent.start)}</span>);
      }
      const colorClass = ENTITY_COLORS[ent.entity_group] || "bg-gray-500/20 text-gray-400 border-gray-500/40";
      parts.push(
        <span key={`e-${i}`} className={`inline-flex items-center gap-1 px-1 rounded border ${colorClass}`}>
          {ent.word}
          <span className="text-[10px] font-mono opacity-70">{ent.entity_group}</span>
        </span>
      );
      lastEnd = ent.end;
    });
    if (lastEnd < text.length) {
      parts.push(<span key="tail">{text.slice(lastEnd)}</span>);
    }
    return <div className="leading-relaxed text-sm">{parts}</div>;
  };

  return (
    <ToolShell
      title="AI Named Entity Recognition"
      description="Extract named entities (people, locations, organizations) from text using BERT."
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
          placeholder="Enter text to extract entities from... e.g. 'Barack Obama visited Paris and met with Google executives.'"
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        {modelLoaded && (
          <button onClick={handleExtract} disabled={processing || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tags className="h-4 w-4" />}
            {processing ? "Extracting..." : "Extract Entities"}
          </button>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {entities.length > 0 && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Highlighted Text</p>
              {renderHighlighted()}
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Entities Found ({entities.length})</p>
              <div className="space-y-1">
                {entities.map((ent, i) => (
                  <div key={i} className="flex items-center justify-between text-sm p-2 rounded bg-secondary/50">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-mono ${ENTITY_COLORS[ent.entity_group] || "bg-gray-500/20"}`}>
                        {ent.entity_group}
                      </span>
                      <span>{ent.word}</span>
                    </div>
                    <span className="font-mono text-green-500">{(ent.score * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
