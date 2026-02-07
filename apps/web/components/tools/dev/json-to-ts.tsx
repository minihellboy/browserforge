"use client";

import { useState, useCallback } from "react";
import { FileCode2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

function jsonToTs(json: any, name: string, useType: boolean): string {
  const lines: string[] = [];
  const generated = new Set<string>();

  function capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function sanitize(key: string): string {
    return capitalize(key.replace(/[^a-zA-Z0-9]/g, "_"));
  }

  function inferType(value: any, key: string, depth: number): string {
    if (value === null || value === undefined) return "unknown";
    if (typeof value === "string") return "string";
    if (typeof value === "number") return Number.isInteger(value) ? "number" : "number";
    if (typeof value === "boolean") return "boolean";
    if (Array.isArray(value)) {
      if (value.length === 0) return "unknown[]";
      const itemType = inferType(value[0], key, depth);
      return `${itemType}[]`;
    }
    if (typeof value === "object") {
      const interfaceName = sanitize(key);
      if (!generated.has(interfaceName)) {
        generateInterface(value, interfaceName, depth + 1);
      }
      return interfaceName;
    }
    return "unknown";
  }

  function generateInterface(obj: Record<string, any>, name: string, depth: number) {
    if (generated.has(name)) return;
    generated.add(name);
    const keyword = useType ? "type" : "interface";
    const eq = useType ? " = " : " ";
    const open = useType ? "{" : "{";
    const close = useType ? "}" : "}";

    const members: string[] = [];
    for (const [key, value] of Object.entries(obj)) {
      const type = inferType(value, key, depth);
      const needsQuote = /[^a-zA-Z0-9_$]/.test(key);
      const keyStr = needsQuote ? `"${key}"` : key;
      members.push(`  ${keyStr}: ${type};`);
    }

    lines.push(`export ${keyword} ${name}${eq}${open}`);
    members.forEach(m => lines.push(m));
    lines.push(`${close}\n`);
  }

  if (Array.isArray(json)) {
    if (json.length > 0 && typeof json[0] === "object") {
      generateInterface(json[0], name, 0);
      lines.push(`// Root type: ${name}[]`);
    } else {
      const itemType = json.length > 0 ? typeof json[0] : "unknown";
      lines.push(`export type ${name} = ${itemType}[];`);
    }
  } else if (typeof json === "object" && json !== null) {
    generateInterface(json, name, 0);
  } else {
    lines.push(`export type ${name} = ${typeof json};`);
  }

  return lines.join("\n");
}

export default function JsonToTsTool() {
  const [input, setInput] = useState('{\n  "name": "John",\n  "age": 30,\n  "active": true,\n  "address": {\n    "street": "123 Main St",\n    "city": "NYC"\n  },\n  "tags": ["admin", "user"]\n}');
  const [rootName, setRootName] = useState("Root");
  const [useType, setUseType] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(() => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      const result = jsonToTs(parsed, rootName || "Root", useType);
      setOutput(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  }, [input, rootName, useType]);

  return (
    <ToolShell
      title="JSON to TypeScript"
      description="Generate TypeScript interfaces or types from JSON data."
      icon={<FileCode2 className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="JSON Input">
          <textarea
            value={input} onChange={(e) => setInput(e.target.value)}
            rows={12}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder='{"key": "value"}'
          />
          <div className="flex flex-wrap items-center gap-3">
            <input value={rootName} onChange={(e) => setRootName(e.target.value)}
              placeholder="Root interface name"
              className="rounded-md border border-input bg-background px-3 py-2 text-sm w-40" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useType} onChange={(e) => setUseType(e.target.checked)} />
              Use type (instead of interface)
            </label>
            <button onClick={handleConvert}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
              <FileCode2 className="h-4 w-4" /> Convert
            </button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title="TypeScript Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "// Output will appear here"}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
