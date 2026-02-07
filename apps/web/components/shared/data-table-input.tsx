"use client";

import { cn } from "@/lib/utils";

interface DataTableInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function parseData(text: string): number[] {
  if (!text.trim()) return [];
  return text
    .split(/[,\t\n\r\s]+/)
    .map((s) => s.trim())
    .filter((s) => s !== "")
    .map(Number)
    .filter((n) => !isNaN(n));
}

export function DataTableInput({
  value,
  onChange,
  placeholder = "Enter numbers separated by commas, spaces, tabs, or newlines...",
  label,
  className,
}: DataTableInputProps) {
  const parsed = parseData(value);

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-sm font-medium text-muted-foreground">
          {label}
        </label>
      )}
      <textarea
        className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {parsed.length > 0 && (
        <div className="text-xs text-muted-foreground">
          {parsed.length} value{parsed.length !== 1 ? "s" : ""} parsed
        </div>
      )}
    </div>
  );
}
