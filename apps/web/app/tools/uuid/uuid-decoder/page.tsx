"use client";

import { useState } from "react";
import { Fingerprint } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

interface DecodedUUID {
  version: number | string;
  variant: string;
  timestamp?: string;
  clockSeq?: string;
  node?: string;
  raw: string;
}

function decodeUUID(uuid: string): DecodedUUID | null {
  const clean = uuid.replace(/-/g, "").toLowerCase();
  if (clean.length !== 32 || !/^[0-9a-f]+$/.test(clean)) return null;

  const bytes = clean.match(/.{2}/g)!.map((b) => parseInt(b, 16));
  const version = (bytes[6] >> 4) & 0x0f;

  // Variant
  const variantByte = bytes[8];
  let variant: string;
  if ((variantByte & 0x80) === 0) variant = "NCS (backward compatibility)";
  else if ((variantByte & 0xc0) === 0x80) variant = "RFC 4122 / RFC 9562";
  else if ((variantByte & 0xe0) === 0xc0) variant = "Microsoft (backward compatibility)";
  else variant = "Reserved for future definition";

  const result: DecodedUUID = { version, variant, raw: clean };

  // Nil check
  if (clean === "0".repeat(32)) {
    result.version = "Nil";
    return result;
  }
  // Max check
  if (clean === "f".repeat(32)) {
    result.version = "Max";
    return result;
  }

  // Extract timestamp for v1, v6, v7
  if (version === 1) {
    const timeLow = clean.slice(0, 8);
    const timeMid = clean.slice(8, 12);
    const timeHi = clean.slice(13, 16);
    const timestamp100ns = BigInt("0x" + timeHi + timeMid + timeLow);
    const unixMs = Number((timestamp100ns - 122192928000000000n) / 10000n);
    result.timestamp = new Date(unixMs).toISOString();
    result.clockSeq = ((bytes[8] & 0x3f) << 8 | bytes[9]).toString();
    result.node = clean.slice(20);
  } else if (version === 6) {
    const timeHi = clean.slice(0, 8);
    const timeMid = clean.slice(8, 12);
    const timeLow = clean.slice(13, 16);
    const timestamp100ns = BigInt("0x" + timeHi + timeMid + timeLow);
    const unixMs = Number((timestamp100ns - 122192928000000000n) / 10000n);
    result.timestamp = new Date(unixMs).toISOString();
    result.clockSeq = ((bytes[8] & 0x3f) << 8 | bytes[9]).toString();
    result.node = clean.slice(20);
  } else if (version === 7) {
    const msHex = clean.slice(0, 12);
    const ms = parseInt(msHex, 16);
    result.timestamp = new Date(ms).toISOString();
  }

  return result;
}

export default function UUIDDecoderPage() {
  const [input, setInput] = useState("");
  const [decoded, setDecoded] = useState<DecodedUUID | null>(null);
  const [error, setError] = useState("");

  const handleChange = (value: string) => {
    setInput(value);
    setError("");
    const trimmed = value.trim();
    if (!trimmed) { setDecoded(null); return; }
    const result = decodeUUID(trimmed);
    if (result) setDecoded(result);
    else { setDecoded(null); setError("Invalid UUID format"); }
  };

  return (
    <ToolShell title="UUID Decoder" description="Decode a UUID to show version, variant, timestamp, and other components" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="UUID Input">
        <input type="text" value={input} onChange={(e) => handleChange(e.target.value)}
          placeholder="Enter a UUID to decode (e.g., 550e8400-e29b-41d4-a716-446655440000)"
          className="w-full bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </ToolCard>

      {decoded && (
        <ToolCard title="Decoded Information">
          <div className="space-y-3">
            <div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
              <span className="text-muted-foreground">Version:</span>
              <span className="font-mono">{decoded.version}</span>

              <span className="text-muted-foreground">Variant:</span>
              <span className="font-mono">{decoded.variant}</span>

              {decoded.timestamp && (
                <>
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span className="font-mono">{decoded.timestamp}</span>
                </>
              )}

              {decoded.clockSeq && (
                <>
                  <span className="text-muted-foreground">Clock Seq:</span>
                  <span className="font-mono">{decoded.clockSeq}</span>
                </>
              )}

              {decoded.node && (
                <>
                  <span className="text-muted-foreground">Node:</span>
                  <span className="font-mono">{decoded.node}</span>
                </>
              )}

              <span className="text-muted-foreground">Raw hex:</span>
              <span className="font-mono break-all">{decoded.raw}</span>
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
