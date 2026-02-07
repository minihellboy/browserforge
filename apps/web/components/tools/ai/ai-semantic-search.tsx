"use client";

import { useState, useCallback, useRef } from "react";
import { SearchCode, Loader2, Plus, X } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "MiniLM-L6-v2",
  size: "~25MB",
  description: "Sentence embeddings for semantic search.",
};

interface SearchResult {
  index: number;
  text: string;
  score: number;
}

export default function AiSemanticSearch() {
  const [documents, setDocuments] = useState<string[]>(["The cat sat on the mat.", "Dogs are loyal companions.", "Machine learning is a subset of artificial intelligence."]);
  const [newDoc, setNewDoc] = useState("");
  const [query, setQuery] = useState("");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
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

  function cosineSim(a: number[], b: number[]): number {
    let dot = 0, magA = 0, magB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i]; magA += a[i] * a[i]; magB += b[i] * b[i];
    }
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  function meanPool(data: Float32Array, dims: number[]): number[] {
    if (dims.length === 3) {
      const [, seqLen, hiddenSize] = dims;
      const result = new Array(hiddenSize).fill(0);
      for (let i = 0; i < seqLen; i++) {
        for (let j = 0; j < hiddenSize; j++) {
          result[j] += data[i * hiddenSize + j];
        }
      }
      return result.map(v => v / seqLen);
    }
    return Array.from(data);
  }

  const handleSearch = useCallback(async () => {
    if (!query.trim() || documents.length === 0 || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setResults([]);
    try {
      const queryEmb = await pipeRef.current(query, { pooling: "mean", normalize: true });
      const queryVec = Array.from(queryEmb.data as Float32Array);

      const searchResults: SearchResult[] = [];
      for (let i = 0; i < documents.length; i++) {
        const docEmb = await pipeRef.current(documents[i], { pooling: "mean", normalize: true });
        const docVec = Array.from(docEmb.data as Float32Array);
        const score = cosineSim(queryVec, docVec);
        searchResults.push({ index: i, text: documents[i], score });
      }

      searchResults.sort((a, b) => b.score - a.score);
      setResults(searchResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setProcessing(false);
    }
  }, [query, documents]);

  const addDocument = () => {
    if (newDoc.trim()) {
      setDocuments([...documents, newDoc.trim()]);
      setNewDoc("");
      setResults([]);
    }
  };

  const removeDocument = (idx: number) => {
    setDocuments(documents.filter((_, i) => i !== idx));
    setResults([]);
  };

  return (
    <ToolShell
      title="AI Semantic Search"
      description="Search documents by meaning using sentence embeddings."
      icon={<SearchCode className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard title={`Documents (${documents.length})`}>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {documents.map((doc, i) => (
            <div key={i} className="flex items-start gap-2 p-2 rounded bg-secondary/50 text-sm">
              <span className="text-xs text-muted-foreground font-mono mt-0.5">{i + 1}</span>
              <span className="flex-1">{doc}</span>
              <button onClick={() => removeDocument(i)} className="text-muted-foreground hover:text-destructive">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={newDoc} onChange={(e) => setNewDoc(e.target.value)}
            placeholder="Add a document..."
            onKeyDown={(e) => e.key === "Enter" && addDocument()}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <button onClick={addDocument} disabled={!newDoc.trim()}
            className="rounded-md bg-secondary hover:bg-secondary/80 px-3 py-2 text-sm disabled:opacity-50">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </ToolCard>
      {modelLoaded && (
        <ToolCard title="Search">
          <div className="flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter search query..."
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <button onClick={handleSearch} disabled={processing || !query.trim() || documents.length === 0}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchCode className="h-4 w-4" />}
              Search
            </button>
          </div>
        </ToolCard>
      )}
      {error && <p className="text-sm text-destructive p-3">{error}</p>}
      {results.length > 0 && (
        <ToolCard title="Results (ranked by relevance)">
          <div className="space-y-2">
            {results.map((r, i) => (
              <div key={r.index} className="p-3 rounded-lg bg-secondary/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">#{i + 1} (Doc {r.index + 1})</span>
                  <span className={`font-mono text-sm ${r.score > 0.7 ? "text-emerald-400" : r.score > 0.4 ? "text-amber-400" : "text-red-400"}`}>
                    {(r.score * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm">{r.text}</p>
                <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full ${r.score > 0.7 ? "bg-emerald-500" : r.score > 0.4 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${Math.max(0, r.score * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
