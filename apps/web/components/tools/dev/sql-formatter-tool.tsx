"use client";

import { useState, useCallback } from "react";
import { Database } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

const SAMPLE_SQL = `SELECT u.id, u.name, u.email, o.total FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE u.active = 1 AND o.created_at > '2024-01-01' ORDER BY o.total DESC LIMIT 10;`;

type SqlDialect = "sql" | "mysql" | "postgresql" | "sqlite";

export default function SqlFormatterTool() {
  const [input, setInput] = useState(SAMPLE_SQL);
  const [dialect, setDialect] = useState<SqlDialect>("sql");
  const [indentSize, setIndentSize] = useState(2);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleFormat = useCallback(async () => {
    setError(null);
    try {
      const { format } = await import("sql-formatter");
      const formatted = format(input, {
        language: dialect,
        tabWidth: indentSize,
        keywordCase: "upper",
      });
      setOutput(formatted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Formatting failed");
    }
  }, [input, dialect, indentSize]);

  return (
    <ToolShell
      title="SQL Formatter"
      description="Format and beautify SQL queries with dialect-aware formatting."
      icon={<Database className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="SQL Input">
          <textarea
            value={input} onChange={(e) => setInput(e.target.value)}
            rows={10}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="SELECT * FROM users WHERE..."
          />
          <div className="flex flex-wrap items-center gap-3">
            <select value={dialect} onChange={(e) => setDialect(e.target.value as SqlDialect)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              <option value="sql">Standard SQL</option>
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="sqlite">SQLite</option>
            </select>
            <div className="flex items-center gap-1">
              <label className="text-xs">Indent:</label>
              <select value={indentSize} onChange={(e) => setIndentSize(Number(e.target.value))}
                className="rounded-md border border-input bg-background px-2 py-1 text-sm">
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
              </select>
            </div>
            <button onClick={handleFormat}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
              <Database className="h-4 w-4" /> Format
            </button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title="Formatted Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "-- Formatted SQL will appear here"}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
