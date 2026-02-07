"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";

export default function BayesCalculator() {
  const [priorStr, setPriorStr] = useState("0.01");
  const [likelihoodStr, setLikelihoodStr] = useState("0.9");
  const [evidenceMode, setEvidenceMode] = useState<"manual" | "auto">("auto");
  const [evidenceStr, setEvidenceStr] = useState("");
  const [falsePositiveStr, setFalsePositiveStr] = useState("0.05");

  // Sensitivity slider
  const [sensitivityMode, setSensitivityMode] = useState(false);
  const [sensitivityPrior, setSensitivityPrior] = useState(1);

  const result = useMemo(() => {
    const pA = parseFloat(priorStr);
    const pBA = parseFloat(likelihoodStr);

    if (isNaN(pA) || isNaN(pBA) || pA < 0 || pA > 1 || pBA < 0 || pBA > 1) return null;

    let pB: number;
    if (evidenceMode === "manual") {
      pB = parseFloat(evidenceStr);
      if (isNaN(pB) || pB <= 0 || pB > 1) return null;
    } else {
      const pBNotA = parseFloat(falsePositiveStr);
      if (isNaN(pBNotA) || pBNotA < 0 || pBNotA > 1) return null;
      pB = pBA * pA + pBNotA * (1 - pA);
    }

    const posterior = (pBA * pA) / pB;

    return {
      prior: pA,
      likelihood: pBA,
      evidence: pB,
      posterior: Math.min(1, posterior),
    };
  }, [priorStr, likelihoodStr, evidenceMode, evidenceStr, falsePositiveStr]);

  const sensitivityResults = useMemo(() => {
    if (!sensitivityMode) return [];
    const pBA = parseFloat(likelihoodStr);
    const pBNotA = parseFloat(falsePositiveStr);
    if (isNaN(pBA) || isNaN(pBNotA)) return [];

    const results: { prior: number; posterior: number }[] = [];
    for (let p = 1; p <= 99; p += 1) {
      const pA = p / 100;
      const pB = pBA * pA + pBNotA * (1 - pA);
      if (pB > 0) {
        results.push({ prior: pA, posterior: Math.min(1, (pBA * pA) / pB) });
      }
    }
    return results;
  }, [sensitivityMode, likelihoodStr, falsePositiveStr]);

  return (
    <ToolShell
      title="Bayes' Theorem Calculator"
      description="Calculate posterior probability using Bayes' theorem with step-by-step explanation"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Inputs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">P(A) - Prior probability</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={priorStr}
              onChange={(e) => setPriorStr(e.target.value)}
              step="0.01"
              min="0"
              max="1"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">P(B|A) - Likelihood</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={likelihoodStr}
              onChange={(e) => setLikelihoodStr(e.target.value)}
              step="0.01"
              min="0"
              max="1"
            />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex gap-2">
            <button
              onClick={() => setEvidenceMode("auto")}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                evidenceMode === "auto" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              Auto-calculate P(B)
            </button>
            <button
              onClick={() => setEvidenceMode("manual")}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                evidenceMode === "manual" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              Enter P(B) manually
            </button>
          </div>

          {evidenceMode === "auto" ? (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">P(B|not A) - False positive rate</label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={falsePositiveStr}
                onChange={(e) => setFalsePositiveStr(e.target.value)}
                step="0.01"
                min="0"
                max="1"
              />
              {result && (
                <div className="text-xs text-muted-foreground mt-1">
                  Calculated P(B) = P(B|A)*P(A) + P(B|not A)*P(not A) = {result.evidence.toFixed(6)}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">P(B) - Evidence</label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={evidenceStr}
                onChange={(e) => setEvidenceStr(e.target.value)}
                step="0.01"
                min="0"
                max="1"
              />
            </div>
          )}
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <div className="space-y-4">
            <div className="glass rounded-lg p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">P(A|B) - Posterior Probability</div>
              <div className="text-4xl font-bold font-mono text-green-400">
                {result.posterior.toFixed(6)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {(result.posterior * 100).toFixed(2)}%
              </div>
            </div>

            <div className="p-3 glass rounded-lg space-y-2">
              <div className="text-xs text-muted-foreground">Step-by-step</div>
              <div className="font-mono text-xs space-y-1">
                <div>P(A|B) = P(B|A) * P(A) / P(B)</div>
                <div>P(A|B) = {result.likelihood} * {result.prior} / {result.evidence.toFixed(6)}</div>
                <div>P(A|B) = {(result.likelihood * result.prior).toFixed(6)} / {result.evidence.toFixed(6)}</div>
                <div>P(A|B) = {result.posterior.toFixed(6)}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.prior}</div>
                <div className="text-xs text-muted-foreground">P(A) Prior</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.likelihood}</div>
                <div className="text-xs text-muted-foreground">P(B|A) Likelihood</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.evidence.toFixed(6)}</div>
                <div className="text-xs text-muted-foreground">P(B) Evidence</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.posterior.toFixed(6)}</div>
                <div className="text-xs text-muted-foreground">P(A|B) Posterior</div>
              </div>
            </div>

            <div className="flex justify-end">
              <CopyButton
                value={`P(A|B) = ${result.posterior.toFixed(6)} (${(result.posterior * 100).toFixed(2)}%)\nP(A) = ${result.prior}\nP(B|A) = ${result.likelihood}\nP(B) = ${result.evidence.toFixed(6)}`}
                label="Copy"
                variant="outline"
                size="sm"
              />
            </div>
          </div>
        </ToolCard>
      )}

      <ToolCard title="Sensitivity Analysis">
        <button
          onClick={() => setSensitivityMode(!sensitivityMode)}
          className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
            sensitivityMode ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
          }`}
        >
          {sensitivityMode ? "Hide" : "Show"} sensitivity analysis
        </button>

        {sensitivityMode && sensitivityResults.length > 0 && (
          <div className="mt-3 space-y-2">
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">
                Prior: {sensitivityPrior}%
              </label>
              <input
                type="range"
                className="w-full"
                min="1"
                max="99"
                value={sensitivityPrior}
                onChange={(e) => setSensitivityPrior(parseInt(e.target.value))}
              />
              <div className="text-sm font-mono text-green-400">
                At P(A) = {(sensitivityPrior / 100).toFixed(2)}, posterior ={" "}
                {(sensitivityResults.find((r) => Math.round(r.prior * 100) === sensitivityPrior)?.posterior ?? 0).toFixed(6)}
              </div>
            </div>
            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-1 px-2 text-left text-muted-foreground">P(A)</th>
                    <th className="py-1 px-2 text-left text-muted-foreground">P(A|B)</th>
                  </tr>
                </thead>
                <tbody>
                  {sensitivityResults
                    .filter((_, i) => i % 5 === 0)
                    .map((r, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="py-1 px-2">{(r.prior * 100).toFixed(0)}%</td>
                        <td className="py-1 px-2 text-green-400">{(r.posterior * 100).toFixed(2)}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
