"use client";

import { useState, useCallback, useEffect } from "react";
import { KeyRound, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

type PasswordMode = "random" | "words" | "pin" | "blocks";

const CHARSETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

const WORD_LIST = [
  "apple", "brave", "cloud", "delta", "eagle", "flame", "globe", "hover",
  "ivory", "jolly", "knife", "lemon", "maple", "noble", "ocean", "pearl",
  "quest", "river", "storm", "tiger", "unity", "vivid", "whale", "xenon",
  "yacht", "zebra", "alpha", "blaze", "crane", "drift", "ember", "frost",
  "grace", "hazel", "index", "jewel", "karma", "lunar", "magic", "nerve",
  "orbit", "pixel", "quake", "reign", "solar", "torch", "ultra", "vigor",
  "wings", "zeros", "amber", "bloom", "chase", "dream", "exact", "flash",
  "glyph", "haste", "irony", "joker", "knack", "lucid", "mirth", "nexus",
];

function cryptoRandom(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

function generateRandom(length: number, options: Record<string, boolean>): string {
  let charset = "";
  if (options.uppercase) charset += CHARSETS.uppercase;
  if (options.lowercase) charset += CHARSETS.lowercase;
  if (options.digits) charset += CHARSETS.digits;
  if (options.symbols) charset += CHARSETS.symbols;
  if (!charset) charset = CHARSETS.lowercase + CHARSETS.digits;
  return Array.from({ length }, () => charset[cryptoRandom(charset.length)]).join("");
}

function generateWords(count: number, separator: string, capitalize: boolean): string {
  const words = Array.from({ length: count }, () => {
    const word = WORD_LIST[cryptoRandom(WORD_LIST.length)];
    return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
  });
  return words.join(separator);
}

function generatePIN(length: number): string {
  return Array.from({ length }, () => cryptoRandom(10).toString()).join("");
}

function generateBlocks(blockCount: number, blockSize: number, separator: string): string {
  const chars = CHARSETS.uppercase + CHARSETS.digits;
  const blocks = Array.from({ length: blockCount }, () =>
    Array.from({ length: blockSize }, () => chars[cryptoRandom(chars.length)]).join("")
  );
  return blocks.join(separator);
}

function estimateEntropy(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  return pool > 0 ? Math.round(password.length * Math.log2(pool)) : 0;
}

export default function PasswordGeneratorPage() {
  const [mode, setMode] = useState<PasswordMode>("random");
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  // Random mode options
  const [length, setLength] = useState(20);
  const [charOptions, setCharOptions] = useState({ uppercase: true, lowercase: true, digits: true, symbols: true });

  // Words mode options
  const [wordCount, setWordCount] = useState(5);
  const [wordSeparator, setWordSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);

  // PIN mode
  const [pinLength, setPinLength] = useState(6);

  // Blocks mode
  const [blockCount, setBlockCount] = useState(4);
  const [blockSize, setBlockSize] = useState(4);
  const [blockSeparator, setBlockSeparator] = useState("-");

  const generate = useCallback(() => {
    switch (mode) {
      case "random": setPassword(generateRandom(length, charOptions)); break;
      case "words": setPassword(generateWords(wordCount, wordSeparator, capitalize)); break;
      case "pin": setPassword(generatePIN(pinLength)); break;
      case "blocks": setPassword(generateBlocks(blockCount, blockSize, blockSeparator)); break;
    }
  }, [mode, length, charOptions, wordCount, wordSeparator, capitalize, pinLength, blockCount, blockSize, blockSeparator]);

  useEffect(() => { generate(); }, [generate]);

  const handleCopy = () => { navigator.clipboard.writeText(password); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const entropy = estimateEntropy(password);
  const strengthLabel = entropy < 40 ? "Weak" : entropy < 60 ? "Fair" : entropy < 80 ? "Strong" : "Very Strong";
  const strengthColor = entropy < 40 ? "text-red-500" : entropy < 60 ? "text-yellow-500" : entropy < 80 ? "text-green-500" : "text-green-400";

  return (
    <ToolShell title="Random Password Generator" description="Generate secure random passwords, passphrases, PINs, and block codes" icon={<KeyRound className="h-6 w-6" />}>
      <ToolCard title="Mode">
        <div className="flex gap-2">
          {([["random", "Random"], ["words", "Words"], ["pin", "PIN"], ["blocks", "Blocks"]] as const).map(([m, label]) => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${mode === m ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >{label}</button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Options">
        {mode === "random" && (
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-16">Length:</label>
              <input type="range" min={8} max={128} value={length} onChange={(e) => setLength(Number(e.target.value))} className="flex-1 accent-green-500" />
              <span className="text-sm font-mono w-8 text-right">{length}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {(Object.keys(CHARSETS) as (keyof typeof CHARSETS)[]).map((key) => (
                <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={charOptions[key]} onChange={(e) => setCharOptions({ ...charOptions, [key]: e.target.checked })}
                    className="rounded accent-green-500" />
                  {key[0].toUpperCase() + key.slice(1)}
                </label>
              ))}
            </div>
          </div>
        )}
        {mode === "words" && (
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-16">Words:</label>
              <input type="range" min={3} max={12} value={wordCount} onChange={(e) => setWordCount(Number(e.target.value))} className="flex-1 accent-green-500" />
              <span className="text-sm font-mono w-8 text-right">{wordCount}</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-16">Separator:</label>
              <input type="text" value={wordSeparator} onChange={(e) => setWordSeparator(e.target.value)} maxLength={3}
                className="w-16 bg-background border border-border rounded px-2 py-1 text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-green-500/50" />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={capitalize} onChange={(e) => setCapitalize(e.target.checked)} className="rounded accent-green-500" />
              Capitalize words
            </label>
          </div>
        )}
        {mode === "pin" && (
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted-foreground w-16">Length:</label>
            <input type="range" min={4} max={12} value={pinLength} onChange={(e) => setPinLength(Number(e.target.value))} className="flex-1 accent-green-500" />
            <span className="text-sm font-mono w-8 text-right">{pinLength}</span>
          </div>
        )}
        {mode === "blocks" && (
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-20">Blocks:</label>
              <input type="range" min={2} max={8} value={blockCount} onChange={(e) => setBlockCount(Number(e.target.value))} className="flex-1 accent-green-500" />
              <span className="text-sm font-mono w-8 text-right">{blockCount}</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-20">Block size:</label>
              <input type="range" min={3} max={8} value={blockSize} onChange={(e) => setBlockSize(Number(e.target.value))} className="flex-1 accent-green-500" />
              <span className="text-sm font-mono w-8 text-right">{blockSize}</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm text-muted-foreground w-20">Separator:</label>
              <input type="text" value={blockSeparator} onChange={(e) => setBlockSeparator(e.target.value)} maxLength={3}
                className="w-16 bg-background border border-border rounded px-2 py-1 text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-green-500/50" />
            </div>
          </div>
        )}
      </ToolCard>

      <ToolCard title="Generated Password">
        <div className="flex items-center gap-2">
          <input readOnly value={password} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={generate} className="p-2 rounded-lg hover:bg-secondary transition-colors" title="Regenerate">
            <RefreshCw className="h-4 w-4" />
          </button>
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors" title="Copy">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-xs text-muted-foreground">Strength:</span>
          <span className={`text-xs font-medium ${strengthColor}`}>{strengthLabel}</span>
          <span className="text-xs text-muted-foreground">({entropy} bits entropy)</span>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
