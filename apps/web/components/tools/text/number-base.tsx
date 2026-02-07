"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Binary } from "lucide-react";
import { Input } from "@/components/ui/input";

const BASES = [
  { name: "Binary", base: 2, prefix: "0b" },
  { name: "Octal", base: 8, prefix: "0o" },
  { name: "Decimal", base: 10, prefix: "" },
  { name: "Hexadecimal", base: 16, prefix: "0x" },
  { name: "Base32", base: 32, prefix: "" },
  { name: "Base36", base: 36, prefix: "" },
];

function fromBase(value: string, base: number): bigint | null {
  try {
    const clean = value.replace(/^0[bBxXoO]/, "").replace(/[\s_]/g, "");
    if (!clean) return null;
    return BigInt(`0x${parseInt(clean, base).toString(16)}`);
  } catch {
    try {
      return BigInt(parseInt(value, base));
    } catch {
      return null;
    }
  }
}

function toBase(value: bigint, base: number): string {
  if (base <= 36) return value.toString(base).toUpperCase();
  return value.toString(base);
}

export default function NumberBaseTool() {
  const [inputBase, setInputBase] = useState(10);
  const [input, setInput] = useState("");

  const parsedValue = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const clean = input.replace(/[\s_]/g, "").replace(/^0[bBxXoO]/, "");
      return BigInt(`${inputBase === 16 ? "0x" : inputBase === 8 ? "0o" : inputBase === 2 ? "0b" : ""}${clean || "0"}`);
    } catch {
      try {
        return BigInt(parseInt(input, inputBase));
      } catch {
        return null;
      }
    }
  }, [input, inputBase]);

  return (
    <ToolShell title="Number Base Converter" description="Convert numbers between different bases (binary, octal, decimal, hex, etc.)" icon={<Binary className="h-6 w-6" />}>
      <ToolCard title="Input">
        <div className="flex gap-2 items-center">
          <select className="bg-secondary rounded px-2 py-1 text-sm" value={inputBase} onChange={(e) => setInputBase(Number(e.target.value))}>
            {BASES.map(({ name, base }) => (
              <option key={base} value={base}>Base {base} ({name})</option>
            ))}
          </select>
          <Input className="flex-1 font-mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter a number..." />
        </div>
      </ToolCard>

      {parsedValue !== null && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BASES.map(({ name, base, prefix }) => {
            const converted = toBase(parsedValue, base);
            return (
              <ToolCard key={base}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Base {base} ({name})</span>
                  <CopyButton value={converted} />
                </div>
                <pre className="font-mono text-sm mt-1 break-all">
                  <span className="text-muted-foreground">{prefix}</span>
                  {converted}
                </pre>
              </ToolCard>
            );
          })}
        </div>
      )}
    </ToolShell>
  );
}
