"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Divide } from "lucide-react";
import Fraction from "fraction.js";

type FracOp = "add" | "sub" | "mul" | "div";

export default function FractionCalculator() {
  const [num1, setNum1] = useState("3");
  const [den1, setDen1] = useState("4");
  const [num2, setNum2] = useState("1");
  const [den2, setDen2] = useState("6");
  const [op, setOp] = useState<FracOp>("add");

  const result = useMemo(() => {
    try {
      const a = new Fraction(Number(num1), Number(den1));
      const b = new Fraction(Number(num2), Number(den2));
      let r: Fraction;
      switch (op) {
        case "add": r = a.add(b); break;
        case "sub": r = a.sub(b); break;
        case "mul": r = a.mul(b); break;
        case "div": r = a.div(b); break;
      }
      const sign = r.s < 0 ? "-" : "";
      const whole = Math.floor(Math.abs(r.valueOf()));
      const remainder = r.abs().sub(whole);
      let mixed = "";
      if (whole > 0 && remainder.valueOf() > 0) {
        mixed = `${sign}${whole} ${remainder.toFraction()}`;
      } else if (whole > 0) {
        mixed = `${sign}${whole}`;
      } else {
        mixed = r.toFraction();
      }

      return {
        fraction: r.toFraction(),
        decimal: r.valueOf().toString(),
        mixed,
        simplified: r.toFraction(),
      };
    } catch {
      return null;
    }
  }, [num1, den1, num2, den2, op]);

  const ops: { id: FracOp; label: string; symbol: string }[] = [
    { id: "add", label: "Add", symbol: "+" },
    { id: "sub", label: "Subtract", symbol: "-" },
    { id: "mul", label: "Multiply", symbol: "x" },
    { id: "div", label: "Divide", symbol: "/" },
  ];

  function FractionInput({ num, den, setNum, setDen, label }: {
    num: string; den: string; setNum: (v: string) => void; setDen: (v: string) => void; label: string;
  }) {
    return (
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <div className="flex flex-col items-center gap-0.5">
          <input
            className="w-20 bg-background border border-border rounded px-2 py-1 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
            value={num}
            onChange={(e) => setNum(e.target.value)}
            placeholder="num"
          />
          <div className="w-16 border-t-2 border-foreground" />
          <input
            className="w-20 bg-background border border-border rounded px-2 py-1 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
            value={den}
            onChange={(e) => setDen(e.target.value)}
            placeholder="den"
          />
        </div>
      </div>
    );
  }

  return (
    <ToolShell title="Fraction Calculator" description="Perform arithmetic on fractions with results as fraction, decimal, and mixed number" icon={<Divide className="h-6 w-6" />}>
      <ToolCard title="Input">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <FractionInput num={num1} den={den1} setNum={setNum1} setDen={setDen1} label="Fraction A" />

          <div className="flex flex-col gap-1">
            {ops.map((o) => (
              <button
                key={o.id}
                onClick={() => setOp(o.id)}
                className={`w-10 h-8 font-mono text-lg rounded transition-colors ${op === o.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}
              >
                {o.symbol}
              </button>
            ))}
          </div>

          <FractionInput num={num2} den={den2} setNum={setNum2} setDen={setDen2} label="Fraction B" />
        </div>
      </ToolCard>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ToolCard title="Fraction">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xl text-green-400">{result.fraction}</span>
              <CopyButton value={result.fraction} />
            </div>
          </ToolCard>
          <ToolCard title="Decimal">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xl text-green-400">{result.decimal}</span>
              <CopyButton value={result.decimal} />
            </div>
          </ToolCard>
          <ToolCard title="Mixed Number">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xl text-green-400">{result.mixed}</span>
              <CopyButton value={result.mixed} />
            </div>
          </ToolCard>
        </div>
      )}
    </ToolShell>
  );
}
