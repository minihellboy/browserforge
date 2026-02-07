"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as math from "mathjs";

type Mode = "derivative" | "integral";

export default function CalculusCalculator() {
  const [mode, setMode] = useState<Mode>("derivative");
  const [expression, setExpression] = useState("x^3 + 2*x^2 - 5*x + 3");
  const [variable, setVariable] = useState("x");
  const [lowerBound, setLowerBound] = useState("0");
  const [upperBound, setUpperBound] = useState("1");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function computeDerivative() {
    try {
      const derivative = math.derivative(expression, variable);
      const simplified = math.simplify(derivative).toString();
      setResult(simplified);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error computing derivative");
      setResult("");
    }
  }

  function computeIntegral() {
    try {
      const f = math.compile(expression);
      const a = Number(lowerBound);
      const b = Number(upperBound);
      if (isNaN(a) || isNaN(b)) throw new Error("Bounds must be numbers");

      // Simpson's rule with n intervals
      const n = 10000;
      const h = (b - a) / n;
      let sum = f.evaluate({ [variable]: a }) + f.evaluate({ [variable]: b });
      for (let i = 1; i < n; i++) {
        const xi = a + i * h;
        const coeff = i % 2 === 0 ? 2 : 4;
        sum += coeff * f.evaluate({ [variable]: xi });
      }
      const integral = (h / 3) * sum;
      const rounded = Math.round(integral * 1e10) / 1e10;
      setResult(`Numerical integral from ${a} to ${b}: ${rounded}`);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error computing integral");
      setResult("");
    }
  }

  function computeHigherDerivatives() {
    try {
      const results: string[] = [];
      let current = expression;
      for (let i = 1; i <= 4; i++) {
        const d = math.derivative(current, variable);
        const s = math.simplify(d).toString();
        results.push(`f${"'".repeat(i)}(${variable}) = ${s}`);
        current = s;
      }
      return results;
    } catch {
      return [];
    }
  }

  const higherDerivatives = mode === "derivative" && result ? computeHigherDerivatives() : [];

  return (
    <ToolShell title="Calculus Calculator" description="Compute symbolic derivatives and numerical integrals of mathematical expressions" icon={<TrendingUp className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <button onClick={() => { setMode("derivative"); setResult(""); setError(""); }} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${mode === "derivative" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Derivative</button>
          <button onClick={() => { setMode("integral"); setResult(""); setError(""); }} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${mode === "integral" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Integral (Numerical)</button>
        </div>
      </ToolCard>

      <ToolCard title="Expression">
        <div className="space-y-3">
          <div className="flex gap-3 items-center">
            <span className="text-sm text-muted-foreground font-mono">f({variable}) =</span>
            <input
              className="flex-1 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="e.g., x^3 + 2*x^2 - 5*x + 3"
            />
          </div>
          <div className="flex gap-3 items-center flex-wrap">
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">Variable:</span>
              <input className="w-12 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500" value={variable} onChange={(e) => setVariable(e.target.value)} />
            </div>
            {mode === "integral" && (
              <>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">From:</span>
                  <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500" value={lowerBound} onChange={(e) => setLowerBound(e.target.value)} />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">To:</span>
                  <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500" value={upperBound} onChange={(e) => setUpperBound(e.target.value)} />
                </div>
              </>
            )}
          </div>
          <button
            onClick={mode === "derivative" ? computeDerivative : computeIntegral}
            className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors"
          >
            {mode === "derivative" ? "Differentiate" : "Integrate"}
          </button>
        </div>
      </ToolCard>

      {(result || error) && (
        <ToolCard title="Result">
          {error ? (
            <p className="text-red-400 font-mono text-sm">{error}</p>
          ) : (
            <div className="flex items-start justify-between">
              <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap break-all">{result}</pre>
              <CopyButton value={result} />
            </div>
          )}
        </ToolCard>
      )}

      {higherDerivatives.length > 0 && (
        <ToolCard title="Higher Derivatives">
          <div className="space-y-1">
            {higherDerivatives.map((d, i) => (
              <div key={i} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                <span className="font-mono text-sm text-muted-foreground">{d}</span>
                <CopyButton value={d.split(" = ")[1]} />
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
