"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";

type ProbMode = "less" | "between" | "greater";

export default function NormalDist() {
  const [mean, setMean] = useState("0");
  const [std, setStd] = useState("1");
  const [mode, setMode] = useState<ProbMode>("less");
  const [aStr, setAStr] = useState("0");
  const [bStr, setBStr] = useState("1");

  const mu = parseFloat(mean);
  const sigma = parseFloat(std);
  const a = parseFloat(aStr);
  const b = parseFloat(bStr);

  const result = useMemo(() => {
    if (isNaN(mu) || isNaN(sigma) || sigma <= 0) return null;
    if (isNaN(a)) return null;
    if (mode === "between" && isNaN(b)) return null;

    const zA = (a - mu) / sigma;

    if (mode === "less") {
      const prob = jStat.normal.cdf(a, mu, sigma);
      return { prob, zScore: zA, label: `P(X < ${a})` };
    }
    if (mode === "greater") {
      const prob = 1 - jStat.normal.cdf(a, mu, sigma);
      return { prob, zScore: zA, label: `P(X > ${a})` };
    }
    if (mode === "between") {
      const zB = (b - mu) / sigma;
      const prob = jStat.normal.cdf(b, mu, sigma) - jStat.normal.cdf(a, mu, sigma);
      return { prob, zScore: zA, zScoreB: zB, label: `P(${a} < X < ${b})` };
    }
    return null;
  }, [mu, sigma, mode, a, b]);

  return (
    <ToolShell
      title="Normal Distribution Calculator"
      description="Calculate probabilities and z-scores for the normal (Gaussian) distribution"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Parameters">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Mean (mu)</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={mean}
              onChange={(e) => setMean(e.target.value)}
              step="any"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Std Deviation (sigma)</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={std}
              onChange={(e) => setStd(e.target.value)}
              step="any"
              min="0.0001"
            />
          </div>
        </div>
      </ToolCard>

      <ToolCard title="Probability Mode">
        <div className="flex flex-wrap gap-2 mb-4">
          {([
            { value: "less" as ProbMode, label: "P(X < a)" },
            { value: "between" as ProbMode, label: "P(a < X < b)" },
            { value: "greater" as ProbMode, label: "P(X > a)" },
          ]).map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                mode === m.value
                  ? "bg-green-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Value a</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={aStr}
              onChange={(e) => setAStr(e.target.value)}
              step="any"
            />
          </div>
          {mode === "between" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Value b</label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={bStr}
                onChange={(e) => setBStr(e.target.value)}
                step="any"
              />
            </div>
          )}
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="glass rounded-lg p-4 text-center">
                <div className="text-2xl font-bold font-mono text-green-400">
                  {result.prob.toFixed(8)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">{result.label}</div>
              </div>
              <div className="glass rounded-lg p-4 text-center">
                <div className="text-2xl font-bold font-mono text-green-400">
                  {(result.prob * 100).toFixed(4)}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">Percentage</div>
              </div>
              <div className="glass rounded-lg p-4 text-center">
                <div className="text-2xl font-bold font-mono text-green-400">
                  {result.zScore.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Z-score{result.zScoreB !== undefined ? ` (a)` : ""}
                </div>
              </div>
            </div>
            {result.zScoreB !== undefined && (
              <div className="glass rounded-lg p-4 text-center w-fit mx-auto">
                <div className="text-2xl font-bold font-mono text-green-400">
                  {result.zScoreB.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Z-score (b)</div>
              </div>
            )}
            <div className="flex justify-end">
              <CopyButton
                value={`${result.label} = ${result.prob.toFixed(8)} (${(result.prob * 100).toFixed(4)}%)\nZ-score: ${result.zScore.toFixed(4)}${result.zScoreB !== undefined ? `\nZ-score (b): ${result.zScoreB.toFixed(4)}` : ""}`}
                label="Copy"
                variant="outline"
                size="sm"
              />
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
