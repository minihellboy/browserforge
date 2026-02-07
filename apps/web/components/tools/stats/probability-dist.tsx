"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";

type Distribution = "normal" | "binomial" | "poisson" | "exponential" | "chisquare" | "t";
type Mode = "pdf" | "cdf" | "inv";

const DISTRIBUTIONS: { value: Distribution; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "binomial", label: "Binomial" },
  { value: "poisson", label: "Poisson" },
  { value: "exponential", label: "Exponential" },
  { value: "chisquare", label: "Chi-Squared" },
  { value: "t", label: "t-Distribution" },
];

function paramFields(dist: Distribution) {
  switch (dist) {
    case "normal":
      return [
        { key: "mean", label: "Mean (mu)", default: 0 },
        { key: "std", label: "Std Dev (sigma)", default: 1 },
      ];
    case "binomial":
      return [
        { key: "n", label: "Trials (n)", default: 10 },
        { key: "p", label: "Probability (p)", default: 0.5 },
      ];
    case "poisson":
      return [{ key: "lambda", label: "Lambda", default: 5 }];
    case "exponential":
      return [{ key: "rate", label: "Rate (lambda)", default: 1 }];
    case "chisquare":
      return [{ key: "df", label: "Degrees of Freedom", default: 5 }];
    case "t":
      return [{ key: "df", label: "Degrees of Freedom", default: 10 }];
  }
}

function calculate(
  dist: Distribution,
  mode: Mode,
  x: number,
  params: Record<string, number>
): number | null {
  try {
    switch (dist) {
      case "normal": {
        const { mean, std } = params;
        if (mode === "pdf") return jStat.normal.pdf(x, mean, std);
        if (mode === "cdf") return jStat.normal.cdf(x, mean, std);
        return jStat.normal.inv(x, mean, std);
      }
      case "binomial": {
        const { n, p } = params;
        if (mode === "pdf") return jStat.binomial.pdf(x, n, p);
        if (mode === "cdf") return jStat.binomial.cdf(x, n, p);
        return null;
      }
      case "poisson": {
        const { lambda } = params;
        if (mode === "pdf") return jStat.poisson.pdf(x, lambda);
        if (mode === "cdf") return jStat.poisson.cdf(x, lambda);
        return null;
      }
      case "exponential": {
        const { rate } = params;
        if (mode === "pdf") return jStat.exponential.pdf(x, rate);
        if (mode === "cdf") return jStat.exponential.cdf(x, rate);
        return jStat.exponential.inv(x, rate);
      }
      case "chisquare": {
        const { df } = params;
        if (mode === "pdf") return jStat.chisquare.pdf(x, df);
        if (mode === "cdf") return jStat.chisquare.cdf(x, df);
        return jStat.chisquare.inv(x, df);
      }
      case "t": {
        const { df } = params;
        if (mode === "pdf") return jStat.studentt.pdf(x, df);
        if (mode === "cdf") return jStat.studentt.cdf(x, df);
        return jStat.studentt.inv(x, df);
      }
    }
  } catch {
    return null;
  }
}

export default function ProbabilityDist() {
  const [dist, setDist] = useState<Distribution>("normal");
  const [mode, setMode] = useState<Mode>("pdf");
  const [xStr, setXStr] = useState("0");
  const [params, setParams] = useState<Record<string, number>>({ mean: 0, std: 1 });

  const fields = paramFields(dist);
  const x = parseFloat(xStr);

  const result = useMemo(() => {
    if (isNaN(x)) return null;
    return calculate(dist, mode, x, params);
  }, [dist, mode, x, params]);

  function handleDistChange(d: Distribution) {
    setDist(d);
    const defaults: Record<string, number> = {};
    paramFields(d).forEach((f) => (defaults[f.key] = f.default));
    setParams(defaults);
    setXStr("0");
  }

  return (
    <ToolShell
      title="Probability Distributions"
      description="Calculate PDF, CDF, and inverse CDF for common probability distributions"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Distribution">
        <div className="flex flex-wrap gap-2">
          {DISTRIBUTIONS.map((d) => (
            <button
              key={d.value}
              onClick={() => handleDistChange(d.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                dist === d.value
                  ? "bg-green-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Parameters">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1">
              <label className="text-sm text-muted-foreground">{f.label}</label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={params[f.key] ?? f.default}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!isNaN(v)) setParams((p) => ({ ...p, [f.key]: v }));
                }}
              />
            </div>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Calculate">
        <div className="flex flex-wrap gap-2 mb-4">
          {(["pdf", "cdf", "inv"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                mode === m
                  ? "bg-green-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {m === "pdf" ? "PDF" : m === "cdf" ? "CDF" : "Inverse CDF"}
            </button>
          ))}
        </div>
        <div className="space-y-1">
          <label className="text-sm text-muted-foreground">
            {mode === "inv" ? "Probability (0-1)" : "Value (x)"}
          </label>
          <input
            type="number"
            className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
            value={xStr}
            onChange={(e) => setXStr(e.target.value)}
            step="any"
          />
        </div>
      </ToolCard>

      {result !== null && (
        <ToolCard title="Result">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold font-mono text-green-400">
                {result.toPrecision(10)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {mode === "pdf" && `f(${x}) for ${dist} distribution`}
                {mode === "cdf" && `P(X <= ${x}) for ${dist} distribution`}
                {mode === "inv" && `x such that P(X <= x) = ${x} for ${dist} distribution`}
              </div>
            </div>
            <CopyButton value={result.toPrecision(10)} />
          </div>
        </ToolCard>
      )}

      {result === null && !isNaN(x) && (
        <ToolCard title="Result">
          <div className="text-sm text-muted-foreground">
            Inverse CDF is not available for this distribution.
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
