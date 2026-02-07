"use client";

import { useState, useCallback } from "react";
import { Table } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

function flatten(obj: any, prefix = ""): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(result, flatten(val, newKey));
    } else {
      result[newKey] = val;
    }
  }
  return result;
}

function jsonToCsv(data: any[], delimiter: string, includeHeaders: boolean): string {
  if (data.length === 0) return "";
  const flattened = data.map(item => flatten(item));
  const allKeys = [...new Set(flattened.flatMap(item => Object.keys(item)))];

  const escape = (val: any): string => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(delimiter) || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  if (includeHeaders) {
    lines.push(allKeys.map(k => escape(k)).join(delimiter));
  }
  for (const item of flattened) {
    lines.push(allKeys.map(k => escape(item[k])).join(delimiter));
  }
  return lines.join("\n");
}

const SAMPLE = `[
  {"name": "Alice", "age": 30, "address": {"city": "NYC", "zip": "10001"}},
  {"name": "Bob", "age": 25, "address": {"city": "LA", "zip": "90001"}},
  {"name": "Charlie", "age": 35, "address": {"city": "Chicago", "zip": "60601"}}
]`;

export default function JsonToCsv() {
  const [input, setInput] = useState(SAMPLE);
  const [delimiter, setDelimiter] = useState(",");
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(() => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      setOutput(jsonToCsv(arr, delimiter, includeHeaders));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  }, [input, delimiter, includeHeaders]);

  return (
    <ToolShell
      title="JSON to CSV"
      description="Convert JSON arrays to CSV with nested object flattening."
      icon={<Table className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="JSON Input">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            rows={10} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <label className="text-xs">Delimiter:</label>
              <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)}
                className="rounded-md border border-input bg-background px-2 py-1 text-sm">
                <option value=",">Comma</option>
                <option value="	">Tab</option>
                <option value=";">Semicolon</option>
                <option value="|">Pipe</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={includeHeaders} onChange={(e) => setIncludeHeaders(e.target.checked)} />
              Include headers
            </label>
            <button onClick={handleConvert}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
              <Table className="h-4 w-4" /> Convert
            </button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title="CSV Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "CSV output will appear here"}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
