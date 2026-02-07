"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";

type CIType = "mean" | "proportion" | "diff-means";

const CONFIDENCE_LEVELS = [
  { label: "90%", value: 0.9 },
  { label: "95%", value: 0.95 },
  { label: "99%", value: 0.99 },
];

export default function ConfidenceInterval() {
  const [ciType, setCIType] = useState<CIType>("mean");
  const [confidence, setConfidence] = useState(0.95);

  // Mean CI inputs
  const [sampleMean, setSampleMean] = useState("50");
  const [sampleSD, setSampleSD] = useState("10");
  const [sampleN, setSampleN] = useState("30");

  // Proportion CI inputs
  const [pHat, setPHat] = useState("0.5");
  const [propN, setPropN] = useState("100");

  // Diff means inputs
  const [mean1, setMean1] = useState("50");
  const [sd1, setSd1] = useState("10");
  const [n1, setN1] = useState("30");
  const [mean2, setMean2] = useState("45");
  const [sd2, setSd2] = useState("12");
  const [n2, setN2] = useState("35");

  const result = useMemo(() => {
    const alpha = 1 - confidence;

    if (ciType === "mean") {
      const xbar = parseFloat(sampleMean);
      const s = parseFloat(sampleSD);
      const n = parseInt(sampleN);
      if (isNaN(xbar) || isNaN(s) || isNaN(n) || n < 2 || s <= 0) return null;
      const se = s / Math.sqrt(n);
      const tCrit = jStat.studentt.inv(1 - alpha / 2, n - 1);
      const margin = tCrit * se;
      return {
        label: "Mean",
        pointEstimate: xbar,
        margin,
        lower: xbar - margin,
        upper: xbar + margin,
        critValue: tCrit,
        critLabel: "t*",
        se,
        formula: `CI = x-bar +/- t*(s/sqrt(n)) = ${xbar} +/- ${tCrit.toFixed(4)} * (${s}/sqrt(${n}))`,
      };
    }

    if (ciType === "proportion") {
      const p = parseFloat(pHat);
      const n = parseInt(propN);
      if (isNaN(p) || isNaN(n) || n < 1 || p < 0 || p > 1) return null;
      const se = Math.sqrt((p * (1 - p)) / n);
      const zCrit = jStat.normal.inv(1 - alpha / 2, 0, 1);
      const margin = zCrit * se;
      return {
        label: "Proportion",
        pointEstimate: p,
        margin,
        lower: Math.max(0, p - margin),
        upper: Math.min(1, p + margin),
        critValue: zCrit,
        critLabel: "z*",
        se,
        formula: `CI = p-hat +/- z*sqrt(p(1-p)/n) = ${p} +/- ${zCrit.toFixed(4)} * sqrt(${p}*${(1 - p).toFixed(4)}/${n})`,
      };
    }

    if (ciType === "diff-means") {
      const m1 = parseFloat(mean1);
      const s1 = parseFloat(sd1);
      const nn1 = parseInt(n1);
      const m2 = parseFloat(mean2);
      const s2 = parseFloat(sd2);
      const nn2 = parseInt(n2);
      if ([m1, s1, nn1, m2, s2, nn2].some(isNaN) || nn1 < 2 || nn2 < 2 || s1 <= 0 || s2 <= 0)
        return null;
      const se = Math.sqrt((s1 * s1) / nn1 + (s2 * s2) / nn2);
      const num = Math.pow((s1 * s1) / nn1 + (s2 * s2) / nn2, 2);
      const den =
        Math.pow((s1 * s1) / nn1, 2) / (nn1 - 1) +
        Math.pow((s2 * s2) / nn2, 2) / (nn2 - 1);
      const df = Math.floor(num / den);
      const tCrit = jStat.studentt.inv(1 - alpha / 2, df);
      const diff = m1 - m2;
      const margin = tCrit * se;
      return {
        label: "Difference of Means",
        pointEstimate: diff,
        margin,
        lower: diff - margin,
        upper: diff + margin,
        critValue: tCrit,
        critLabel: "t*",
        se,
        formula: `CI = (x1-x2) +/- t*(SE) = ${diff.toFixed(4)} +/- ${tCrit.toFixed(4)} * ${se.toFixed(4)}, df=${df}`,
      };
    }

    return null;
  }, [ciType, confidence, sampleMean, sampleSD, sampleN, pHat, propN, mean1, sd1, n1, mean2, sd2, n2]);

  return (
    <ToolShell
      title="Confidence Interval Calculator"
      description="Calculate confidence intervals for means, proportions, and differences of means"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Type">
        <div className="flex flex-wrap gap-2">
          {([
            { value: "mean" as CIType, label: "Mean" },
            { value: "proportion" as CIType, label: "Proportion" },
            { value: "diff-means" as CIType, label: "Difference of Means" },
          ]).map((t) => (
            <button
              key={t.value}
              onClick={() => setCIType(t.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                ciType === t.value ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Confidence Level">
        <div className="flex gap-2">
          {CONFIDENCE_LEVELS.map((cl) => (
            <button
              key={cl.value}
              onClick={() => setConfidence(cl.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                confidence === cl.value ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {cl.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Parameters">
        {ciType === "mean" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample Mean</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={sampleMean} onChange={(e) => setSampleMean(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample Std Dev</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={sampleSD} onChange={(e) => setSampleSD(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample Size (n)</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={sampleN} onChange={(e) => setSampleN(e.target.value)} />
            </div>
          </div>
        )}
        {ciType === "proportion" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample Proportion (p-hat)</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={pHat} onChange={(e) => setPHat(e.target.value)} step="0.01" min="0" max="1" />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample Size (n)</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={propN} onChange={(e) => setPropN(e.target.value)} />
            </div>
          </div>
        )}
        {ciType === "diff-means" && (
          <div className="space-y-4">
            <div className="text-sm font-medium text-muted-foreground">Sample 1</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Mean 1</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={mean1} onChange={(e) => setMean1(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Std Dev 1</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={sd1} onChange={(e) => setSd1(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">n1</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n1} onChange={(e) => setN1(e.target.value)} />
              </div>
            </div>
            <div className="text-sm font-medium text-muted-foreground">Sample 2</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Mean 2</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={mean2} onChange={(e) => setMean2(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Std Dev 2</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={sd2} onChange={(e) => setSd2(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">n2</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n2} onChange={(e) => setN2(e.target.value)} />
              </div>
            </div>
          </div>
        )}
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.pointEstimate.toFixed(6)}</div>
                <div className="text-xs text-muted-foreground">Point Estimate</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.margin.toFixed(6)}</div>
                <div className="text-xs text-muted-foreground">Margin of Error</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.critValue.toFixed(4)}</div>
                <div className="text-xs text-muted-foreground">{result.critLabel}</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">{result.se.toFixed(6)}</div>
                <div className="text-xs text-muted-foreground">Std Error</div>
              </div>
            </div>

            <div className="p-4 glass rounded-lg text-center">
              <div className="text-sm text-muted-foreground mb-1">
                {(confidence * 100).toFixed(0)}% Confidence Interval
              </div>
              <div className="text-xl font-bold font-mono text-green-400">
                [{result.lower.toFixed(6)}, {result.upper.toFixed(6)}]
              </div>
            </div>

            <div className="p-3 glass rounded-lg">
              <div className="text-xs text-muted-foreground mb-1">Formula</div>
              <div className="font-mono text-xs break-all">{result.formula}</div>
            </div>

            <div className="flex justify-end">
              <CopyButton
                value={`${(confidence * 100).toFixed(0)}% CI: [${result.lower.toFixed(6)}, ${result.upper.toFixed(6)}]\nMargin of Error: ${result.margin.toFixed(6)}\n${result.critLabel}: ${result.critValue.toFixed(4)}`}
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
