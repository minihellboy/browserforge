"use client";

import { useState, useCallback } from "react";
import { Terminal } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type Lang = "javascript" | "python";

interface ParsedCurl {
  url: string;
  method: string;
  headers: Record<string, string>;
  data?: string;
}

function parseCurl(cmd: string): ParsedCurl {
  const result: ParsedCurl = { url: "", method: "GET", headers: {} };
  const normalized = cmd.replace(/\\\n/g, " ").trim();

  // Remove 'curl' prefix
  let s = normalized.replace(/^curl\s+/, "");

  // Extract method
  const methodMatch = s.match(/-X\s+(\w+)/);
  if (methodMatch) {
    result.method = methodMatch[1].toUpperCase();
    s = s.replace(/-X\s+\w+/, "");
  }

  // Extract headers
  const headerRegex = /-H\s+['"]([^'"]+)['"]/g;
  let hm;
  while ((hm = headerRegex.exec(s)) !== null) {
    const colonIdx = hm[1].indexOf(":");
    if (colonIdx > 0) {
      const key = hm[1].slice(0, colonIdx).trim();
      const val = hm[1].slice(colonIdx + 1).trim();
      result.headers[key] = val;
    }
  }
  s = s.replace(/-H\s+['"][^'"]+['"]/g, "");

  // Extract data
  const dataMatch = s.match(/(?:-d|--data|--data-raw)\s+['"]([^'"]*)['"]/);
  if (dataMatch) {
    result.data = dataMatch[1];
    if (!methodMatch) result.method = "POST";
    s = s.replace(/(?:-d|--data|--data-raw)\s+['"][^'"]*['"]/, "");
  }

  // Extract URL
  const urlMatch = s.match(/['"]?(https?:\/\/[^\s'"]+)['"]?/);
  if (urlMatch) {
    result.url = urlMatch[1];
  } else {
    // Try unquoted URL
    const parts = s.trim().split(/\s+/);
    const url = parts.find(p => p.match(/^https?:\/\//));
    if (url) result.url = url.replace(/['"]/g, "");
  }

  if (!result.url) throw new Error("Could not find URL in curl command");
  return result;
}

function toJavaScript(parsed: ParsedCurl): string {
  const lines: string[] = [];
  const hasHeaders = Object.keys(parsed.headers).length > 0;

  lines.push(`const response = await fetch("${parsed.url}", {`);
  lines.push(`  method: "${parsed.method}",`);

  if (hasHeaders) {
    lines.push("  headers: {");
    for (const [key, val] of Object.entries(parsed.headers)) {
      lines.push(`    "${key}": "${val}",`);
    }
    lines.push("  },");
  }

  if (parsed.data) {
    let bodyStr: string;
    try {
      JSON.parse(parsed.data);
      bodyStr = `  body: JSON.stringify(${parsed.data}),`;
    } catch {
      bodyStr = `  body: "${parsed.data}",`;
    }
    lines.push(bodyStr);
  }

  lines.push("});");
  lines.push("");
  lines.push("const data = await response.json();");
  lines.push("console.log(data);");
  return lines.join("\n");
}

function toPython(parsed: ParsedCurl): string {
  const lines: string[] = [];
  lines.push("import requests");
  lines.push("");

  const hasHeaders = Object.keys(parsed.headers).length > 0;

  if (hasHeaders) {
    lines.push("headers = {");
    for (const [key, val] of Object.entries(parsed.headers)) {
      lines.push(`    "${key}": "${val}",`);
    }
    lines.push("}");
    lines.push("");
  }

  const method = parsed.method.toLowerCase();
  let call = `response = requests.${method}("${parsed.url}"`;
  if (hasHeaders) call += ", headers=headers";

  if (parsed.data) {
    try {
      JSON.parse(parsed.data);
      lines.push(`data = ${parsed.data}`);
      lines.push("");
      call += ", json=data";
    } catch {
      call += `, data="${parsed.data}"`;
    }
  }

  call += ")";
  lines.push(call);
  lines.push("print(response.json())");
  return lines.join("\n");
}

export default function CurlToCode() {
  const [curl, setCurl] = useState(`curl -X POST 'https://api.example.com/users' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer token123' \\\n  -d '{"name": "John", "email": "john@example.com"}'`);
  const [lang, setLang] = useState<Lang>("javascript");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(() => {
    setError(null);
    try {
      const parsed = parseCurl(curl);
      const code = lang === "javascript" ? toJavaScript(parsed) : toPython(parsed);
      setOutput(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse curl command");
    }
  }, [curl, lang]);

  return (
    <ToolShell
      title="cURL to Code"
      description="Convert cURL commands to JavaScript (fetch) or Python (requests)."
      icon={<Terminal className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="cURL Command">
          <textarea value={curl} onChange={(e) => setCurl(e.target.value)}
            rows={8}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="curl https://api.example.com/data" />
          <div className="flex items-center gap-3">
            <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm">
              <option value="javascript">JavaScript (fetch)</option>
              <option value="python">Python (requests)</option>
            </select>
            <button onClick={handleConvert}
              className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
              <Terminal className="h-4 w-4" /> Convert
            </button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </ToolCard>
        <ToolCard title={`${lang === "javascript" ? "JavaScript" : "Python"} Output`}>
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "// Code will appear here"}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
