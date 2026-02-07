"use client";

import { useState, useCallback, useEffect } from "react";
import { Fingerprint, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { nanoid, customAlphabet } from "nanoid";

const ALPHABETS: Record<string, string> = {
  default: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-",
  alphanumeric: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  lowercase: "0123456789abcdefghijklmnopqrstuvwxyz",
  hex: "0123456789abcdef",
  numbers: "0123456789",
  custom: "",
};

export default function NanoIDGeneratorPage() {
  const [id, setId] = useState("");
  const [size, setSize] = useState(21);
  const [alphabetType, setAlphabetType] = useState("default");
  const [customAlpha, setCustomAlpha] = useState("");
  const [count, setCount] = useState(1);
  const [ids, setIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    const alphabet = alphabetType === "custom" ? customAlpha : ALPHABETS[alphabetType];
    if (!alphabet || alphabet.length < 2) {
      setId("Alphabet must have at least 2 characters");
      setIds([]);
      return;
    }

    const gen = alphabetType === "default" ? () => nanoid(size) : () => customAlphabet(alphabet, size)();

    if (count === 1) {
      setId(gen());
      setIds([]);
    } else {
      const generated = Array.from({ length: count }, gen);
      setIds(generated);
      setId(generated[0]);
    }
  }, [size, alphabetType, customAlpha, count]);

  useEffect(() => { generate(); }, []);

  const handleCopy = (text: string) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const allText = ids.length > 0 ? ids.join("\n") : id;

  return (
    <ToolShell title="NanoID Generator" description="Generate compact, URL-friendly unique identifiers with configurable alphabet and length" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted-foreground w-20">Size:</label>
            <input type="range" min={6} max={64} value={size} onChange={(e) => setSize(Number(e.target.value))} className="flex-1 accent-green-500" />
            <span className="text-sm font-mono w-8 text-right">{size}</span>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted-foreground w-20">Count:</label>
            <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
              className="w-20 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/50" />
          </div>
          <div className="space-y-2">
            <span className="text-sm text-muted-foreground">Alphabet:</span>
            <div className="flex flex-wrap gap-2">
              {Object.keys(ALPHABETS).map((key) => (
                <button key={key} onClick={() => setAlphabetType(key)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${alphabetType === key ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
                  {key}
                </button>
              ))}
            </div>
            {alphabetType === "custom" && (
              <input type="text" value={customAlpha} onChange={(e) => setCustomAlpha(e.target.value)}
                placeholder="Enter custom alphabet characters..."
                className="w-full bg-background border border-border rounded-lg p-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
            )}
          </div>
        </div>
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate
        </button>
      </div>

      <ToolCard title="NanoID">
        {ids.length > 0 ? (
          <div className="space-y-2">
            <div className="flex justify-end">
              <button onClick={() => handleCopy(allText)} className="text-xs text-muted-foreground hover:text-foreground">
                {copied ? "Copied!" : "Copy all"}
              </button>
            </div>
            <div className="bg-background border border-border rounded-lg p-3 max-h-[300px] overflow-y-auto">
              {ids.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-1 group">
                  <code className="text-sm font-mono">{item}</code>
                  <button onClick={() => handleCopy(item)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-secondary transition-all">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input readOnly value={id} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
            <button onClick={() => handleCopy(id)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
