"use client";
import { useState, useEffect, useRef } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

async function generateTOTP(secret: string, period = 30, digits = 6): Promise<string> {
  const time = Math.floor(Date.now() / 1000 / period);
  const timeBytes = new Uint8Array(8);
  let t = time;
  for (let i = 7; i >= 0; i--) { timeBytes[i] = t & 0xff; t >>= 8; }
  const keyData = base32Decode(secret);
  const key = await crypto.subtle.importKey("raw", keyData, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, timeBytes);
  const hash = new Uint8Array(sig);
  const offset = hash[hash.length - 1] & 0x0f;
  const code = ((hash[offset] & 0x7f) << 24 | hash[offset + 1] << 16 | hash[offset + 2] << 8 | hash[offset + 3]) % Math.pow(10, digits);
  return String(code).padStart(digits, "0");
}

function base32Decode(input: string): Uint8Array {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  const bits: number[] = [];
  for (const c of cleaned) {
    const val = alphabet.indexOf(c);
    if (val === -1) continue;
    for (let i = 4; i >= 0; i--) bits.push((val >> i) & 1);
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    bytes.push(byte);
  }
  return new Uint8Array(bytes);
}

export default function TotpTool() {
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP");
  const [code, setCode] = useState("");
  const [remaining, setRemaining] = useState(30);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const generate = async () => {
    try {
      const totp = await generateTOTP(secret);
      setCode(totp);
    } catch { setCode("Invalid secret"); }
  };

  useEffect(() => {
    if (secret) generate();
    intervalRef.current = setInterval(() => {
      const rem = 30 - (Math.floor(Date.now() / 1000) % 30);
      setRemaining(rem);
      if (rem === 30) generate();
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [secret]);

  return (
    <ToolShell title="Authenticator (TOTP)" description="Generate Time-based One-Time Passwords" icon={<Shield className="h-6 w-6" />}>
      <ToolCard title="Secret Key (Base32)">
        <Input className="font-mono" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="JBSWY3DPEHPK3PXP" />
      </ToolCard>
      {code && (
        <ToolCard title="TOTP Code">
          <div className="text-center space-y-3">
            <div className="text-5xl font-mono font-bold tracking-[0.3em] text-green-400">{code}</div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-48 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-green-500 transition-all rounded-full" style={{ width: `${(remaining / 30) * 100}%` }} />
              </div>
              <span className="text-sm text-muted-foreground">{remaining}s</span>
            </div>
            <CopyButton value={code} label="Copy Code" variant="outline" size="sm" />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
