"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { v4 as uuidv4 } from "uuid";

export default function UUIDv4GeneratorPage() {
  const [uuid, setUuid] = useState(() => uuidv4());
  const [copied, setCopied] = useState(false);

  const generate = () => setUuid(uuidv4());

  const handleCopy = () => { navigator.clipboard.writeText(uuid); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="UUID v4 Generator" description="Generate random UUID v4 identifiers (RFC 4122)" icon={<Fingerprint className="h-6 w-6" />}>
      <div className="flex justify-center">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate New UUID
        </button>
      </div>

      <ToolCard title="UUID v4">
        <div className="flex items-center gap-2">
          <input readOnly value={uuid} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">UUID v4 uses cryptographically secure random numbers. Each UUID has 122 bits of randomness.</p>
      </ToolCard>
    </ToolShell>
  );
}
