"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
function uuidv6(): string {
  // UUID v6: reordered time-based (v1 time bits rearranged for sortability)
  const now = Date.now();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // Use timestamp for first 8 bytes
  const ts = BigInt(now) * 10000n + 0x01b21dd213814000n; // 100ns intervals since UUID epoch
  const hi = Number((ts >> 28n) & 0xffffffffn);
  const mid = Number((ts >> 12n) & 0xffffn);
  const lo = Number(ts & 0xfffn);
  bytes[0] = (hi >> 24) & 0xff;
  bytes[1] = (hi >> 16) & 0xff;
  bytes[2] = (hi >> 8) & 0xff;
  bytes[3] = hi & 0xff;
  bytes[4] = (mid >> 8) & 0xff;
  bytes[5] = mid & 0xff;
  bytes[6] = (lo >> 4) | 0x60; // version 6
  bytes[7] = ((lo & 0x0f) << 4) | (bytes[7] & 0x0f);
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

export default function UUIDv6GeneratorPage() {
  const [uuid, setUuid] = useState(() => uuidv6());
  const [copied, setCopied] = useState(false);

  const generate = () => setUuid(uuidv6());
  const handleCopy = () => { navigator.clipboard.writeText(uuid); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="UUID v6 Generator" description="Generate reordered time-based UUID v6 identifiers (sortable by creation time)" icon={<Fingerprint className="h-6 w-6" />}>
      <div className="flex justify-center">
        <button onClick={generate} className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Generate New UUID v6
        </button>
      </div>

      <ToolCard title="UUID v6">
        <div className="flex items-center gap-2">
          <input readOnly value={uuid} className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">UUID v6 reorders the time bits from v1 for better sortability while maintaining timestamp information.</p>
      </ToolCard>
    </ToolShell>
  );
}
