"use client";
import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CreditCard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, "").split("").reverse().map(Number);
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits[i];
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}

function detectBrand(num: string): { brand: string; color: string } {
  const n = num.replace(/\D/g, "");
  if (n.startsWith("4")) return { brand: "Visa", color: "text-blue-400" };
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return { brand: "Mastercard", color: "text-orange-400" };
  if (/^3[47]/.test(n)) return { brand: "American Express", color: "text-cyan-400" };
  if (/^6(?:011|5)/.test(n)) return { brand: "Discover", color: "text-amber-400" };
  if (/^3(?:0[0-5]|[68])/.test(n)) return { brand: "Diners Club", color: "text-gray-400" };
  if (/^35/.test(n)) return { brand: "JCB", color: "text-green-400" };
  if (/^62/.test(n)) return { brand: "UnionPay", color: "text-red-400" };
  return { brand: "Unknown", color: "text-muted-foreground" };
}

export default function CreditCardValidateTool() {
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    const clean = input.replace(/\D/g, "");
    if (clean.length < 8) return null;
    const valid = luhnCheck(clean);
    const { brand, color } = detectBrand(clean);
    const formatted = clean.replace(/(.{4})/g, "$1 ").trim();
    return { valid, brand, color, formatted, length: clean.length };
  }, [input]);

  return (
    <ToolShell title="Credit Card Validator" description="Validate credit card numbers using the Luhn algorithm" icon={<CreditCard className="h-6 w-6" />}>
      <ToolCard>
        <Input className="font-mono text-lg tracking-wider" value={input} onChange={(e) => setInput(e.target.value)} placeholder="4111 1111 1111 1111" maxLength={23} />
      </ToolCard>
      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ToolCard>
            <div className="text-center">
              <div className={cn("text-2xl font-bold", result.valid ? "text-green-400" : "text-destructive")}>
                {result.valid ? "VALID" : "INVALID"}
              </div>
              <div className="text-xs text-muted-foreground">Luhn Check</div>
            </div>
          </ToolCard>
          <ToolCard>
            <div className="text-center">
              <div className={cn("text-2xl font-bold", result.color)}>{result.brand}</div>
              <div className="text-xs text-muted-foreground">Card Brand</div>
            </div>
          </ToolCard>
          <ToolCard>
            <div className="text-center">
              <div className="text-2xl font-bold">{result.length}</div>
              <div className="text-xs text-muted-foreground">Digits</div>
            </div>
          </ToolCard>
        </div>
      )}
      <div className="text-xs text-muted-foreground">
        This tool validates the format only. No actual card verification is performed.
      </div>
    </ToolShell>
  );
}
