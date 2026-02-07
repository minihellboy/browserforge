"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, ArrowRightLeft } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

function v1ToV6(uuid: string): string {
  const hex = uuid.replace(/-/g, "");
  if (hex.length !== 32) throw new Error("Invalid UUID");
  // v1: time_low(8) time_mid(4) version+time_hi(4) ...
  // v6: time_hi(8) time_mid(4) version+time_low(4) ...
  const timeLow = hex.slice(0, 8);
  const timeMid = hex.slice(8, 12);
  const timeHiAndVersion = hex.slice(12, 16);
  const timeHi = timeHiAndVersion.slice(1);
  const rest = hex.slice(16);

  // Reorder: hi_mid_low -> hi_mid_low reordered
  const v6Hex = timeHi + timeMid + timeLow.slice(0, 3) + "6" + timeLow.slice(3) + rest;
  return [v6Hex.slice(0, 8), v6Hex.slice(8, 12), v6Hex.slice(12, 16), v6Hex.slice(16, 20), v6Hex.slice(20)].join("-");
}

function v6ToV1(uuid: string): string {
  const hex = uuid.replace(/-/g, "");
  if (hex.length !== 32) throw new Error("Invalid UUID");
  const timeHi = hex.slice(0, 3);
  const timeMid = hex.slice(3, 7);
  const rest1 = hex.slice(7, 12);
  const rest2 = hex.slice(13);

  const timeLow = rest1 + hex.slice(12, 13);
  const v1Hex = timeLow.slice(1) + timeLow[0] + timeMid + "1" + timeHi + hex.slice(16);
  // Simplified recomposition
  const recomposed = timeLow + timeMid + "1" + timeHi + hex.slice(16);
  return [recomposed.slice(0, 8), recomposed.slice(8, 12), recomposed.slice(12, 16), recomposed.slice(16, 20), recomposed.slice(20)].join("-");
}

type Direction = "v1-to-v6" | "v6-to-v1";

export default function V1V6ConverterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [direction, setDirection] = useState<Direction>("v1-to-v6");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const convert = () => {
    if (!input.trim()) { setOutput(""); return; }
    setError("");
    try {
      if (direction === "v1-to-v6") {
        setOutput(v1ToV6(input.trim()));
      } else {
        setOutput(v6ToV1(input.trim()));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
      setOutput("");
    }
  };

  const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="UUID v1 / v6 Converter" description="Convert between UUID v1 (time-based) and UUID v6 (reordered time)" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Direction">
        <div className="flex gap-2">
          <button onClick={() => setDirection("v1-to-v6")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${direction === "v1-to-v6" ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
            v1 → v6
          </button>
          <button onClick={() => setDirection("v6-to-v1")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${direction === "v6-to-v1" ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
            v6 → v1
          </button>
        </div>
      </ToolCard>

      <ToolCard title={`Input UUID ${direction === "v1-to-v6" ? "v1" : "v6"}`}>
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder={`Enter UUID ${direction === "v1-to-v6" ? "v1" : "v6"}...`}
          className="w-full bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={convert} disabled={!input.trim()}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4" /> Convert
        </button>
      </div>

      {error && <ToolCard><p className="text-sm text-destructive">{error}</p></ToolCard>}

      {output && (
        <ToolCard title={`Output UUID ${direction === "v1-to-v6" ? "v6" : "v1"}`}>
          <div className="flex items-center gap-2">
            <input readOnly value={output} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
