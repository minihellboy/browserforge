"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ListOrdered } from "lucide-react";

interface SequenceResult {
  type: string;
  formula: string;
  nextTerms: number[];
}

function analyzeSequence(nums: number[]): SequenceResult[] {
  if (nums.length < 2) return [];
  const results: SequenceResult[] = [];

  // Check arithmetic
  const diffs = nums.slice(1).map((n, i) => n - nums[i]);
  if (diffs.every((d) => Math.abs(d - diffs[0]) < 1e-10)) {
    const d = diffs[0];
    const a = nums[0];
    const next = Array.from({ length: 5 }, (_, i) => a + (nums.length + i) * d);
    results.push({
      type: "Arithmetic",
      formula: `a(n) = ${a} + ${d} * (n-1)  [d = ${d}]`,
      nextTerms: next,
    });
  }

  // Check geometric
  if (nums.every((n) => n !== 0)) {
    const ratios = nums.slice(1).map((n, i) => n / nums[i]);
    if (ratios.every((r) => Math.abs(r - ratios[0]) < 1e-10)) {
      const r = ratios[0];
      const a = nums[0];
      const next: number[] = [];
      let last = nums[nums.length - 1];
      for (let i = 0; i < 5; i++) {
        last *= r;
        next.push(Math.round(last * 1e10) / 1e10);
      }
      results.push({
        type: "Geometric",
        formula: `a(n) = ${a} * ${r}^(n-1)  [r = ${r}]`,
        nextTerms: next,
      });
    }
  }

  // Check Fibonacci-like
  if (nums.length >= 3) {
    let isFib = true;
    for (let i = 2; i < nums.length; i++) {
      if (Math.abs(nums[i] - (nums[i - 1] + nums[i - 2])) > 1e-10) {
        isFib = false;
        break;
      }
    }
    if (isFib) {
      const next: number[] = [];
      const extended = [...nums];
      for (let i = 0; i < 5; i++) {
        const n = extended[extended.length - 1] + extended[extended.length - 2];
        extended.push(n);
        next.push(n);
      }
      results.push({
        type: "Fibonacci-like",
        formula: `a(n) = a(n-1) + a(n-2)  [starts ${nums[0]}, ${nums[1]}]`,
        nextTerms: next,
      });
    }
  }

  // Check quadratic: second differences constant
  if (nums.length >= 3) {
    const d1 = nums.slice(1).map((n, i) => n - nums[i]);
    const d2 = d1.slice(1).map((n, i) => n - d1[i]);
    if (d2.length > 0 && d2.every((d) => Math.abs(d - d2[0]) < 1e-10)) {
      const c = d2[0] / 2;
      const b = d1[0] - c;
      const a = nums[0];
      const next = Array.from({ length: 5 }, (_, i) => {
        const n = nums.length + i + 1;
        return a + b * (n - 1) + c * (n - 1) * (n - 2);
      });
      results.push({
        type: "Quadratic",
        formula: `Second difference constant = ${d2[0]}`,
        nextTerms: next,
      });
    }
  }

  // Check powers
  const checkPower = (base: number) => {
    const match = nums.every((n, i) => Math.abs(n - Math.pow(base, i + 1)) < 1e-6);
    if (match) {
      const next = Array.from({ length: 5 }, (_, i) => Math.pow(base, nums.length + i + 1));
      results.push({
        type: `Powers of ${base}`,
        formula: `a(n) = ${base}^n`,
        nextTerms: next,
      });
    }
  };
  [2, 3, 10].forEach(checkPower);

  if (results.length === 0) {
    // Fallback: extend by last difference
    const d = nums[nums.length - 1] - nums[nums.length - 2];
    const next = Array.from({ length: 5 }, (_, i) => nums[nums.length - 1] + d * (i + 1));
    results.push({
      type: "Linear extrapolation (fallback)",
      formula: `Constant difference = ${d}`,
      nextTerms: next,
    });
  }

  return results;
}

export default function SequenceAnalyzer() {
  const [input, setInput] = useState("2, 4, 6, 8, 10");

  const nums = useMemo(() => {
    return input
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => !isNaN(n));
  }, [input]);

  const results = useMemo(() => analyzeSequence(nums), [nums]);

  return (
    <ToolShell title="Sequence Analyzer" description="Detect patterns in number sequences: arithmetic, geometric, Fibonacci-like, quadratic, powers" icon={<ListOrdered className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea
          className="w-full min-h-[80px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter comma-separated numbers: 1, 1, 2, 3, 5, 8"
        />
        {nums.length > 0 && (
          <p className="text-xs text-muted-foreground mt-1">Parsed {nums.length} numbers: {nums.join(", ")}</p>
        )}
      </ToolCard>

      {results.map((r, i) => (
        <ToolCard key={i} title={r.type}>
          <p className="font-mono text-sm text-muted-foreground mb-2">{r.formula}</p>
          <div>
            <span className="text-xs text-muted-foreground">Next 5 terms:</span>
            <div className="flex items-center justify-between mt-1">
              <div className="flex flex-wrap gap-2">
                {r.nextTerms.map((t, j) => (
                  <span key={j} className="bg-secondary/50 rounded px-2 py-0.5 font-mono text-sm text-green-400">{t}</span>
                ))}
              </div>
              <CopyButton value={r.nextTerms.join(", ")} />
            </div>
          </div>
        </ToolCard>
      ))}

      {nums.length < 2 && (
        <ToolCard>
          <p className="text-muted-foreground text-sm">Enter at least 2 numbers to analyze the sequence.</p>
        </ToolCard>
      )}
    </ToolShell>
  );
}
