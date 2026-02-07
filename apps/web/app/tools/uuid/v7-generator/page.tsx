"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
function uuidv7(): string {
  // UUID v7: Unix timestamp (ms) in most significant 48 bits + random
  const now = Date.now();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // timestamp ms in first 6 bytes (48 bits)
  bytes[0] = (now / 2**40) & 0xff;
  bytes[1] = (now / 2**32) & 0xff;
  bytes[2] = (now / 2**24) & 0xff;
  bytes[3] = (now / 2**16) & 0xff;
  bytes[4] = (now / 2**8) & 0xff;
  bytes[5] = now & 0xff;
  // version 7
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // variant 10xx
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

export default function UUIDv7GeneratorPage() {
  const [uuid, setUuid] = useState(() => uuidv7());
  const [copied, setCopied] = useState(false);

  const generate = () => setUuid(uuidv7());
  const handleCopy = () => { navigator.clipboard.writeText(uuid); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="UUID v7 Generator" description="Generate Unix timestamp sortable UUID v7 identifiers" icon={<Fingerprint className="h-6 w-6" />}>
      <div className="flex justify-center">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate New UUID v7
        </button>
      </div>

      <ToolCard title="UUID v7">
        <div className="flex items-center gap-2">
          <input readOnly value={uuid} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">UUID v7 uses Unix timestamp milliseconds for the most significant bits, making them sortable and ideal for database primary keys.</p>
      </ToolCard>
    </ToolShell>
  );
}
