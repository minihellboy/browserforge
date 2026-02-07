"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function unicodeEscape(text: string, format: string): string {
  return [...text].map((c) => {
    const code = c.codePointAt(0)!;
    if (code < 128 && format !== "all") return c;
    if (format === "js") return code > 0xFFFF ? `\\u{${code.toString(16)}}` : `\\u${code.toString(16).padStart(4, "0")}`;
    if (format === "html-dec") return `&#${code};`;
    if (format === "html-hex") return `&#x${code.toString(16)};`;
    if (format === "uplus") return `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;
    if (format === "all") return `\\u${code.toString(16).padStart(4, "0")}`;
    return c;
  }).join("");
}

function unicodeUnescape(text: string): string {
  let result = text;
  result = result.replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  result = result.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  result = result.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
  return result;
}

export default function UnicodeEscapeTool() {
  const [mode, setMode] = useState<"escape" | "unescape">("escape");
  const [format, setFormat] = useState("js");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const convert = () => {
    if (mode === "escape") {
      setOutput(unicodeEscape(input, format));
    } else {
      setOutput(unicodeUnescape(input));
    }
  };

  return (
    <ToolShell title="Unicode Escape/Unescape" description="Escape and unescape Unicode characters" icon={<Languages className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="escape">Escape</TabsTrigger>
          <TabsTrigger value="unescape">Unescape</TabsTrigger>
        </TabsList>
      </Tabs>
      {mode === "escape" && (
        <div className="flex gap-2">
          {[
            { value: "js", label: "\\uXXXX (JS)" },
            { value: "html-dec", label: "&#NNN; (HTML)" },
            { value: "html-hex", label: "&#xHHH; (HTML)" },
            { value: "uplus", label: "U+XXXX" },
          ].map((f) => (
            <button key={f.value} onClick={() => setFormat(f.value)} className={`px-3 py-1 rounded text-xs ${format === f.value ? "bg-green-500/20 text-green-400" : "text-muted-foreground"}`}>{f.label}</button>
          ))}
        </div>
      )}
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} />
        <Button onClick={convert} className="mt-2">{mode === "escape" ? "Escape" : "Unescape"}</Button>
      </ToolCard>
      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap break-all">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
