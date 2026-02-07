"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Link } from "lucide-react";

const TRANSLITERATION: Record<string, string> = {
  "a": "a", "e": "e", "i": "i", "o": "o", "u": "u",
  "\u00e0": "a", "\u00e1": "a", "\u00e2": "a", "\u00e3": "a", "\u00e4": "a", "\u00e5": "a",
  "\u00e8": "e", "\u00e9": "e", "\u00ea": "e", "\u00eb": "e",
  "\u00ec": "i", "\u00ed": "i", "\u00ee": "i", "\u00ef": "i",
  "\u00f2": "o", "\u00f3": "o", "\u00f4": "o", "\u00f5": "o", "\u00f6": "o",
  "\u00f9": "u", "\u00fa": "u", "\u00fb": "u", "\u00fc": "u",
  "\u00f1": "n", "\u00e7": "c", "\u00df": "ss",
  "\u00e6": "ae", "\u0153": "oe",
  "\u00f0": "d", "\u00fe": "th",
};

function slugify(text: string, separator = "-"): string {
  let result = text.toLowerCase();
  result = result.split("").map((c) => TRANSLITERATION[c] || c).join("");
  result = result.replace(/[^\w\s-]/g, "");
  result = result.replace(/[\s_]+/g, separator);
  result = result.replace(new RegExp(`${separator}+`, "g"), separator);
  result = result.replace(new RegExp(`^${separator}|${separator}$`, "g"), "");
  return result;
}

export default function SlugGenTool() {
  const [input, setInput] = useState("");
  const [separator, setSeparator] = useState("-");

  const slug = useMemo(() => slugify(input, separator), [input, separator]);

  return (
    <ToolShell title="Slug Generator" description="Generate URL-friendly slugs with Unicode transliteration" icon={<Link className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[100px] bg-transparent text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to slugify..." />
        <div className="flex items-center gap-2 mt-2">
          <label className="text-sm text-muted-foreground">Separator:</label>
          <select className="bg-secondary rounded px-2 py-1 text-sm" value={separator} onChange={(e) => setSeparator(e.target.value)}>
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
            <option value=".">Dot (.)</option>
          </select>
        </div>
      </ToolCard>

      {slug && (
        <ToolCard title="Slug">
          <div className="flex items-center justify-between">
            <pre className="font-mono text-sm text-green-400">{slug}</pre>
            <CopyButton value={slug} />
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            {slug.length} characters
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
