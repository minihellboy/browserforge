"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Calculator, Trash2 } from "lucide-react";
import * as math from "mathjs";

interface HistoryEntry {
  expr: string;
  result: string;
}

export default function MathExpression() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [scope, setScope] = useState<Record<string, unknown>>({});

  const evaluate = useCallback(() => {
    if (!input.trim()) return;
    try {
      const lines = input.split("\n").filter((l) => l.trim());
      const localScope = { ...scope };
      let lastResult = "";
      for (const line of lines) {
        const res = math.evaluate(line, localScope);
        if (res !== undefined) {
          lastResult = typeof res === "object" && res?.entries
            ? math.format(res, { precision: 14 })
            : String(res);
        }
      }
      setScope(localScope);
      setResult(lastResult);
      setError("");
      setHistory((prev) => [{ expr: input, result: lastResult }, ...prev].slice(0, 20));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Evaluation error");
      setResult("");
    }
  }, [input, scope]);

  return (
    <ToolShell title="Math Expression Evaluator" description="Evaluate math expressions, define variables, and compute complex formulas using math.js" icon={<Calculator className="h-6 w-6" />}>
      <ToolCard title="Expression">
        <textarea
          className="w-full min-h-[150px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              evaluate();
            }
          }}
          placeholder={"x = 5\n2 * x + 3\nsin(pi / 4)\nsqrt(144)\nlog(1000, 10)"}
        />
        <div className="flex gap-2 mt-2">
          <button onClick={evaluate} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors">
            Evaluate
          </button>
          <button onClick={() => { setScope({}); setResult(""); setError(""); }} className="bg-secondary hover:bg-secondary/80 text-foreground font-mono text-sm px-4 py-2 rounded-lg transition-colors">
            Clear Scope
          </button>
          <span className="text-xs text-muted-foreground self-center ml-2">Ctrl+Enter to evaluate</span>
        </div>
      </ToolCard>

      {(result || error) && (
        <ToolCard title="Result">
          {error ? (
            <p className="text-red-400 font-mono text-sm">{error}</p>
          ) : (
            <div className="flex items-center justify-between">
              <pre className="font-mono text-lg text-green-400 break-all">{result}</pre>
              <CopyButton value={result} />
            </div>
          )}
        </ToolCard>
      )}

      {Object.keys(scope).length > 0 && (
        <ToolCard title="Variables">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(scope).map(([k, v]) => (
              <div key={k} className="bg-secondary/50 rounded px-2 py-1 font-mono text-sm flex justify-between">
                <span><span className="text-muted-foreground">{k}</span> = {String(v)}</span>
              </div>
            ))}
          </div>
        </ToolCard>
      )}

      {history.length > 0 && (
        <ToolCard title="History">
          <div className="flex justify-end mb-2">
            <button onClick={() => setHistory([])} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          </div>
          <div className="space-y-1 max-h-[300px] overflow-y-auto">
            {history.map((h, i) => (
              <div key={i} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                <span className="font-mono text-sm text-muted-foreground truncate mr-2">{h.expr.replace(/\n/g, "; ")}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="font-mono text-sm text-green-400">{h.result}</span>
                  <CopyButton value={h.result} />
                </div>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
