"use client";

import { useState, useCallback } from "react";
import { Database } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  defaultVal?: string;
}

interface TableDef {
  name: string;
  columns: Column[];
}

function parseSql(sql: string): TableDef[] {
  const tables: TableDef[] = [];
  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)[`"']?\s*\(([\s\S]*?)\)\s*;?/gi;
  let match;

  while ((match = tableRegex.exec(sql)) !== null) {
    const tableName = match[1];
    const body = match[2];
    const columns: Column[] = [];

    const lines = body.split(",").map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      // Skip constraints
      if (/^\s*(PRIMARY|FOREIGN|UNIQUE|INDEX|KEY|CONSTRAINT|CHECK)/i.test(line)) continue;

      const colMatch = line.match(/^[`"']?(\w+)[`"']?\s+(\w+(?:\([^)]*\))?)/i);
      if (colMatch) {
        const name = colMatch[1];
        const type = colMatch[2].toUpperCase();
        const nullable = !/NOT\s+NULL/i.test(line);
        const primaryKey = /PRIMARY\s+KEY/i.test(line);
        const defaultMatch = line.match(/DEFAULT\s+([^\s,]+)/i);

        columns.push({
          name,
          type,
          nullable,
          primaryKey,
          defaultVal: defaultMatch ? defaultMatch[1] : undefined,
        });
      }
    }
    tables.push({ name: tableName, columns });
  }
  return tables;
}

function sqlTypeToJsonType(sqlType: string): string {
  const t = sqlType.toUpperCase();
  if (/INT|SERIAL|BIGINT|SMALLINT|TINYINT/.test(t)) return "integer";
  if (/FLOAT|DOUBLE|DECIMAL|NUMERIC|REAL/.test(t)) return "number";
  if (/BOOL/.test(t)) return "boolean";
  if (/TEXT|VARCHAR|CHAR|CLOB|STRING/.test(t)) return "string";
  if (/DATE|TIME|TIMESTAMP/.test(t)) return "string";
  if (/BLOB|BINARY|BYTEA/.test(t)) return "string";
  if (/JSON/.test(t)) return "object";
  return "string";
}

function toJsonSchema(table: TableDef): object {
  const properties: Record<string, any> = {};
  const required: string[] = [];

  for (const col of table.columns) {
    const jsonType = sqlTypeToJsonType(col.type);
    properties[col.name] = {
      type: col.nullable ? [jsonType, "null"] : jsonType,
      ...(col.primaryKey ? { description: "Primary Key" } : {}),
      ...(col.defaultVal ? { default: col.defaultVal.replace(/'/g, "") } : {}),
    };
    if (!col.nullable) required.push(col.name);
  }

  return {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: table.name,
    type: "object",
    properties,
    required,
  };
}

const SAMPLE = `CREATE TABLE users (
  id INT PRIMARY KEY NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  age INT DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP NOT NULL
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending'
);`;

export default function SqlToJson() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [tables, setTables] = useState<TableDef[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(() => {
    setError(null);
    try {
      const parsed = parseSql(input);
      if (parsed.length === 0) throw new Error("No CREATE TABLE statements found");
      setTables(parsed);
      const schemas = parsed.map(t => toJsonSchema(t));
      setOutput(JSON.stringify(schemas.length === 1 ? schemas[0] : schemas, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Parse failed");
    }
  }, [input]);

  return (
    <ToolShell
      title="SQL to JSON Schema"
      description="Generate JSON Schema from SQL CREATE TABLE statements."
      icon={<Database className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="SQL Input">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            rows={12} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="CREATE TABLE users (..." />
          <button onClick={handleConvert}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Database className="h-4 w-4" /> Convert
          </button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title="JSON Schema Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "// JSON Schema will appear here"}</pre>
        </ToolCard>
      </div>
      {tables.length > 0 && (
        <ToolCard title="Parsed Tables">
          {tables.map((t, i) => (
            <div key={i} className="mb-3">
              <p className="text-sm font-bold mb-1">{t.name} ({t.columns.length} columns)</p>
              <div className="space-y-0.5">
                {t.columns.map((c, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-emerald-400 w-24">{c.name}</span>
                    <span className="text-muted-foreground w-20">{c.type}</span>
                    {c.primaryKey && <span className="px-1 py-0.5 rounded bg-amber-500/20 text-amber-400">PK</span>}
                    {!c.nullable && <span className="px-1 py-0.5 rounded bg-red-500/20 text-red-400">NOT NULL</span>}
                    {c.defaultVal && <span className="text-muted-foreground">= {c.defaultVal}</span>}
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
