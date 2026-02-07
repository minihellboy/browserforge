"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Binary } from "lucide-react";

function floatToBits(value: number, precision: 32 | 64): string {
  const buffer = new ArrayBuffer(precision === 32 ? 4 : 8);
  const view = new DataView(buffer);
  if (precision === 32) {
    view.setFloat32(0, value);
    const bits = view.getUint32(0).toString(2).padStart(32, "0");
    return bits;
  }
  view.setFloat64(0, value);
  const high = view.getUint32(0).toString(2).padStart(32, "0");
  const low = view.getUint32(4).toString(2).padStart(32, "0");
  return high + low;
}

function parseBits(bits: string, precision: 32 | 64) {
  const signBit = bits[0];
  const expBits = precision === 32 ? bits.slice(1, 9) : bits.slice(1, 12);
  const mantBits = precision === 32 ? bits.slice(9) : bits.slice(12);
  const bias = precision === 32 ? 127 : 1023;
  const expRaw = parseInt(expBits, 2);
  const exponent = expRaw - bias;

  let mantissa = 0;
  for (let i = 0; i < mantBits.length; i++) {
    if (mantBits[i] === "1") mantissa += Math.pow(2, -(i + 1));
  }

  let category: string;
  if (expRaw === 0 && mantissa === 0) category = signBit === "1" ? "-0 (Negative Zero)" : "+0 (Positive Zero)";
  else if (expRaw === 0) category = "Denormalized";
  else if (expRaw === (precision === 32 ? 255 : 2047) && mantissa === 0) category = signBit === "1" ? "-Infinity" : "+Infinity";
  else if (expRaw === (precision === 32 ? 255 : 2047)) category = "NaN";
  else category = "Normalized";

  return {
    sign: signBit,
    exponentBits: expBits,
    mantissaBits: mantBits,
    exponentRaw: expRaw,
    exponent,
    mantissa: expRaw === 0 ? mantissa : 1 + mantissa,
    category,
    bias,
  };
}

export default function FloatInspector() {
  const [input, setInput] = useState("3.14");
  const [precision, setPrecision] = useState<32 | 64>(64);

  const value = useMemo(() => {
    const n = Number(input);
    return isNaN(n) ? null : n;
  }, [input]);

  const analysis = useMemo(() => {
    if (value === null) return null;
    const bits = floatToBits(value, precision);
    return { bits, ...parseBits(bits, precision) };
  }, [value, precision]);

  return (
    <ToolShell title="IEEE 754 Float Inspector" description="Visualize the binary representation of floating-point numbers (Float32 / Float64)" icon={<Binary className="h-6 w-6" />}>
      <ToolCard title="Input">
        <div className="flex gap-3 items-center flex-wrap">
          <input
            className="flex-1 min-w-[200px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter a number (e.g., 3.14, Infinity, NaN)"
          />
          <div className="flex gap-2">
            <button onClick={() => setPrecision(32)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${precision === 32 ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Float32</button>
            <button onClick={() => setPrecision(64)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${precision === 64 ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Float64</button>
          </div>
        </div>
        <div className="flex gap-2 mt-2">
          {[0, -0, 1, -1, 0.1, Math.PI, Infinity, NaN].map((v, i) => (
            <button
              key={i}
              onClick={() => setInput(Object.is(v, -0) ? "-0" : String(v))}
              className="text-xs bg-secondary/50 hover:bg-secondary px-2 py-0.5 rounded font-mono"
            >
              {Object.is(v, -0) ? "-0" : String(v)}
            </button>
          ))}
        </div>
      </ToolCard>

      {analysis && (
        <>
          <ToolCard title="Binary Representation">
            <div className="flex flex-wrap gap-0.5 font-mono text-lg leading-relaxed">
              <span className="text-red-400 bg-red-400/10 px-1 rounded" title="Sign bit">{analysis.sign}</span>
              {analysis.exponentBits.split("").map((b, i) => (
                <span key={`e${i}`} className="text-blue-400 bg-blue-400/10 px-0.5 rounded" title={`Exponent bit ${i}`}>{b}</span>
              ))}
              {analysis.mantissaBits.split("").map((b, i) => (
                <span key={`m${i}`} className="text-green-400 bg-green-400/10 px-0.5 rounded" title={`Mantissa bit ${i}`}>{b}</span>
              ))}
            </div>
            <div className="flex gap-4 mt-2 text-xs">
              <span className="text-red-400">Sign (1 bit)</span>
              <span className="text-blue-400">Exponent ({precision === 32 ? 8 : 11} bits)</span>
              <span className="text-green-400">Mantissa ({precision === 32 ? 23 : 52} bits)</span>
            </div>
            <div className="mt-2">
              <CopyButton value={analysis.bits} label="Copy bits" variant="outline" size="sm" />
            </div>
          </ToolCard>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ToolCard>
              <div className="text-xs text-muted-foreground">Category</div>
              <div className="font-mono text-sm text-green-400 mt-1">{analysis.category}</div>
            </ToolCard>
            <ToolCard>
              <div className="text-xs text-muted-foreground">Sign</div>
              <div className="font-mono text-sm text-green-400 mt-1">{analysis.sign === "0" ? "+ (positive)" : "- (negative)"}</div>
            </ToolCard>
            <ToolCard>
              <div className="text-xs text-muted-foreground">Exponent (biased: {analysis.exponentRaw})</div>
              <div className="font-mono text-sm text-green-400 mt-1">{analysis.exponent} (bias: {analysis.bias})</div>
            </ToolCard>
            <ToolCard>
              <div className="text-xs text-muted-foreground">Mantissa</div>
              <div className="font-mono text-sm text-green-400 mt-1">{analysis.mantissa.toPrecision(10)}</div>
            </ToolCard>
          </div>

          <ToolCard title="Hex Representation">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm text-green-400">
                0x{BigInt("0b" + analysis.bits).toString(16).toUpperCase().padStart(precision === 32 ? 8 : 16, "0")}
              </span>
              <CopyButton value={`0x${BigInt("0b" + analysis.bits).toString(16).toUpperCase().padStart(precision === 32 ? 8 : 16, "0")}`} />
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
