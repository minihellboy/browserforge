"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const NAMED_ENTITIES: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  "\u00a9": "&copy;", "\u00ae": "&reg;", "\u2122": "&trade;", "\u00a0": "&nbsp;",
  "\u2019": "&rsquo;", "\u2018": "&lsquo;", "\u201c": "&ldquo;", "\u201d": "&rdquo;",
  "\u2013": "&ndash;", "\u2014": "&mdash;", "\u2026": "&hellip;",
  "\u00b0": "&deg;", "\u00b1": "&plusmn;", "\u00d7": "&times;", "\u00f7": "&divide;",
};

const REVERSE_ENTITIES: Record<string, string> = Object.fromEntries(
  Object.entries(NAMED_ENTITIES).map(([k, v]) => [v, k])
);

function encodeEntities(text: string, format: "named" | "decimal" | "hex"): string {
  return [...text].map((c) => {
    if (format === "named" && NAMED_ENTITIES[c]) return NAMED_ENTITIES[c];
    const code = c.codePointAt(0)!;
    if (code < 128 && !NAMED_ENTITIES[c]) return c;
    if (format === "decimal") return `&#${code};`;
    if (format === "hex") return `&#x${code.toString(16)};`;
    if (NAMED_ENTITIES[c]) return NAMED_ENTITIES[c];
    return c;
  }).join("");
}

function decodeEntities(text: string): string {
  let result = text;
  result = result.replace(/&\w+;/g, (entity) => REVERSE_ENTITIES[entity] || entity);
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  result = result.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
  return result;
}

export default function HtmlEntitesTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [format, setFormat] = useState<"named" | "decimal" | "hex">("named");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const convert = () => {
    setOutput(mode === "encode" ? encodeEntities(input, format) : decodeEntities(input));
  };

  return (
    <ToolShell title="HTML Entities Encoder/Decoder" description="Encode and decode HTML entities" icon={<Code className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="encode">Encode</TabsTrigger>
          <TabsTrigger value="decode">Decode</TabsTrigger>
        </TabsList>
      </Tabs>
      {mode === "encode" && (
        <div className="flex gap-2">
          {(["named", "decimal", "hex"] as const).map((f) => (
            <button key={f} onClick={() => setFormat(f)} className={`px-3 py-1 rounded text-xs ${format === f ? "bg-green-500/20 text-green-400" : "text-muted-foreground"}`}>{f}</button>
          ))}
        </div>
      )}
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? '<p>Hello "World" & friends</p>' : "&lt;p&gt;Hello &amp; friends&lt;/p&gt;"} />
        <Button onClick={convert} className="mt-2">{mode === "encode" ? "Encode" : "Decode"}</Button>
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
