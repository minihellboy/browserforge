"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FLAGS = [
  { key: "g", label: "Global", desc: "Find all matches" },
  { key: "i", label: "Case-insensitive", desc: "Ignore case" },
  { key: "m", label: "Multiline", desc: "^ and $ match line start/end" },
  { key: "s", label: "DotAll", desc: ". matches newlines" },
  { key: "u", label: "Unicode", desc: "Enable Unicode support" },
];

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("gm");
  const [testString, setTestString] = useState("");

  const toggleFlag = (f: string) => {
    setFlags((prev) => prev.includes(f) ? prev.replace(f, "") : prev + f);
  };

  const result = useMemo(() => {
    if (!pattern) return { matches: [], error: null };
    try {
      const regex = new RegExp(pattern, flags);
      const matches: { match: string; index: number; groups: Record<string, string> }[] = [];
      let m;
      if (flags.includes("g")) {
        while ((m = regex.exec(testString)) !== null) {
          matches.push({ match: m[0], index: m.index, groups: m.groups || {} });
          if (m.index === regex.lastIndex) regex.lastIndex++;
        }
      } else {
        m = regex.exec(testString);
        if (m) matches.push({ match: m[0], index: m.index, groups: m.groups || {} });
      }
      return { matches, error: null };
    } catch (e: any) {
      return { matches: [], error: e.message };
    }
  }, [pattern, flags, testString]);

  const highlighted = useMemo(() => {
    if (!pattern || !testString || result.error) return null;
    try {
      const regex = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      let lastIdx = 0;
      const parts: { text: string; isMatch: boolean }[] = [];
      let m;
      while ((m = regex.exec(testString)) !== null) {
        if (m.index > lastIdx) parts.push({ text: testString.slice(lastIdx, m.index), isMatch: false });
        parts.push({ text: m[0], isMatch: true });
        lastIdx = m.index + m[0].length;
        if (m.index === regex.lastIndex) regex.lastIndex++;
      }
      if (lastIdx < testString.length) parts.push({ text: testString.slice(lastIdx), isMatch: false });
      return parts;
    } catch {
      return null;
    }
  }, [pattern, flags, testString, result.error]);

  return (
    <ToolShell title="Regex Tester" description="Test regular expressions with live matching, groups, and highlighting">
      <ToolCard title="Pattern">
        <div className="flex gap-2 items-center">
          <span className="text-muted-foreground font-mono">/</span>
          <Input className="flex-1 font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="[a-z]+" />
          <span className="text-muted-foreground font-mono">/</span>
          <span className="font-mono text-green-400">{flags}</span>
        </div>
        <div className="flex gap-2 mt-2">
          {FLAGS.map((f) => (
            <button key={f.key} onClick={() => toggleFlag(f.key)} title={f.desc} className={cn("px-2 py-1 rounded text-xs font-mono", flags.includes(f.key) ? "bg-green-500/20 text-green-400" : "bg-secondary text-muted-foreground")}>{f.key}</button>
          ))}
        </div>
      </ToolCard>

      {result.error && <div className="text-destructive text-sm p-3 glass rounded-lg">{result.error}</div>}

      <ToolCard title="Test String">
        <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={testString} onChange={(e) => setTestString(e.target.value)} placeholder="Enter test string..." />
      </ToolCard>

      {highlighted && highlighted.length > 0 && (
        <ToolCard title="Highlighted Matches">
          <pre className="font-mono text-sm whitespace-pre-wrap">
            {highlighted.map((part, i) => (
              <span key={i} className={part.isMatch ? "bg-green-500/30 text-green-300 rounded px-0.5" : ""}>{part.text}</span>
            ))}
          </pre>
        </ToolCard>
      )}

      {result.matches.length > 0 && (
        <ToolCard title={`${result.matches.length} Match${result.matches.length !== 1 ? "es" : ""}`}>
          <div className="space-y-2 max-h-[300px] overflow-auto">
            {result.matches.map((m, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground w-8">#{i + 1}</span>
                <code className="bg-green-500/10 text-green-400 px-2 py-0.5 rounded">{m.match}</code>
                <span className="text-muted-foreground">index {m.index}</span>
                {Object.keys(m.groups).length > 0 && (
                  <span className="text-xs text-muted-foreground">groups: {JSON.stringify(m.groups)}</span>
                )}
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
