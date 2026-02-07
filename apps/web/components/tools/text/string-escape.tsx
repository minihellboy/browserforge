"use client";

import { useState, useCallback } from "react";
import { Braces } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type Format = "json" | "javascript" | "html" | "xml" | "url" | "csv" | "sql";
type Mode = "escape" | "unescape";

function escapeStr(input: string, format: Format): string {
  switch (format) {
    case "json":
      return JSON.stringify(input).slice(1, -1);
    case "javascript":
      return input.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"')
        .replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
    case "html":
      return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    case "xml":
      return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
    case "url":
      return encodeURIComponent(input);
    case "csv":
      if (input.includes(",") || input.includes('"') || input.includes("\n")) {
        return `"${input.replace(/"/g, '""')}"`;
      }
      return input;
    case "sql":
      return input.replace(/'/g, "''").replace(/\\/g, "\\\\");
    default:
      return input;
  }
}

function unescapeStr(input: string, format: Format): string {
  switch (format) {
    case "json":
      try { return JSON.parse(`"${input}"`); } catch { return input; }
    case "javascript":
      return input.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t")
        .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    case "html":
    case "xml":
      return input.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
    case "url":
      try { return decodeURIComponent(input); } catch { return input; }
    case "csv":
      if (input.startsWith('"') && input.endsWith('"')) {
        return input.slice(1, -1).replace(/""/g, '"');
      }
      return input;
    case "sql":
      return input.replace(/''/g, "'").replace(/\\\\/g, "\\");
    default:
      return input;
  }
}

export default function StringEscape() {
  const [input, setInput] = useState('Hello "World"!\nNew line <tag> & more');
  const [format, setFormat] = useState<Format>("json");
  const [mode, setMode] = useState<Mode>("escape");
  const [output, setOutput] = useState("");

  const handleProcess = useCallback(() => {
    const result = mode === "escape" ? escapeStr(input, format) : unescapeStr(input, format);
    setOutput(result);
  }, [input, format, mode]);

  return (
    <ToolShell
      title="String Escape/Unescape"
      description="Escape and unescape strings for JSON, JavaScript, HTML, XML, URL, CSV, and SQL."
      icon={<Braces className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium">Format:</label>
            <select value={format} onChange={(e) => setFormat(e.target.value as Format)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              <option value="json">JSON</option>
              <option value="javascript">JavaScript</option>
              <option value="html">HTML</option>
              <option value="xml">XML</option>
              <option value="url">URL</option>
              <option value="csv">CSV</option>
              <option value="sql">SQL</option>
            </select>
          </div>
          <div className="flex gap-1">
            {(["escape", "unescape"] as Mode[]).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`px-3 py-1 rounded text-sm ${mode === m ? "bg-emerald-600 text-white" : "bg-secondary"}`}>
                {m}
              </button>
            ))}
          </div>
          <button onClick={handleProcess}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Braces className="h-4 w-4" /> {mode === "escape" ? "Escape" : "Unescape"}
          </button>
        </div>
      </ToolCard>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Input">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            rows={8} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="Enter text..." />
        </ToolCard>
        <ToolCard title="Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[150px]">{output}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
