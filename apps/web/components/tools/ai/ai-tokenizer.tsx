"use client";

import { useState, useCallback, useRef } from "react";
import { Hash, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const MODELS = [
  { id: "Xenova/gpt2", label: "GPT-2" },
  { id: "Xenova/bert-base-uncased", label: "BERT" },
];

const TOKEN_COLORS = [
  "bg-blue-500/30 text-blue-300",
  "bg-green-500/30 text-green-300",
  "bg-purple-500/30 text-purple-300",
  "bg-amber-500/30 text-amber-300",
  "bg-pink-500/30 text-pink-300",
  "bg-cyan-500/30 text-cyan-300",
  "bg-red-500/30 text-red-300",
  "bg-indigo-500/30 text-indigo-300",
];

export default function AiTokenizer() {
  const [text, setText] = useState("Hello, how are you doing today?");
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [loading, setLoading] = useState(false);
  const [tokens, setTokens] = useState<string[]>([]);
  const [tokenIds, setTokenIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const tokenizerRef = useRef<any>(null);
  const loadedModelRef = useRef<string>("");

  const handleTokenize = useCallback(async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setTokens([]);
    setTokenIds([]);
    try {
      if (loadedModelRef.current !== selectedModel || !tokenizerRef.current) {
        const { AutoTokenizer } = await import("@huggingface/transformers");
        tokenizerRef.current = await AutoTokenizer.from_pretrained(selectedModel);
        loadedModelRef.current = selectedModel;
      }
      const tokenizer = tokenizerRef.current;
      const encoded = tokenizer(text);
      const ids: number[] = Array.from(encoded.input_ids.data as BigInt64Array).map(Number);
      setTokenIds(ids);
      const decoded = ids.map((id: number) => tokenizer.decode([id]));
      setTokens(decoded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tokenization failed");
    } finally {
      setLoading(false);
    }
  }, [text, selectedModel]);

  return (
    <ToolShell
      title="AI Token Counter & Visualizer"
      description="Tokenize text and visualize tokens with their IDs for GPT-2 and BERT."
      icon={<Hash className="h-6 w-6" />}
    >
      <ToolCard>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to tokenize..."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-3">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
          <button onClick={handleTokenize} disabled={loading || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
            {loading ? "Tokenizing..." : "Tokenize"}
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {tokens.length > 0 && (
        <>
          <ToolCard title={`Token Count: ${tokens.length}`}>
            <div className="flex flex-wrap gap-1">
              {tokens.map((token, i) => (
                <span key={i} className={`px-1.5 py-0.5 rounded text-sm font-mono ${TOKEN_COLORS[i % TOKEN_COLORS.length]}`}>
                  {token || " "}
                </span>
              ))}
            </div>
          </ToolCard>
          <ToolCard title="Token IDs">
            <div className="flex flex-wrap gap-1">
              {tokenIds.map((id, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded text-xs font-mono bg-secondary text-muted-foreground">
                  {id}
                </span>
              ))}
            </div>
          </ToolCard>
          <ToolCard title="Token Details">
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted-foreground border-b border-border">
                    <th className="pb-1 pr-4">#</th>
                    <th className="pb-1 pr-4">Token</th>
                    <th className="pb-1">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((token, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-1 pr-4 text-muted-foreground font-mono text-xs">{i}</td>
                      <td className="py-1 pr-4">
                        <span className={`px-1 rounded ${TOKEN_COLORS[i % TOKEN_COLORS.length]}`}>{token || " "}</span>
                      </td>
                      <td className="py-1 font-mono text-xs">{tokenIds[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
