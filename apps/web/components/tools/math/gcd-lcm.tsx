"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Plus, Minus, Sigma } from "lucide-react";

function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b > 0n) { [a, b] = [b, a % b]; }
  return a;
}

function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const absA = a < 0n ? -a : a;
  const absB = b < 0n ? -b : b;
  return (absA / gcd(absA, absB)) * absB;
}

function gcdSteps(a: bigint, b: bigint): string[] {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  const steps: string[] = [];
  while (b > 0n) {
    const q = a / b;
    const r = a % b;
    steps.push(`${a} = ${q} x ${b} + ${r}`);
    [a, b] = [b, r];
  }
  steps.push(`GCD = ${a}`);
  return steps;
}

export default function GcdLcm() {
  const [numbers, setNumbers] = useState<string[]>(["12", "18"]);

  const addNumber = () => setNumbers([...numbers, ""]);
  const removeNumber = (i: number) => {
    if (numbers.length <= 2) return;
    setNumbers(numbers.filter((_, idx) => idx !== i));
  };

  const parsed = numbers.map((n) => {
    try { return BigInt(n || "0"); } catch { return null; }
  });
  const allValid = parsed.every((p) => p !== null) && parsed.length >= 2;

  const computedGcd = allValid ? (parsed as bigint[]).reduce((acc, n) => gcd(acc, n)) : null;
  const computedLcm = allValid ? (parsed as bigint[]).reduce((acc, n) => lcm(acc, n)) : null;
  const steps = allValid && parsed.length === 2 ? gcdSteps(parsed[0]!, parsed[1]!) : null;

  return (
    <ToolShell title="GCD & LCM Calculator" description="Calculate Greatest Common Divisor and Least Common Multiple for multiple numbers using Euclidean algorithm" icon={<Sigma className="h-6 w-6" />}>
      <ToolCard title="Numbers">
        <div className="space-y-2">
          {numbers.map((n, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={n}
                onChange={(e) => {
                  const copy = [...numbers];
                  copy[i] = e.target.value;
                  setNumbers(copy);
                }}
                placeholder={`Number ${i + 1}`}
              />
              {numbers.length > 2 && (
                <button onClick={() => removeNumber(i)} className="p-1.5 rounded bg-secondary hover:bg-secondary/80 text-muted-foreground">
                  <Minus className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          <button onClick={addNumber} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <Plus className="h-4 w-4" /> Add number
          </button>
        </div>
      </ToolCard>

      {allValid && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ToolCard title="GCD (Greatest Common Divisor)">
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xl text-green-400">{computedGcd!.toString()}</span>
              <CopyButton value={computedGcd!.toString()} />
            </div>
          </ToolCard>
          <ToolCard title="LCM (Least Common Multiple)">
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xl text-green-400">{computedLcm!.toString()}</span>
              <CopyButton value={computedLcm!.toString()} />
            </div>
          </ToolCard>
        </div>
      )}

      {steps && (
        <ToolCard title="Euclidean Algorithm Steps">
          <div className="space-y-1">
            {steps.map((s, i) => (
              <div key={i} className="font-mono text-sm text-muted-foreground">
                {i === steps.length - 1 ? <span className="text-green-400 font-semibold">{s}</span> : s}
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
