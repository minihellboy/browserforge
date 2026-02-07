"use client";

import { useState, useCallback } from "react";
import { Shield, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

interface Directive {
  name: string;
  values: string[];
  issues: { severity: "error" | "warning" | "info"; message: string }[];
}

const KNOWN_DIRECTIVES = [
  "default-src", "script-src", "style-src", "img-src", "font-src", "connect-src",
  "media-src", "object-src", "frame-src", "child-src", "worker-src", "frame-ancestors",
  "form-action", "base-uri", "manifest-src", "plugin-types", "sandbox", "report-uri",
  "report-to", "upgrade-insecure-requests", "block-all-mixed-content",
];

function parseCSP(header: string): Directive[] {
  const directives: Directive[] = [];
  const parts = header.split(";").map(s => s.trim()).filter(Boolean);

  for (const part of parts) {
    const tokens = part.split(/\s+/);
    const name = tokens[0].toLowerCase();
    const values = tokens.slice(1);
    const issues: Directive["issues"] = [];

    if (!KNOWN_DIRECTIVES.includes(name)) {
      issues.push({ severity: "warning", message: `Unknown directive: ${name}` });
    }

    // Check for unsafe values
    if (values.includes("'unsafe-inline'")) {
      issues.push({ severity: "error", message: "Uses 'unsafe-inline' - allows inline scripts/styles, defeating XSS protection" });
    }
    if (values.includes("'unsafe-eval'")) {
      issues.push({ severity: "error", message: "Uses 'unsafe-eval' - allows eval(), reducing security" });
    }
    if (values.some(v => v === "*")) {
      issues.push({ severity: "error", message: "Uses wildcard (*) - allows loading from any source" });
    }
    if (values.some(v => v === "http:")) {
      issues.push({ severity: "warning", message: "Allows HTTP sources - vulnerable to MITM attacks" });
    }
    if (values.some(v => v === "data:") && (name === "script-src" || name === "default-src")) {
      issues.push({ severity: "warning", message: "Allows data: URIs in script sources" });
    }
    if (values.some(v => v.includes("*") && v !== "*" && v.startsWith("*."))) {
      issues.push({ severity: "info", message: "Uses subdomain wildcards" });
    }
    if (values.includes("'none'") && values.length > 1) {
      issues.push({ severity: "warning", message: "'none' used with other values - 'none' will be ignored" });
    }

    directives.push({ name, values, issues });
  }

  return directives;
}

function checkMissing(directives: Directive[]): string[] {
  const names = directives.map(d => d.name);
  const missing: string[] = [];

  if (!names.includes("default-src")) missing.push("Missing 'default-src' - no fallback policy");
  if (!names.includes("script-src") && !names.includes("default-src")) missing.push("Missing 'script-src' - scripts unrestricted");
  if (!names.includes("object-src")) missing.push("Missing 'object-src' - plugins unrestricted (set to 'none')");
  if (!names.includes("base-uri")) missing.push("Missing 'base-uri' - base tag injection possible");
  if (!names.includes("frame-ancestors")) missing.push("Missing 'frame-ancestors' - clickjacking possible");

  return missing;
}

export default function CspEvaluator() {
  const [input, setInput] = useState("default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.example.com; style-src 'self' 'unsafe-inline'; img-src * data:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.example.com");
  const [directives, setDirectives] = useState<Directive[]>([]);
  const [missing, setMissing] = useState<string[]>([]);

  const handleEvaluate = useCallback(() => {
    const parsed = parseCSP(input);
    setDirectives(parsed);
    setMissing(checkMissing(parsed));
  }, [input]);

  const totalIssues = directives.reduce((s, d) => s + d.issues.length, 0) + missing.length;
  const errorCount = directives.reduce((s, d) => s + d.issues.filter(i => i.severity === "error").length, 0);

  return (
    <ToolShell
      title="CSP Evaluator"
      description="Evaluate Content Security Policy headers for common issues."
      icon={<Shield className="h-6 w-6" />}
    >
      <ToolCard title="CSP Header">
        <textarea value={input} onChange={(e) => setInput(e.target.value)}
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="default-src 'self'; script-src 'self' https://cdn.example.com" />
        <button onClick={handleEvaluate}
          className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
          <Shield className="h-4 w-4" /> Evaluate
        </button>
      </ToolCard>
      {directives.length > 0 && (
        <>
          <div className="flex gap-3 text-sm">
            <span>{directives.length} directives</span>
            <span className={totalIssues > 0 ? "text-amber-400" : "text-emerald-400"}>
              {totalIssues} issues ({errorCount} errors)
            </span>
          </div>
          {missing.length > 0 && (
            <ToolCard title="Missing Directives">
              {missing.map((m, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-amber-400">
                  <AlertTriangle className="h-3 w-3 shrink-0" /> {m}
                </div>
              ))}
            </ToolCard>
          )}
          {directives.map((d, i) => (
            <ToolCard key={i}>
              <div className="flex items-center gap-2 mb-2">
                {d.issues.length === 0 ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : d.issues.some(i => i.severity === "error") ? (
                  <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                )}
                <span className="text-sm font-mono font-bold">{d.name}</span>
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                {d.values.map((v, j) => {
                  const isDangerous = ["'unsafe-inline'", "'unsafe-eval'", "*", "http:", "data:"].includes(v);
                  return (
                    <span key={j} className={`px-1.5 py-0.5 rounded text-xs font-mono ${
                      isDangerous ? "bg-red-500/20 text-red-400" : "bg-secondary text-muted-foreground"
                    }`}>{v}</span>
                  );
                })}
              </div>
              {d.issues.map((issue, j) => (
                <div key={j} className={`text-xs flex items-start gap-1 ${
                  issue.severity === "error" ? "text-red-400" : issue.severity === "warning" ? "text-amber-400" : "text-blue-400"
                }`}>
                  <span className="font-medium uppercase">{issue.severity}:</span>
                  <span>{issue.message}</span>
                </div>
              ))}
            </ToolCard>
          ))}
        </>
      )}
    </ToolShell>
  );
}
