"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { CaseSensitive } from "lucide-react";

const converters: Record<string, (s: string) => string> = {
  camelCase: (s) => s.replace(/[_\-\s]+(.)/g, (_, c) => c.toUpperCase()).replace(/^(.)/, (_, c) => c.toLowerCase()),
  PascalCase: (s) => s.replace(/[_\-\s]+(.)/g, (_, c) => c.toUpperCase()).replace(/(^.)/g, (_, c) => c.toUpperCase()),
  snake_case: (s) => s.replace(/([A-Z])/g, "_$1").replace(/[\s\-]+/g, "_").replace(/^_/, "").toLowerCase(),
  "kebab-case": (s) => s.replace(/([A-Z])/g, "-$1").replace(/[\s_]+/g, "-").replace(/^-/, "").toLowerCase(),
  UPPER_CASE: (s) => s.replace(/([A-Z])/g, "_$1").replace(/[\s\-]+/g, "_").replace(/^_/, "").toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  UPPERCASE: (s) => s.toUpperCase(),
  "Title Case": (s) => s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()),
  "Sentence case": (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(),
  "dot.case": (s) => s.replace(/([A-Z])/g, ".$1").replace(/[\s_\-]+/g, ".").replace(/^\./, "").toLowerCase(),
  "path/case": (s) => s.replace(/([A-Z])/g, "/$1").replace(/[\s_\-]+/g, "/").replace(/^\//, "").toLowerCase(),
  "CONSTANT_CASE": (s) => s.replace(/([A-Z])/g, "_$1").replace(/[\s\-]+/g, "_").replace(/^_/, "").toUpperCase(),
};

export default function CaseConvertTool() {
  const [input, setInput] = useState("");

  return (
    <ToolShell title="Case Converter" description="Convert text between different cases" icon={<CaseSensitive className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to convert..." />
      </ToolCard>

      {input && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(converters).map(([name, fn]) => (
            <ToolCard key={name}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">{name}</span>
                <CopyButton value={fn(input)} />
              </div>
              <pre className="font-mono text-sm break-all">{fn(input)}</pre>
            </ToolCard>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
