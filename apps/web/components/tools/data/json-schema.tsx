"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";

function inferSchema(value: any): any {
  if (value === null) return { type: "null" };
  if (Array.isArray(value)) {
    if (value.length === 0) return { type: "array", items: {} };
    const itemSchemas = value.map(inferSchema);
    const merged = mergeSchemas(itemSchemas);
    return { type: "array", items: merged };
  }
  if (typeof value === "object") {
    const properties: Record<string, any> = {};
    const required: string[] = [];
    for (const [key, val] of Object.entries(value)) {
      properties[key] = inferSchema(val);
      required.push(key);
    }
    return { type: "object", properties, required };
  }
  if (typeof value === "string") {
    if (value.match(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/)) return { type: "string", format: "date-time" };
    if (value.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) return { type: "string", format: "email" };
    if (value.match(/^https?:\/\//)) return { type: "string", format: "uri" };
    return { type: "string" };
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? { type: "integer" } : { type: "number" };
  }
  if (typeof value === "boolean") return { type: "boolean" };
  return {};
}

function mergeSchemas(schemas: any[]): any {
  const types = new Set(schemas.map((s) => s.type));
  if (types.size === 1) return schemas[0];
  return { oneOf: schemas.filter((s, i, arr) => arr.findIndex((a) => JSON.stringify(a) === JSON.stringify(s)) === i) };
}

export default function JsonSchemaTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  const generate = () => {
    setError("");
    try {
      const data = JSON.parse(input);
      const schema = {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        ...(title ? { title } : {}),
        ...inferSchema(data),
      };
      setOutput(JSON.stringify(schema, null, 2));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="JSON Schema Generator" description="Infer JSON Schema from sample JSON data" icon={<FileJson className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Schema title:</label>
          <input className="bg-secondary rounded px-2 py-1 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="MySchema" />
        </div>
      </ToolCard>
      <ToolCard title="Sample JSON">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder='{"name": "John", "age": 30, "email": "john@example.com"}' />
        <Button onClick={generate} className="mt-2">Generate Schema</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Generated Schema">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
