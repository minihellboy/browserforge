"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Atom } from "lucide-react";
import * as math from "mathjs";

type ComplexOp = "add" | "sub" | "mul" | "div" | "pow" | "sqrt" | "conj" | "abs";

export default function ComplexCalculator() {
  const [re1, setRe1] = useState("3");
  const [im1, setIm1] = useState("4");
  const [re2, setRe2] = useState("1");
  const [im2, setIm2] = useState("-2");
  const [op, setOp] = useState<ComplexOp>("add");
  const [inputMode, setInputMode] = useState<"rect" | "polar">("rect");

  const result = useMemo(() => {
    try {
      let a: math.Complex, b: math.Complex;
      if (inputMode === "rect") {
        a = math.complex(Number(re1) || 0, Number(im1) || 0);
        b = math.complex(Number(re2) || 0, Number(im2) || 0);
      } else {
        const r1 = Number(re1) || 0, t1 = (Number(im1) || 0) * Math.PI / 180;
        const r2 = Number(re2) || 0, t2 = (Number(im2) || 0) * Math.PI / 180;
        a = math.complex({ r: r1, phi: t1 });
        b = math.complex({ r: r2, phi: t2 });
      }

      let r: math.Complex | number;
      switch (op) {
        case "add": r = math.add(a, b) as math.Complex; break;
        case "sub": r = math.subtract(a, b) as math.Complex; break;
        case "mul": r = math.multiply(a, b) as math.Complex; break;
        case "div": r = math.divide(a, b) as math.Complex; break;
        case "pow": r = math.pow(a, b) as math.Complex; break;
        case "sqrt": r = math.sqrt(a) as math.Complex; break;
        case "conj": r = math.conj(a) as math.Complex; break;
        case "abs": r = math.abs(a) as number; break;
      }

      if (typeof r === "number") {
        return {
          rectangular: String(r),
          polar: `${r} (angle: 0)`,
          magnitude: String(r),
          angle: "0",
        };
      }

      const c = r as math.Complex;
      const mag = Math.sqrt(c.re * c.re + c.im * c.im);
      const angle = Math.atan2(c.im, c.re) * 180 / Math.PI;
      const reStr = Math.round(c.re * 1e10) / 1e10;
      const imStr = Math.round(c.im * 1e10) / 1e10;
      const rectStr = imStr >= 0 ? `${reStr} + ${imStr}i` : `${reStr} - ${Math.abs(imStr)}i`;

      return {
        rectangular: rectStr,
        polar: `${Math.round(mag * 1e10) / 1e10} * e^(${Math.round(angle * 100) / 100} deg * i)`,
        magnitude: String(Math.round(mag * 1e10) / 1e10),
        angle: `${Math.round(angle * 100) / 100} deg`,
      };
    } catch (e: unknown) {
      return { rectangular: "Error", polar: e instanceof Error ? e.message : "Error", magnitude: "", angle: "" };
    }
  }, [re1, im1, re2, im2, op, inputMode]);

  const ops: { id: ComplexOp; label: string; unary?: boolean }[] = [
    { id: "add", label: "A + B" },
    { id: "sub", label: "A - B" },
    { id: "mul", label: "A * B" },
    { id: "div", label: "A / B" },
    { id: "pow", label: "A ^ B" },
    { id: "sqrt", label: "sqrt(A)", unary: true },
    { id: "conj", label: "conj(A)", unary: true },
    { id: "abs", label: "|A|", unary: true },
  ];

  return (
    <ToolShell title="Complex Number Calculator" description="Perform arithmetic on complex numbers in rectangular or polar form" icon={<Atom className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <button onClick={() => setInputMode("rect")} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${inputMode === "rect" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Rectangular (a + bi)</button>
          <button onClick={() => setInputMode("polar")} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${inputMode === "polar" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Polar (r, theta)</button>
        </div>
      </ToolCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="A">
          <div className="flex gap-2 items-center">
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">{inputMode === "rect" ? "Re" : "r"} =</span>
              <input className="w-24 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={re1} onChange={(e) => setRe1(e.target.value)} />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">{inputMode === "rect" ? "Im" : "deg"} =</span>
              <input className="w-24 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={im1} onChange={(e) => setIm1(e.target.value)} />
            </div>
          </div>
        </ToolCard>
        <ToolCard title="B">
          <div className="flex gap-2 items-center">
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">{inputMode === "rect" ? "Re" : "r"} =</span>
              <input className="w-24 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={re2} onChange={(e) => setRe2(e.target.value)} />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">{inputMode === "rect" ? "Im" : "deg"} =</span>
              <input className="w-24 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={im2} onChange={(e) => setIm2(e.target.value)} />
            </div>
          </div>
        </ToolCard>
      </div>

      <ToolCard title="Operation">
        <div className="flex flex-wrap gap-2">
          {ops.map((o) => (
            <button key={o.id} onClick={() => setOp(o.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${op === o.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {o.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Rectangular">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-green-400">{result.rectangular}</span>
            <CopyButton value={result.rectangular} />
          </div>
        </ToolCard>
        <ToolCard title="Polar">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-green-400">{result.polar}</span>
            <CopyButton value={result.polar} />
          </div>
        </ToolCard>
        <ToolCard title="Magnitude">
          <span className="font-mono text-sm text-green-400">{result.magnitude}</span>
        </ToolCard>
        <ToolCard title="Angle">
          <span className="font-mono text-sm text-green-400">{result.angle}</span>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
