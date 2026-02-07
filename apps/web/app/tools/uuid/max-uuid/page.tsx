"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const MAX_UUID = "ffffffff-ffff-ffff-ffff-ffffffffffff";

export default function MaxUUIDPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => { navigator.clipboard.writeText(MAX_UUID); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="Max UUID" description="The max UUID (all ones) as defined in RFC 9562" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Max UUID">
        <div className="flex items-center gap-2">
          <input readOnly value={MAX_UUID} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">The max UUID has all 128 bits set to 1. It is the largest possible UUID value.</p>
      </ToolCard>
    </ToolShell>
  );
}
