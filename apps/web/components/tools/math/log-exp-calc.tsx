"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Superscript } from "lucide-react";

type Mode = "log" | "ln" | "exp" | "pow" | "sci";

export default function LogExpCalc() {
  const [mode, setMode] = useState<Mode>("log");
  const [a, setA] = useState("100");
  const [b, setB] = useState("10");

  const result = useMemo(() => {
    const na = Number(a);
    const nb = Number(b);
    if (isNaN(na)) return null;

    switch (mode) {
      case "log": {
        if (na <= 0 || nb <= 0 || nb === 1) return null;
        const val = Math.log(na) / Math.log(nb);
        return { label: `log_${nb}(${na})`, value: val, extra: [
          { label: "log2", value: Math.log2(na) },
          { label: "log10", value: Math.log10(na) },
          { label: "ln", value: Math.log(na) },
        ]};
      }
      case "ln": {
        if (na <= 0) return null;
        return { label: `ln(${na})`, value: Math.log(na), extra: [
          { label: "log2", value: Math.log2(na) },
          { label: "log10", value: Math.log10(na) },
          { label: "exp(result)", value: na },
        ]};
      }
      case "exp": {
        return { label: `e^${na}`, value: Math.exp(na), extra: [
          { label: "2^x", value: Math.pow(2, na) },
          { label: "10^x", value: Math.pow(10, na) },
        ]};
      }
      case "pow": {
        if (isNaN(nb)) return null;
        return { label: `${na}^${nb}`, value: Math.pow(na, nb), extra: [
          { label: `${nb}th root of ${na}`, value: Math.pow(na, 1 / nb) },
          { label: `${na}^(1/${nb})`, value: Math.pow(na, 1 / nb) },
        ]};
      }
      case "sci": {
        const exp = Math.floor(Math.log10(Math.abs(na)));
        const mantissa = na / Math.pow(10, exp);
        const sciStr = na === 0 ? "0" : `${Math.round(mantissa * 1e10) / 1e10} x 10^${exp}`;
        return { label: "Scientific Notation", value: na, display: sciStr, extra: [
          { label: "Exponent", value: na === 0 ? 0 : exp },
          { label: "Mantissa", value: na === 0 ? 0 : Math.round(mantissa * 1e10) / 1e10 },
          { label: "E notation", value: NaN, display: na.toExponential() },
        ]};
      }
    }
  }, [a, b, mode]);

  const modes: { id: Mode; label: string }[] = [
    { id: "log", label: "Logarithm" },
    { id: "ln", label: "Natural Log" },
    { id: "exp", label: "Exponential" },
    { id: "pow", label: "Power" },
    { id: "sci", label: "Scientific Notation" },
  ];

  return (
    <ToolShell title="Log & Exponent Calculator" description="Calculate logarithms (any base), natural log, exponentials, powers, and scientific notation" icon={<Superscript className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {modes.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${mode === m.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {m.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Input">
        <div className="flex gap-4 items-center flex-wrap">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">
              {mode === "log" ? "Value" : mode === "ln" ? "Value" : mode === "exp" ? "Exponent" : mode === "pow" ? "Base" : "Number"}
            </label>
            <input
              type="number"
              className="w-36 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={a}
              onChange={(e) => setA(e.target.value)}
            />
          </div>
          {(mode === "log" || mode === "pow") && (
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">{mode === "log" ? "Base" : "Exponent"}</label>
              <input
                type="number"
                className="w-36 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={b}
                onChange={(e) => setB(e.target.value)}
              />
            </div>
          )}
        </div>
      </ToolCard>

      {result && (
        <>
          <ToolCard title={result.label}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xl text-green-400">
                {"display" in result ? result.display : (Math.round(result.value * 1e10) / 1e10).toString()}
              </span>
              <CopyButton value={"display" in result ? String(result.display) : String(Math.round(result.value * 1e10) / 1e10)} />
            </div>
          </ToolCard>

          {result.extra && result.extra.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {result.extra.map((e) => (
                <ToolCard key={e.label}>
                  <div className="text-xs text-muted-foreground">{e.label}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-mono text-sm text-green-400">
                      {"display" in e ? e.display : isNaN(e.value) ? "N/A" : String(Math.round(e.value * 1e10) / 1e10)}
                    </span>
                  </div>
                </ToolCard>
              ))}
            </div>
          )}
        </>
      )}
    </ToolShell>
  );
}
