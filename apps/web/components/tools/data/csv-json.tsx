"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function csvToJson(csv: string, delimiter: string, hasHeaders: boolean, trim: boolean): string {
  const lines = csv.split("\n").filter((l) => l.trim());
  if (lines.length === 0) return "[]";

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(trim ? current.trim() : current);
        current = "";
      } else {
        current += char;
      }
    }
    result.push(trim ? current.trim() : current);
    return result;
  };

  if (hasHeaders) {
    const headers = parseLine(lines[0]);
    const data = lines.slice(1).map((line) => {
      const values = parseLine(line);
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || "";
      });
      return obj;
    });
    return JSON.stringify(data, null, 2);
  } else {
    const data = lines.map(parseLine);
    return JSON.stringify(data, null, 2);
  }
}

function jsonToCsv(jsonStr: string, delimiter: string): string {
  const data = JSON.parse(jsonStr);
  if (!Array.isArray(data) || data.length === 0) return "";

  if (typeof data[0] === "object" && !Array.isArray(data[0])) {
    const headers = [...new Set(data.flatMap((row: any) => Object.keys(row)))];
    const csvRows = [
      headers.map(escapeCSV).join(delimiter),
      ...data.map((row: any) =>
        headers.map((h) => escapeCSV(String(row[h] ?? ""))).join(delimiter)
      ),
    ];
    return csvRows.join("\n");
  }

  return data.map((row: any) =>
    Array.isArray(row) ? row.map(escapeCSV).join(delimiter) : escapeCSV(String(row))
  ).join("\n");
}

function escapeCSV(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export default function CsvJsonTool() {
  const [mode, setMode] = useState<"csv-to-json" | "json-to-csv">("csv-to-json");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [hasHeaders, setHasHeaders] = useState(true);
  const [trimValues, setTrimValues] = useState(true);

  const convert = () => {
    setError("");
    try {
      setOutput(
        mode === "csv-to-json"
          ? csvToJson(input, delimiter, hasHeaders, trimValues)
          : jsonToCsv(input, delimiter)
      );
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="CSV / JSON Converter" description="Convert between CSV and JSON with configurable options" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="csv-to-json">CSV to JSON</TabsTrigger>
          <TabsTrigger value="json-to-csv">JSON to CSV</TabsTrigger>
        </TabsList>
      </Tabs>

      <ToolCard title="Options">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Delimiter:</label>
            <Input className="w-16" value={delimiter} onChange={(e) => setDelimiter(e.target.value || ",")} />
          </div>
          {mode === "csv-to-json" && (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={hasHeaders} onChange={(e) => setHasHeaders(e.target.checked)} className="rounded" />
                First row as headers
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={trimValues} onChange={(e) => setTrimValues(e.target.checked)} className="rounded" />
                Trim values
              </label>
            </>
          )}
        </div>
      </ToolCard>

      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "csv-to-json" ? "name,age,city\nAlice,30,NYC" : '[{"name":"Alice","age":30}]'} />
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
