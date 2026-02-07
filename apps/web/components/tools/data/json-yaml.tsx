"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function jsonToYaml(jsonStr: string): string {
  const obj = JSON.parse(jsonStr);
  return toYamlString(obj, 0);
}

function toYamlString(value: any, indent: number): string {
  const prefix = "  ".repeat(indent);
  if (value === null) return "null";
  if (value === undefined) return "null";
  if (typeof value === "boolean") return String(value);
  if (typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (value.includes("\n") || value.includes(":") || value.includes("#") || value.includes("'") || value.includes('"') || value === "" || value.match(/^[\s]/)) {
      return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value.map((item) => {
      const itemStr = toYamlString(item, indent + 1);
      if (typeof item === "object" && item !== null) {
        return `\n${prefix}- ${itemStr.trimStart()}`;
      }
      return `\n${prefix}- ${itemStr}`;
    }).join("");
  }
  if (typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    return keys.map((key) => {
      const val = value[key];
      const valStr = toYamlString(val, indent + 1);
      if (typeof val === "object" && val !== null && !Array.isArray(val) && Object.keys(val).length > 0) {
        return `${prefix}${key}:\n${valStr}`;
      }
      if (Array.isArray(val) && val.length > 0) {
        return `${prefix}${key}:${valStr}`;
      }
      return `${prefix}${key}: ${valStr}`;
    }).join("\n");
  }
  return String(value);
}

function yamlToJson(yamlStr: string): string {
  const obj = parseYaml(yamlStr);
  return JSON.stringify(obj, null, 2);
}

function parseYaml(yaml: string): any {
  const lines = yaml.split("\n").filter((l) => !l.match(/^\s*#/) && l.trim() !== "");
  if (lines.length === 0) return null;

  function getIndent(line: string): number {
    const match = line.match(/^(\s*)/);
    return match ? match[1].length : 0;
  }

  function parseValue(val: string): any {
    val = val.trim();
    if (val === "" || val === "null" || val === "~") return null;
    if (val === "true") return true;
    if (val === "false") return false;
    if (val === "[]") return [];
    if (val === "{}") return {};
    if (val.match(/^-?\d+$/)) return parseInt(val, 10);
    if (val.match(/^-?\d+\.\d+$/)) return parseFloat(val);
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      return val.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    return val;
  }

  function parseBlock(startIdx: number, baseIndent: number): [any, number] {
    if (startIdx >= lines.length) return [null, startIdx];
    const firstLine = lines[startIdx];
    const firstTrimmed = firstLine.trim();

    if (firstTrimmed.startsWith("- ")) {
      const arr: any[] = [];
      let i = startIdx;
      while (i < lines.length) {
        const indent = getIndent(lines[i]);
        if (indent < baseIndent) break;
        if (indent === baseIndent && lines[i].trim().startsWith("- ")) {
          const rest = lines[i].trim().slice(2);
          if (rest.includes(": ")) {
            const obj: any = {};
            const colonIdx = rest.indexOf(": ");
            const key = rest.slice(0, colonIdx);
            const val = rest.slice(colonIdx + 2);
            obj[key] = parseValue(val);
            i++;
            while (i < lines.length && getIndent(lines[i]) > baseIndent) {
              const line = lines[i].trim();
              const ci = line.indexOf(": ");
              if (ci > 0) {
                obj[line.slice(0, ci)] = parseValue(line.slice(ci + 2));
              }
              i++;
            }
            arr.push(obj);
          } else {
            arr.push(parseValue(rest));
            i++;
          }
        } else {
          break;
        }
      }
      return [arr, i];
    }

    if (firstTrimmed.includes(":")) {
      const obj: any = {};
      let i = startIdx;
      while (i < lines.length) {
        const indent = getIndent(lines[i]);
        if (indent < baseIndent) break;
        if (indent > baseIndent) { i++; continue; }
        const line = lines[i].trim();
        const colonIdx = line.indexOf(":");
        if (colonIdx > 0) {
          const key = line.slice(0, colonIdx);
          const valPart = line.slice(colonIdx + 1).trim();
          if (valPart === "" || valPart === "|" || valPart === ">") {
            i++;
            if (i < lines.length && getIndent(lines[i]) > baseIndent) {
              const childIndent = getIndent(lines[i]);
              const [childVal, nextI] = parseBlock(i, childIndent);
              obj[key] = childVal;
              i = nextI;
            } else {
              obj[key] = null;
            }
          } else {
            obj[key] = parseValue(valPart);
            i++;
          }
        } else {
          i++;
        }
      }
      return [obj, i];
    }

    return [parseValue(firstTrimmed), startIdx + 1];
  }

  const [result] = parseBlock(0, getIndent(lines[0]));
  return result;
}

export default function JsonYamlTool() {
  const [mode, setMode] = useState<"json-to-yaml" | "yaml-to-json">("json-to-yaml");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      if (mode === "json-to-yaml") {
        setOutput(jsonToYaml(input));
      } else {
        setOutput(yamlToJson(input));
      }
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell
      title="JSON / YAML Converter"
      description="Convert between JSON and YAML formats"
      icon={<ArrowLeftRight className="h-6 w-6" />}
    >
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="json-to-yaml">JSON to YAML</TabsTrigger>
          <TabsTrigger value="yaml-to-json">YAML to JSON</TabsTrigger>
        </TabsList>
      </Tabs>

      <ToolCard title="Input">
        <textarea
          className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none"
          placeholder={mode === "json-to-yaml" ? '{"key": "value"}' : "key: value"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button onClick={convert} className="mt-2">Convert</Button>
      </ToolCard>

      {error && (
        <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>
      )}

      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2">
            <CopyButton value={output} />
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
