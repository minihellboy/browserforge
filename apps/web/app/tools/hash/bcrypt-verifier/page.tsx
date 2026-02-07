"use client";

import { useState } from "react";
import { ShieldCheck, CheckCircle2, XCircle } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import bcrypt from "bcryptjs";

export default function BcryptVerifierPage() {
  const [password, setPassword] = useState("");
  const [hash, setHash] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const verify = async () => {
    if (!password || !hash) return;
    setIsVerifying(true);
    try {
      const match = await bcrypt.compare(password, hash);
      setResult(match);
    } catch {
      setResult(false);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <ToolShell title="Bcrypt Password Verifier" description="Verify a password against a bcrypt hash" icon={<ShieldCheck className="h-6 w-6" />}>
      <ToolCard title="Password">
        <input
          type="text"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setResult(null); }}
          placeholder="Enter password..."
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50"
        />
      </ToolCard>

      <ToolCard title="Bcrypt Hash">
        <input
          type="text"
          value={hash}
          onChange={(e) => { setHash(e.target.value); setResult(null); }}
          placeholder="Enter bcrypt hash (e.g., $2b$10$...)..."
          className="w-full bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50"
        />
      </ToolCard>

      <div className="flex justify-center">
        <button
          onClick={verify}
          disabled={!password || !hash || isVerifying}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isVerifying ? "Verifying..." : "Verify Password"}
        </button>
      </div>

      {result !== null && (
        <ToolCard>
          <div className={`flex items-center gap-3 p-4 rounded-lg ${result ? "bg-green-500/10 text-green-500" : "bg-destructive/10 text-destructive"}`}>
            {result ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
            <span className="font-medium text-lg">{result ? "Password matches!" : "Password does not match."}</span>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
