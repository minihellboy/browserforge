"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { RotateCw } from "lucide-react";

function rot(text: string, shift: number, charset: string): string {
  return [...text].map((c) => {
    const idx = charset.indexOf(c);
    if (idx === -1) return c;
    return charset[(idx + shift) % charset.length];
  }).join("");
}

const ALPHA_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALPHA_LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const ASCII_47 = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join("");

function rot13(text: string): string {
  return [...text].map((c) => {
    const ui = ALPHA_UPPER.indexOf(c);
    if (ui !== -1) return ALPHA_UPPER[(ui + 13) % 26];
    const li = ALPHA_LOWER.indexOf(c);
    if (li !== -1) return ALPHA_LOWER[(li + 13) % 26];
    return c;
  }).join("");
}

function rot5(text: string): string {
  return [...text].map((c) => {
    const di = DIGITS.indexOf(c);
    if (di !== -1) return DIGITS[(di + 5) % 10];
    return c;
  }).join("");
}

function rot18(text: string): string { return rot5(rot13(text)); }

function rot47(text: string): string {
  return [...text].map((c) => {
    const code = c.charCodeAt(0);
    if (code >= 33 && code <= 126) return String.fromCharCode(((code - 33 + 47) % 94) + 33);
    return c;
  }).join("");
}

export default function RotCipherTool() {
  const [input, setInput] = useState("");

  const results = useMemo(() => ({
    rot13: rot13(input),
    rot5: rot5(input),
    rot18: rot18(input),
    rot47: rot47(input),
  }), [input]);

  return (
    <ToolShell title="ROT Cipher" description="Apply ROT13, ROT5, ROT18, and ROT47 ciphers" icon={<RotateCw className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to encrypt/decrypt..." />
      </ToolCard>
      {input && (
        <div className="space-y-3">
          {[
            { name: "ROT13", desc: "Rotate letters by 13", value: results.rot13 },
            { name: "ROT5", desc: "Rotate digits by 5", value: results.rot5 },
            { name: "ROT18", desc: "ROT13 + ROT5", value: results.rot18 },
            { name: "ROT47", desc: "Rotate ASCII printable by 47", value: results.rot47 },
          ].map((r) => (
            <ToolCard key={r.name}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-medium">{r.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{r.desc}</span>
                </div>
                <CopyButton value={r.value} />
              </div>
              <pre className="font-mono text-sm whitespace-pre-wrap break-all">{r.value}</pre>
            </ToolCard>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
