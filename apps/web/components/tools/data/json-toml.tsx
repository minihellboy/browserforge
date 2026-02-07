"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function jsonToToml(jsonStr: string): string {
  const obj = JSON.parse(jsonStr);
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    throw new Error("TOML root must be an object");
  }
  return toTomlString(obj, "");
}

function toTomlString(obj: any, prefix: string): string {
  const lines: string[] = [];
  const tables: [string, any][] = [];

  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) continue;
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && !Array.isArray(value)) {
      tables.push([fullKey, value]);
    } else if (Array.isArray(value) && value.length > 0 && typeof value[0] === "object") {
      for (const item of value) {
        lines.push(`\n[[${fullKey}]]`);
        for (const [k, v] of Object.entries(item)) {
          lines.push(`${k} = ${toTomlValue(v)}`);
        }
      }
    } else {
      lines.push(`${key} = ${toTomlValue(value)}`);
    }
  }

  for (const [fullKey, value] of tables) {
    lines.push(`\n[${fullKey}]`);
    lines.push(toTomlString(value, fullKey));
  }

  return lines.join("\n");
}

function toTomlValue(value: any): string {
  if (typeof value === "string") return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `[${value.map(toTomlValue).join(", ")}]`;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function tomlToJson(tomlStr: string): string {
  const result: any = {};
  let currentSection = result;
  let currentPath: string[] = [];

  const lines = tomlStr.split("\n");
  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;

    const tableArrayMatch = line.match(/^\[\[(.+)\]\]$/);
    if (tableArrayMatch) {
      const path = tableArrayMatch[1].split(".");
      let obj = result;
      for (let i = 0; i < path.length - 1; i++) {
        if (!obj[path[i]]) obj[path[i]] = {};
        obj = obj[path[i]];
      }
      const lastKey = path[path.length - 1];
      if (!Array.isArray(obj[lastKey])) obj[lastKey] = [];
      const newEntry: any = {};
      obj[lastKey].push(newEntry);
      currentSection = newEntry;
      continue;
    }

    const tableMatch = line.match(/^\[(.+)\]$/);
    if (tableMatch) {
      const path = tableMatch[1].split(".");
      currentPath = path;
      let obj = result;
      for (const key of path) {
        if (!obj[key]) obj[key] = {};
        obj = obj[key];
      }
      currentSection = obj;
      continue;
    }

    const kvMatch = line.match(/^(\w[\w\-]*)?\s*=\s*(.+)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const val = parseTomlValue(kvMatch[2].trim());
      currentSection[key] = val;
    }
  }

  return JSON.stringify(result, null, 2);
}

function parseTomlValue(val: string): any {
  if (val === "true") return true;
  if (val === "false") return false;
  if (val.match(/^-?\d+$/)) return parseInt(val, 10);
  if (val.match(/^-?\d+\.\d+$/)) return parseFloat(val);
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (val.startsWith("[") && val.endsWith("]")) {
    const inner = val.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((s) => parseTomlValue(s.trim()));
  }
  return val;
}

export default function JsonTomlTool() {
  const [mode, setMode] = useState<"json-to-toml" | "toml-to-json">("json-to-toml");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      setOutput(mode === "json-to-toml" ? jsonToToml(input) : tomlToJson(input));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="JSON / TOML Converter" description="Convert between JSON and TOML" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="json-to-toml">JSON to TOML</TabsTrigger>
          <TabsTrigger value="toml-to-json">TOML to JSON</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" placeholder={mode === "json-to-toml" ? '{"key": "value"}' : 'key = "value"'} value={input} onChange={(e) => setInput(e.target.value)} />
        <Button onClick={convert} className="mt-2">Convert</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
