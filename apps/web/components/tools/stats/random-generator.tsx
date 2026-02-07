"use client";

import { useState, useCallback } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";
import seedrandom from "seedrandom";

type DistType = "uniform" | "normal" | "exponential" | "poisson" | "binomial";

const DISTS: { value: DistType; label: string }[] = [
  { value: "uniform", label: "Uniform" },
  { value: "normal", label: "Normal" },
  { value: "exponential", label: "Exponential" },
  { value: "poisson", label: "Poisson" },
  { value: "binomial", label: "Binomial" },
];

export default function RandomGenerator() {
  const [dist, setDist] = useState<DistType>("uniform");
  const [count, setCount] = useState("20");
  const [seed, setSeed] = useState("");
  const [results, setResults] = useState<number[]>([]);

  // Uniform
  const [uMin, setUMin] = useState("0");
  const [uMax, setUMax] = useState("1");
  // Normal
  const [nMean, setNMean] = useState("0");
  const [nStd, setNStd] = useState("1");
  // Exponential
  const [eRate, setERate] = useState("1");
  // Poisson
  const [pLambda, setPLambda] = useState("5");
  // Binomial
  const [bN, setBN] = useState("10");
  const [bP, setBP] = useState("0.5");

  const generate = useCallback(() => {
    const n = parseInt(count);
    if (isNaN(n) || n < 1 || n > 10000) return;

    const rng = seed ? seedrandom(seed) : seedrandom();
    const nums: number[] = [];

    for (let i = 0; i < n; i++) {
      const u = rng();
      switch (dist) {
        case "uniform": {
          const lo = parseFloat(uMin);
          const hi = parseFloat(uMax);
          if (isNaN(lo) || isNaN(hi)) return;
          nums.push(lo + u * (hi - lo));
          break;
        }
        case "normal": {
          const mu = parseFloat(nMean);
          const sigma = parseFloat(nStd);
          if (isNaN(mu) || isNaN(sigma) || sigma <= 0) return;
          nums.push(jStat.normal.inv(Math.max(1e-10, Math.min(1 - 1e-10, u)), mu, sigma));
          break;
        }
        case "exponential": {
          const rate = parseFloat(eRate);
          if (isNaN(rate) || rate <= 0) return;
          nums.push(-Math.log(1 - u) / rate);
          break;
        }
        case "poisson": {
          const lambda = parseFloat(pLambda);
          if (isNaN(lambda) || lambda <= 0) return;
          let L = Math.exp(-lambda);
          let k = 0;
          let p = 1;
          const rng2 = seed ? seedrandom(seed + "_" + i) : seedrandom();
          do {
            k++;
            p *= rng2();
          } while (p > L);
          nums.push(k - 1);
          break;
        }
        case "binomial": {
          const nn = parseInt(bN);
          const pp = parseFloat(bP);
          if (isNaN(nn) || isNaN(pp) || nn < 1 || pp < 0 || pp > 1) return;
          let successes = 0;
          const rng2 = seed ? seedrandom(seed + "_bin_" + i) : seedrandom();
          for (let j = 0; j < nn; j++) {
            if (rng2() < pp) successes++;
          }
          nums.push(successes);
          break;
        }
      }
    }

    setResults(nums);
  }, [dist, count, seed, uMin, uMax, nMean, nStd, eRate, pLambda, bN, bP]);

  const outputText = results.map((n) => n.toPrecision(8)).join("\n");

  return (
    <ToolShell
      title="Random Number Generator"
      description="Generate random numbers from various statistical distributions with optional seed"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Distribution">
        <div className="flex flex-wrap gap-2">
          {DISTS.map((d) => (
            <button
              key={d.value}
              onClick={() => { setDist(d.value); setResults([]); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                dist === d.value ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Parameters">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dist === "uniform" && (
            <>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Min</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={uMin} onChange={(e) => setUMin(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Max</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={uMax} onChange={(e) => setUMax(e.target.value)} />
              </div>
            </>
          )}
          {dist === "normal" && (
            <>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Mean</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={nMean} onChange={(e) => setNMean(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Std Dev</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={nStd} onChange={(e) => setNStd(e.target.value)} />
              </div>
            </>
          )}
          {dist === "exponential" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Rate (lambda)</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={eRate} onChange={(e) => setERate(e.target.value)} />
            </div>
          )}
          {dist === "poisson" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Lambda</label>
              <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={pLambda} onChange={(e) => setPLambda(e.target.value)} />
            </div>
          )}
          {dist === "binomial" && (
            <>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Trials (n)</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={bN} onChange={(e) => setBN(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground">Probability (p)</label>
                <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={bP} onChange={(e) => setBP(e.target.value)} step="0.01" min="0" max="1" />
              </div>
            </>
          )}
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Count</label>
            <input type="number" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={count} onChange={(e) => setCount(e.target.value)} min="1" max="10000" />
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Seed (optional)</label>
            <input type="text" className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Leave empty for random" />
          </div>
        </div>
        <button
          onClick={generate}
          className="mt-4 bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors"
        >
          Generate
        </button>
      </ToolCard>

      {results.length > 0 && (
        <ToolCard title={`Results (${results.length} values)`}>
          <div className="flex justify-end mb-2">
            <CopyButton value={outputText} label="Copy All" variant="outline" size="sm" />
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            <textarea
              readOnly
              className="w-full min-h-[200px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none"
              value={outputText}
            />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
