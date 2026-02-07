"use client";

import { useState, useCallback } from "react";
import { Code2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

interface ProtoField {
  name: string;
  type: string;
  number: number;
  repeated: boolean;
  optional: boolean;
}

interface ProtoMessage {
  name: string;
  fields: ProtoField[];
}

function parseProto(input: string): ProtoMessage[] {
  const messages: ProtoMessage[] = [];
  const msgRegex = /message\s+(\w+)\s*\{([\s\S]*?)\}/g;
  let match;

  while ((match = msgRegex.exec(input)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields: ProtoField[] = [];

    const lines = body.split("\n").map(l => l.trim().replace(/;$/, "")).filter(l => l && !l.startsWith("//"));
    for (const line of lines) {
      const fieldMatch = line.match(/^(repeated\s+|optional\s+)?(string|int32|int64|uint32|uint64|sint32|sint64|fixed32|fixed64|sfixed32|sfixed64|float|double|bool|bytes|\w+)\s+(\w+)\s*=\s*(\d+)/);
      if (fieldMatch) {
        const modifier = (fieldMatch[1] || "").trim();
        fields.push({
          type: fieldMatch[2],
          name: fieldMatch[3],
          number: parseInt(fieldMatch[4]),
          repeated: modifier === "repeated",
          optional: modifier === "optional",
        });
      }
    }
    messages.push({ name, fields });
  }
  return messages;
}

function protoTypeToJsonValue(type: string): any {
  switch (type) {
    case "string": return "example";
    case "int32": case "int64": case "uint32": case "uint64":
    case "sint32": case "sint64": case "fixed32": case "fixed64":
    case "sfixed32": case "sfixed64": return 0;
    case "float": case "double": return 0.0;
    case "bool": return false;
    case "bytes": return "base64data";
    default: return {};
  }
}

function generateJson(messages: ProtoMessage[]): any {
  const result: Record<string, any> = {};
  for (const msg of messages) {
    const obj: Record<string, any> = {};
    for (const field of msg.fields) {
      const val = protoTypeToJsonValue(field.type);
      obj[field.name] = field.repeated ? [val] : val;
    }
    result[msg.name] = obj;
  }
  return result;
}

const SAMPLE = `syntax = "proto3";

message User {
  string name = 1;
  int32 age = 2;
  string email = 3;
  repeated string tags = 4;
  Address address = 5;
  bool active = 6;
}

message Address {
  string street = 1;
  string city = 2;
  string zip = 3;
  string country = 4;
}`;

export default function ProtobufJson() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [messages, setMessages] = useState<ProtoMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(() => {
    setError(null);
    try {
      const parsed = parseProto(input);
      if (parsed.length === 0) throw new Error("No message definitions found");
      setMessages(parsed);
      const json = generateJson(parsed);
      setOutput(JSON.stringify(json, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Parse failed");
    }
  }, [input]);

  return (
    <ToolShell
      title="Protobuf to JSON"
      description="Parse Protocol Buffer definitions and generate sample JSON."
      icon={<Code2 className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Proto Definition">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            rows={12} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="message User { ... }" />
          <button onClick={handleConvert}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Code2 className="h-4 w-4" /> Convert
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title="JSON Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "// JSON will appear here"}</pre>
        </ToolCard>
      </div>
      {messages.length > 0 && (
        <ToolCard title="Parsed Messages">
          {messages.map((m, i) => (
            <div key={i} className="mb-3">
              <p className="text-sm font-bold mb-1">{m.name} ({m.fields.length} fields)</p>
              <div className="space-y-0.5">
                {m.fields.map((f, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-muted-foreground w-6 text-right">{f.number}</span>
                    <span className="text-blue-400 w-20">{f.type}</span>
                    <span className="text-emerald-400">{f.name}</span>
                    {f.repeated && <span className="px-1 py-0.5 rounded bg-purple-500/20 text-purple-400">repeated</span>}
                    {f.optional && <span className="px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">optional</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </ToolCard>
      )}
    </ToolShell>
  );
}
