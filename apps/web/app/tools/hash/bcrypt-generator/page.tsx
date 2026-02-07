"use client";

import { useState, useCallback } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import bcrypt from "bcryptjs";

export default function BcryptGeneratorPage() {
  const [password, setPassword] = useState("");
  const [rounds, setRounds] = useState(10);
  const [hash, setHash] = useState("");
  const [copied, setCopied] = useState(false);
  const [isHashing, setIsHashing] = useState(false);

  const generate = useCallback(async () => {
    if (!password) { setHash(""); return; }
    setIsHashing(true);
    try {
      const salt = await bcrypt.genSalt(rounds);
      const result = await bcrypt.hash(password, salt);
      setHash(result);
    } catch (e) {
      setHash(`Error: ${e instanceof Error ? e.message : "Unknown error"}`);
    } finally {
      setIsHashing(false);
    }
  }, [password, rounds]);

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolShell title="Bcrypt Password Generator" description="Generate bcrypt hashes with configurable salt rounds" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Password">
        <input
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password to hash..."
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50"
        />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex items-center gap-4">
          <label className="text-sm text-muted-foreground">Salt rounds:</label>
          <input
            type="range"
            min={4}
            max={16}
            value={rounds}
            onChange={(e) => setRounds(Number(e.target.value))}
            className="flex-1 accent-green-500"
          />
          <span className="text-sm font-mono w-8 text-right">{rounds}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Higher rounds = more secure but slower. 10 is recommended for most uses.
        </p>
      </ToolCard>

      <div className="flex justify-center">
        <button
          onClick={generate}
          disabled={!password || isHashing}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isHashing ? "Hashing..." : "Generate Bcrypt Hash"}
        </button>
      </div>

      <ToolCard title="Bcrypt Hash">
        <div className="flex items-center gap-2">
          <input readOnly value={hash} placeholder="Bcrypt hash will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          {hash && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
