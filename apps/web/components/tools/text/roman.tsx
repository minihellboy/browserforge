"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Columns } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ROMAN_MAP: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function toRoman(num: number): string {
  if (num < 1 || num > 3999) throw new Error("Number must be between 1 and 3999");
  let result = "";
  let remaining = num;
  for (const [value, numeral] of ROMAN_MAP) {
    while (remaining >= value) {
      result += numeral;
      remaining -= value;
    }
  }
  return result;
}

function fromRoman(roman: string): number {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const upper = roman.toUpperCase().trim();
  if (!upper.match(/^[IVXLCDM]+$/)) throw new Error("Invalid Roman numeral");
  let result = 0;
  for (let i = 0; i < upper.length; i++) {
    const current = map[upper[i]];
    const next = map[upper[i + 1]] || 0;
    if (current < next) result -= current;
    else result += current;
  }
  return result;
}

export default function RomanTool() {
  const [mode, setMode] = useState<"to-roman" | "from-roman">("to-roman");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      if (mode === "to-roman") {
        setOutput(toRoman(parseInt(input, 10)));
      } else {
        setOutput(String(fromRoman(input)));
      }
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="Roman Numeral Converter" description="Convert between Arabic and Roman numerals" icon={<Columns className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="to-roman">Arabic to Roman</TabsTrigger>
          <TabsTrigger value="from-roman">Roman to Arabic</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <div className="flex gap-2">
          <input className="flex-1 bg-secondary rounded px-3 py-2 text-sm font-mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "to-roman" ? "1984" : "MCMLXXXIV"} />
          <Button onClick={convert}>Convert</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Result">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-green-400 font-mono">{output}</span>
            <CopyButton value={output} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
