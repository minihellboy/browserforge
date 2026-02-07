"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

interface Formats {
  uuid: string;
  hex: string;
  base64: string;
  decimal: string;
  binary: string;
}

function uuidToFormats(uuid: string): Formats | null {
  const clean = uuid.replace(/-/g, "").toLowerCase();
  if (clean.length !== 32 || !/^[0-9a-f]+$/.test(clean)) return null;

  const hex = clean;
  const bytes = hex.match(/.{2}/g)!.map((b) => parseInt(b, 16));
  const base64 = btoa(String.fromCharCode(...bytes));
  const decimal = BigInt("0x" + hex).toString(10);
  const binary = BigInt("0x" + hex).toString(2).padStart(128, "0");

  const formatted = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");

  return { uuid: formatted, hex, base64, decimal, binary };
}

function fromAnyFormat(input: string): Formats | null {
  const trimmed = input.trim();

  // Try UUID format
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return uuidToFormats(trimmed);
  }

  // Try hex (32 chars)
  if (/^[0-9a-f]{32}$/i.test(trimmed)) {
    return uuidToFormats(trimmed);
  }

  // Try base64 (24 chars with padding)
  if (/^[A-Za-z0-9+/]{22}={0,2}$/.test(trimmed)) {
    try {
      const bytes = atob(trimmed);
      if (bytes.length === 16) {
        const hex = Array.from(bytes).map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
        return uuidToFormats(hex);
      }
    } catch { /* not base64 */ }
  }

  // Try decimal
  if (/^\d+$/.test(trimmed)) {
    try {
      const hex = BigInt(trimmed).toString(16).padStart(32, "0");
      if (hex.length <= 32) return uuidToFormats(hex);
    } catch { /* not valid */ }
  }

  // Try binary
  if (/^[01]+$/.test(trimmed) && trimmed.length <= 128) {
    try {
      const hex = BigInt("0b" + trimmed).toString(16).padStart(32, "0");
      return uuidToFormats(hex);
    } catch { /* not valid */ }
  }

  return null;
}

export default function UUIDFormatConverterPage() {
  const [input, setInput] = useState("");
  const [formats, setFormats] = useState<Formats | null>(null);
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleChange = (value: string) => {
    setInput(value);
    setError("");
    if (!value.trim()) { setFormats(null); return; }
    const result = fromAnyFormat(value);
    if (result) setFormats(result);
    else { setFormats(null); setError("Could not parse input as UUID in any format"); }
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fields: { key: keyof Formats; label: string }[] = [
    { key: "uuid", label: "UUID" },
    { key: "hex", label: "Hex (no dashes)" },
    { key: "base64", label: "Base64" },
    { key: "decimal", label: "Decimal" },
    { key: "binary", label: "Binary" },
  ];

  return (
    <ToolShell title="UUID Format Converter" description="Convert UUIDs between different representations (UUID/Hex/Base64/Decimal/Binary)" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Input (any format)">
        <input type="text" value={input} onChange={(e) => handleChange(e.target.value)}
          placeholder="Enter UUID, hex, base64, decimal, or binary..."
          className="w-full bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </ToolCard>

      {formats && (
        <ToolCard title="All Formats">
          <div className="space-y-3">
            {fields.map(({ key, label }) => (
              <div key={key} className="space-y-1">
                <label className="text-xs text-muted-foreground">{label}</label>
                <div className="flex items-center gap-2">
                  <input readOnly value={formats[key]}
                    className="flex-1 bg-background border border-border rounded-lg p-2 font-mono text-xs focus:outline-none overflow-x-auto" />
                  <button onClick={() => handleCopy(formats[key], key)} className="p-1.5 rounded hover:bg-secondary transition-colors shrink-0">
                    {copiedField === key ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
