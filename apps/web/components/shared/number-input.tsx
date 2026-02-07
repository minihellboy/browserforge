"use client";

import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

interface NumberInputProps {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  className?: string;
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  className,
}: NumberInputProps) {
  function clamp(n: number): number {
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="text-sm font-medium text-muted-foreground">
          {label}
        </label>
      )}
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="p-1.5 rounded-lg border border-border hover:bg-secondary transition-colors"
          onClick={() => onChange(clamp(value - step))}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          type="number"
          className="w-24 bg-background border border-border rounded-lg px-3 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const n = parseFloat(e.target.value);
            if (!isNaN(n)) onChange(clamp(n));
          }}
        />
        <button
          type="button"
          className="p-1.5 rounded-lg border border-border hover:bg-secondary transition-colors"
          onClick={() => onChange(clamp(value + step))}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
