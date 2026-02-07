"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Variable } from "lucide-react";
import * as math from "mathjs";

type Mode = "quadratic" | "linear-system" | "expression";

export default function EquationSolver() {
  const [mode, setMode] = useState<Mode>("quadratic");
  const [a, setA] = useState("1");
  const [b, setB] = useState("-5");
  const [c, setC] = useState("6");
  const [systemInput, setSystemInput] = useState("2x + 3y = 7\n4x - y = 2");
  const [exprInput, setExprInput] = useState("x^2 - 4 = 0");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function solveQuadratic() {
    try {
      const an = Number(a), bn = Number(b), cn = Number(c);
      if (an === 0) { setError("'a' cannot be zero for quadratic"); return; }
      const disc = bn * bn - 4 * an * cn;
      let res: string;
      if (disc > 0) {
        const x1 = (-bn + Math.sqrt(disc)) / (2 * an);
        const x2 = (-bn - Math.sqrt(disc)) / (2 * an);
        res = `Discriminant: ${disc}\nx1 = ${x1}\nx2 = ${x2}`;
      } else if (disc === 0) {
        const x = -bn / (2 * an);
        res = `Discriminant: 0 (double root)\nx = ${x}`;
      } else {
        const real = -bn / (2 * an);
        const imag = Math.sqrt(-disc) / (2 * an);
        res = `Discriminant: ${disc} (complex roots)\nx1 = ${real} + ${imag}i\nx2 = ${real} - ${imag}i`;
      }
      setResult(res);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }

  function solveLinearSystem() {
    try {
      const lines = systemInput.trim().split("\n").filter((l) => l.trim());
      const vars = new Set<string>();
      const parsed: { coeffs: Map<string, number>; constant: number }[] = [];

      for (const line of lines) {
        const [lhs, rhs] = line.split("=").map((s) => s.trim());
        if (!rhs) throw new Error("Each equation must have '='");
        const constant = Number(rhs);
        const coeffs = new Map<string, number>();
        const termRegex = /([+-]?\s*\d*\.?\d*)\s*([a-zA-Z])/g;
        let m;
        while ((m = termRegex.exec(lhs)) !== null) {
          const coefStr = m[1].replace(/\s/g, "") || "1";
          const coef = coefStr === "+" || coefStr === "" ? 1 : coefStr === "-" ? -1 : Number(coefStr);
          const v = m[2];
          vars.add(v);
          coeffs.set(v, (coeffs.get(v) || 0) + coef);
        }
        parsed.push({ coeffs, constant });
      }

      const varList = [...vars].sort();
      const matrix = parsed.map((p) => varList.map((v) => p.coeffs.get(v) || 0));
      const constants = parsed.map((p) => p.constant);
      const solution = math.lusolve(matrix, constants) as number[][];
      const res = varList.map((v, i) => `${v} = ${math.format(solution[i][0], { precision: 8 })}`).join("\n");
      setResult(res);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error solving system");
    }
  }

  function solveExpression() {
    try {
      const expr = exprInput.replace(/=\s*0\s*$/, "").trim();
      const node = math.parse(expr);
      const vars = new Set<string>();
      node.traverse((n) => { if (n.type === "SymbolNode" && !(n as math.SymbolNode).name.match(/^(pi|e|i|sqrt|sin|cos|tan|log|ln|abs)$/)) vars.add((n as math.SymbolNode).name); });
      if (vars.size !== 1) {
        setError("Expression must contain exactly one variable");
        return;
      }
      const v = [...vars][0];
      const f = math.compile(expr);
      const roots: number[] = [];
      for (let x = -100; x <= 100; x += 0.01) {
        const y1 = f.evaluate({ [v]: x });
        const y2 = f.evaluate({ [v]: x + 0.01 });
        if ((y1 >= 0 && y2 <= 0) || (y1 <= 0 && y2 >= 0)) {
          let lo = x, hi = x + 0.01;
          for (let i = 0; i < 50; i++) {
            const mid = (lo + hi) / 2;
            if (f.evaluate({ [v]: mid }) * f.evaluate({ [v]: lo }) <= 0) hi = mid;
            else lo = mid;
          }
          const root = Math.round((lo + hi) / 2 * 1e10) / 1e10;
          if (!roots.some((r) => Math.abs(r - root) < 1e-6)) roots.push(root);
        }
      }
      if (roots.length === 0) {
        setResult("No real roots found in range [-100, 100]");
      } else {
        setResult(roots.map((r, i) => `${v}${roots.length > 1 ? (i + 1) : ""} = ${r}`).join("\n"));
      }
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }

  const modes: { id: Mode; label: string }[] = [
    { id: "quadratic", label: "Quadratic" },
    { id: "linear-system", label: "Linear System" },
    { id: "expression", label: "Expression" },
  ];

  return (
    <ToolShell title="Equation Solver" description="Solve quadratic equations, linear systems, and find roots of expressions" icon={<Variable className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          {modes.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setResult(""); setError(""); }} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${mode === m.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {m.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Input">
        {mode === "quadratic" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground font-mono">ax² + bx + c = 0</p>
            <div className="flex gap-3 items-center">
              {[
                { label: "a", val: a, set: setA },
                { label: "b", val: b, set: setB },
                { label: "c", val: c, set: setC },
              ].map(({ label, val, set }) => (
                <div key={label} className="flex items-center gap-1">
                  <span className="font-mono text-sm text-muted-foreground">{label} =</span>
                  <input className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500" value={val} onChange={(e) => set(e.target.value)} />
                </div>
              ))}
            </div>
            <button onClick={solveQuadratic} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors">Solve</button>
          </div>
        )}
        {mode === "linear-system" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Enter equations, one per line (e.g. 2x + 3y = 7)</p>
            <textarea
              className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
              value={systemInput}
              onChange={(e) => setSystemInput(e.target.value)}
            />
            <button onClick={solveLinearSystem} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors">Solve</button>
          </div>
        )}
        {mode === "expression" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Enter expression = 0 (e.g. x^2 - 4 = 0)</p>
            <input
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={exprInput}
              onChange={(e) => setExprInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") solveExpression(); }}
            />
            <button onClick={solveExpression} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors">Solve</button>
          </div>
        )}
      </ToolCard>

      {(result || error) && (
        <ToolCard title="Solution">
          {error ? (
            <p className="text-red-400 font-mono text-sm">{error}</p>
          ) : (
            <div className="flex items-start justify-between">
              <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap">{result}</pre>
              <CopyButton value={result} />
            </div>
          )}
        </ToolCard>
      )}
    </ToolShell>
  );
}
