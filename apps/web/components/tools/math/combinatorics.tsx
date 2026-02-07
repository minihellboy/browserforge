"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Layers } from "lucide-react";

function factorial(n: bigint): bigint {
  if (n <= 1n) return 1n;
  let r = 1n;
  for (let i = 2n; i <= n; i++) r *= i;
  return r;
}

function permutations(n: bigint, r: bigint): bigint {
  if (r > n) return 0n;
  let result = 1n;
  for (let i = n; i > n - r; i--) result *= i;
  return result;
}

function combinations(n: bigint, r: bigint): bigint {
  if (r > n) return 0n;
  if (r > n - r) r = n - r;
  let num = 1n, den = 1n;
  for (let i = 0n; i < r; i++) {
    num *= (n - i);
    den *= (i + 1n);
  }
  return num / den;
}

type Tab = "factorial" | "permutation" | "combination" | "pascal";

export default function Combinatorics() {
  const [tab, setTab] = useState<Tab>("factorial");
  const [n, setN] = useState("10");
  const [r, setR] = useState("3");
  const [pascalRows, setPascalRows] = useState("8");

  const factResult = useMemo(() => {
    try { return factorial(BigInt(n)).toString(); } catch { return "Invalid"; }
  }, [n]);

  const permResult = useMemo(() => {
    try { return permutations(BigInt(n), BigInt(r)).toString(); } catch { return "Invalid"; }
  }, [n, r]);

  const combResult = useMemo(() => {
    try { return combinations(BigInt(n), BigInt(r)).toString(); } catch { return "Invalid"; }
  }, [n, r]);

  const pascal = useMemo(() => {
    const rows = Math.min(Number(pascalRows) || 0, 20);
    const tri: bigint[][] = [];
    for (let i = 0; i < rows; i++) {
      const row: bigint[] = [];
      for (let j = 0; j <= i; j++) {
        row.push(combinations(BigInt(i), BigInt(j)));
      }
      tri.push(row);
    }
    return tri;
  }, [pascalRows]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "factorial", label: "Factorial" },
    { id: "permutation", label: "Permutation" },
    { id: "combination", label: "Combination" },
    { id: "pascal", label: "Pascal's Triangle" },
  ];

  return (
    <ToolShell title="Combinatorics Calculator" description="Calculate factorials, permutations, combinations, and generate Pascal's triangle" icon={<Layers className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${tab === t.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </ToolCard>

      {tab === "factorial" && (
        <>
          <ToolCard title="Input">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">n =</span>
              <input className="w-28 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n} onChange={(e) => setN(e.target.value)} />
            </div>
          </ToolCard>
          <ToolCard title="n!">
            <div className="flex items-center justify-between">
              <pre className="font-mono text-sm text-green-400 break-all">{factResult}</pre>
              <CopyButton value={factResult} />
            </div>
          </ToolCard>
        </>
      )}

      {tab === "permutation" && (
        <>
          <ToolCard title="Input">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">n =</span>
                <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n} onChange={(e) => setN(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">r =</span>
                <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={r} onChange={(e) => setR(e.target.value)} />
              </div>
            </div>
          </ToolCard>
          <ToolCard title="P(n,r)">
            <div className="flex items-center justify-between">
              <pre className="font-mono text-sm text-green-400 break-all">{permResult}</pre>
              <CopyButton value={permResult} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">P({n},{r}) = {n}! / ({n}-{r})!</p>
          </ToolCard>
        </>
      )}

      {tab === "combination" && (
        <>
          <ToolCard title="Input">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">n =</span>
                <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n} onChange={(e) => setN(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">r =</span>
                <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={r} onChange={(e) => setR(e.target.value)} />
              </div>
            </div>
          </ToolCard>
          <ToolCard title="C(n,r)">
            <div className="flex items-center justify-between">
              <pre className="font-mono text-sm text-green-400 break-all">{combResult}</pre>
              <CopyButton value={combResult} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">C({n},{r}) = {n}! / ({r}! * ({n}-{r})!)</p>
          </ToolCard>
        </>
      )}

      {tab === "pascal" && (
        <>
          <ToolCard title="Rows">
            <div className="flex items-center gap-2">
              <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" type="number" min="1" max="20" value={pascalRows} onChange={(e) => setPascalRows(e.target.value)} />
              <span className="text-xs text-muted-foreground">(max 20)</span>
            </div>
          </ToolCard>
          <ToolCard title="Pascal's Triangle">
            <div className="space-y-1 overflow-x-auto">
              {pascal.map((row, i) => (
                <div key={i} className="flex justify-center gap-1">
                  {row.map((v, j) => (
                    <span key={j} className="bg-secondary/50 rounded px-2 py-0.5 font-mono text-xs min-w-[30px] text-center">{v.toString()}</span>
                  ))}
                </div>
              ))}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
