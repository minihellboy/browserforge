"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

const NIL_UUID = "00000000-0000-0000-0000-000000000000";

export default function NilUUIDPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => { navigator.clipboard.writeText(NIL_UUID); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="Nil UUID" description="The nil UUID (all zeros) as defined in RFC 4122" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Nil UUID">
        <div className="flex items-center gap-2">
          <input readOnly value={NIL_UUID} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">The nil UUID is a special form with all 128 bits set to zero. It is typically used as a sentinel value.</p>
      </ToolCard>
    </ToolShell>
  );
}
