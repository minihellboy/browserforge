"use client";

import { useState, useCallback } from "react";
import { FileCode } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

const SAMPLE = `# TOML Example
title = "My Config"
[database]
server = "192.168.1.1"
ports = [ 8000, 8001, 8002 ]
connection_max = 5000
enabled = true
[servers]
[servers.alpha]
ip = "10.0.0.1"
dc = "eqdc10"
[servers.beta]
ip = "10.0.0.2"
dc = "eqdc10"`;

function formatToml(input: string): string {
  const lines = input.split("\n");
  const result: string[] = [];
  let prevWasSection = false;
  let prevWasComment = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      if (result.length > 0 && result[result.length - 1] !== "") {
        result.push("");
      }
      continue;
    }

    // Comment
    if (line.startsWith("#")) {
      if (!prevWasComment && result.length > 0 && result[result.length - 1] !== "") {
        result.push("");
      }
      result.push(line);
      prevWasSection = false;
      prevWasComment = true;
      continue;
    }

    prevWasComment = false;

    // Section header
    if (line.startsWith("[")) {
      if (result.length > 0 && result[result.length - 1] !== "") {
        result.push("");
      }
      result.push(line);
      prevWasSection = true;
      continue;
    }

    // Key-value pair: normalize spacing around =
    const eqIdx = line.indexOf("=");
    if (eqIdx > 0) {
      const key = line.slice(0, eqIdx).trim();
      let value = line.slice(eqIdx + 1).trim();

      // Format arrays
      if (value.startsWith("[")) {
        value = value.replace(/\[\s*/, "[ ").replace(/\s*\]/, " ]").replace(/\s*,\s*/g, ", ");
      }

      result.push(`${key} = ${value}`);
      prevWasSection = false;
    } else {
      result.push(line);
      prevWasSection = false;
    }
  }

  // Remove trailing empty lines
  while (result.length > 0 && result[result.length - 1] === "") {
    result.pop();
  }

  return result.join("\n") + "\n";
}

function validateToml(input: string): string[] {
  const errors: string[] = [];
  const lines = input.split("\n");

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    if (trimmed.startsWith("[")) {
      if (!trimmed.endsWith("]")) {
        errors.push(`Line ${i + 1}: Unclosed section header`);
      }
      return;
    }

    if (!trimmed.includes("=") && !trimmed.startsWith("[")) {
      errors.push(`Line ${i + 1}: Missing '=' in key-value pair`);
    }
  });

  return errors;
}

export default function TomlFormatter() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const handleFormat = useCallback(() => {
    const errs = validateToml(input);
    setErrors(errs);
    if (errs.length === 0) {
      setOutput(formatToml(input));
    }
  }, [input]);

  return (
    <ToolShell
      title="TOML Formatter"
      description="Format and validate TOML configuration files."
      icon={<FileCode className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="TOML Input">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            rows={12} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
            placeholder="# TOML config" />
          <button onClick={handleFormat}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <FileCode className="h-4 w-4" /> Format
          </button>
          {errors.length > 0 && (
            <div className="space-y-1">
              {errors.map((e, i) => <p key={i} className="text-xs text-destructive">{e}</p>)}
            </div>
          )}
        </ToolCard>
        <ToolCard title="Formatted Output">
          <div className="flex justify-end"><CopyButton value={output} /></div>
          <pre className="text-sm font-mono whitespace-pre-wrap text-emerald-400 min-h-[200px]">{output || "# Formatted TOML will appear here"}</pre>
        </ToolCard>
      </div>
    </ToolShell>
  );
}
