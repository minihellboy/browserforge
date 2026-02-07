"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Reuse simple YAML/TOML converters via JSON intermediate
function yamlToJson(yaml: string): any {
  const lines = yaml.split("\n").filter((l) => !l.match(/^\s*#/) && l.trim());
  const result: any = {};
  let currentObj = result;

  for (const line of lines) {
    const indent = line.match(/^(\s*)/)?.[1].length || 0;
    const trimmed = line.trim();
    if (trimmed.startsWith("- ")) {
      continue; // simplified
    }
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx > 0) {
      const key = trimmed.slice(0, colonIdx).trim();
      const val = trimmed.slice(colonIdx + 1).trim();
      if (val) {
        currentObj[key] = parseVal(val);
      } else {
        currentObj[key] = {};
      }
    }
  }
  return result;
}

function parseVal(v: string): any {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null" || v === "~") return null;
  if (v.match(/^-?\d+$/)) return parseInt(v, 10);
  if (v.match(/^-?\d+\.\d+$/)) return parseFloat(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
    return v.slice(1, -1);
  return v;
}

function objToYaml(obj: any, indent = 0): string {
  const prefix = "  ".repeat(indent);
  if (obj === null) return "null";
  if (typeof obj !== "object") {
    if (typeof obj === "string") return `"${obj}"`;
    return String(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map((i) => `${prefix}- ${objToYaml(i, indent + 1).trimStart()}`).join("\n");
  }
  return Object.entries(obj)
    .map(([k, v]) => {
      if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        return `${prefix}${k}:\n${objToYaml(v, indent + 1)}`;
      }
      if (Array.isArray(v)) {
        return `${prefix}${k}:\n${objToYaml(v, indent + 1)}`;
      }
      return `${prefix}${k}: ${objToYaml(v, indent)}`;
    })
    .join("\n");
}

function objToToml(obj: any, prefix = ""): string {
  const lines: string[] = [];
  const tables: [string, any][] = [];

  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) continue;
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && !Array.isArray(value)) {
      tables.push([fullKey, value]);
    } else {
      const v = typeof value === "string" ? `"${value}"` : String(value);
      lines.push(`${key} = ${v}`);
    }
  }
  for (const [fk, v] of tables) {
    lines.push(`\n[${fk}]`);
    lines.push(objToToml(v, fk));
  }
  return lines.join("\n");
}

function tomlToObj(toml: string): any {
  const result: any = {};
  let current = result;
  for (const rawLine of toml.split("\n")) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const tableMatch = line.match(/^\[(.+)\]$/);
    if (tableMatch) {
      const path = tableMatch[1].split(".");
      let obj = result;
      for (const k of path) { if (!obj[k]) obj[k] = {}; obj = obj[k]; }
      current = obj;
      continue;
    }
    const kvMatch = line.match(/^(\w[\w\-]*)\s*=\s*(.+)$/);
    if (kvMatch) {
      current[kvMatch[1]] = parseVal(kvMatch[2].trim().replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1"));
    }
  }
  return result;
}

export default function YamlTomlTool() {
  const [mode, setMode] = useState<"yaml-to-toml" | "toml-to-yaml">("yaml-to-toml");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      if (mode === "yaml-to-toml") {
        const obj = yamlToJson(input);
        setOutput(objToToml(obj));
      } else {
        const obj = tomlToObj(input);
        setOutput(objToYaml(obj));
      }
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="YAML / TOML Converter" description="Convert between YAML and TOML" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="yaml-to-toml">YAML to TOML</TabsTrigger>
          <TabsTrigger value="toml-to-yaml">TOML to YAML</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "yaml-to-toml" ? "key: value" : 'key = "value"'} />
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
