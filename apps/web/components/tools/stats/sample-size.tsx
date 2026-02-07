"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";

const CONFIDENCE_OPTIONS = [
  { label: "80%", value: 0.8 },
  { label: "85%", value: 0.85 },
  { label: "90%", value: 0.9 },
  { label: "95%", value: 0.95 },
  { label: "99%", value: 0.99 },
];

export default function SampleSize() {
  const [confidence, setConfidence] = useState(0.95);
  const [marginStr, setMarginStr] = useState("5");
  const [proportionStr, setProportionStr] = useState("50");
  const [populationStr, setPopulationStr] = useState("");

  const result = useMemo(() => {
    const margin = parseFloat(marginStr) / 100;
    const proportion = parseFloat(proportionStr) / 100;
    const population = populationStr ? parseInt(populationStr) : null;

    if (isNaN(margin) || margin <= 0 || margin >= 1) return null;
    if (isNaN(proportion) || proportion <= 0 || proportion >= 1) return null;
    if (population !== null && (isNaN(population) || population < 1)) return null;

    const z = jStat.normal.inv(1 - (1 - confidence) / 2, 0, 1);
    const n0 = (z * z * proportion * (1 - proportion)) / (margin * margin);
    const nInfinite = Math.ceil(n0);

    let nFinal = nInfinite;
    if (population !== null && population > 0) {
      nFinal = Math.ceil(n0 / (1 + (n0 - 1) / population));
    }

    return {
      sampleSize: nFinal,
      infiniteSampleSize: nInfinite,
      z: z,
      margin,
      proportion,
      population,
      hasFiniteCorrection: population !== null,
    };
  }, [confidence, marginStr, proportionStr, populationStr]);

  return (
    <ToolShell
      title="Sample Size Calculator"
      description="Calculate the required sample size for surveys and experiments based on confidence level and margin of error"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Confidence Level">
        <div className="flex flex-wrap gap-2">
          {CONFIDENCE_OPTIONS.map((c) => (
            <button
              key={c.value}
              onClick={() => setConfidence(c.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                confidence === c.value ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Parameters">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Margin of Error (%)</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={marginStr}
              onChange={(e) => setMarginStr(e.target.value)}
              step="0.1"
              min="0.1"
              max="50"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Expected Proportion (%)</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={proportionStr}
              onChange={(e) => setProportionStr(e.target.value)}
              step="1"
              min="1"
              max="99"
            />
            <div className="text-xs text-muted-foreground">Use 50% if unknown (most conservative)</div>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Population Size (optional)</label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={populationStr}
              onChange={(e) => setPopulationStr(e.target.value)}
              placeholder="Leave empty for infinite"
              min="1"
            />
          </div>
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <div className="space-y-4">
            <div className="glass rounded-lg p-6 text-center">
              <div className="text-4xl font-bold font-mono text-green-400">
                {result.sampleSize.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground mt-2">Required Sample Size</div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.z.toFixed(4)}</div>
                <div className="text-xs text-muted-foreground">Z-score</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{(confidence * 100).toFixed(0)}%</div>
                <div className="text-xs text-muted-foreground">Confidence</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{(result.margin * 100).toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Margin of Error</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{(result.proportion * 100).toFixed(0)}%</div>
                <div className="text-xs text-muted-foreground">Proportion</div>
              </div>
            </div>

            <div className="p-3 glass rounded-lg space-y-2">
              <div className="text-xs text-muted-foreground">Formula</div>
              <div className="font-mono text-xs">
                n = (Z^2 * p * (1-p)) / E^2 = ({result.z.toFixed(4)}^2 * {result.proportion.toFixed(2)} * {(1 - result.proportion).toFixed(2)}) / {result.margin.toFixed(4)}^2 = {result.infiniteSampleSize}
              </div>
              {result.hasFiniteCorrection && (
                <div className="font-mono text-xs">
                  With finite population correction: n_adj = n / (1 + (n-1)/N) = {result.sampleSize}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <CopyButton
                value={`Required Sample Size: ${result.sampleSize}\nConfidence: ${(confidence * 100).toFixed(0)}%\nMargin of Error: ${(result.margin * 100).toFixed(1)}%\nZ-score: ${result.z.toFixed(4)}${result.hasFiniteCorrection ? `\nPopulation: ${result.population}` : ""}`}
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
