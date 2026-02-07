"use client";

import { useState } from "react";
import { Unlock, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

type AESMode = "AES-GCM" | "AES-CBC" | "AES-CTR";
type KeySize = 128 | 192 | 256;

async function deriveKey(password: string, salt: Uint8Array, keySize: KeySize, mode: AESMode): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt.buffer as ArrayBuffer, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: mode, length: keySize },
    false,
    ["decrypt"]
  );
}

export default function AESDecryptPage() {
  const [ciphertext, setCiphertext] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AESMode>("AES-GCM");
  const [keySize, setKeySize] = useState<KeySize>(256);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  const decrypt = async () => {
    if (!ciphertext || !password) return;
    setIsDecrypting(true);
    setError("");
    try {
      const raw = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));
      const ivLen = mode === "AES-GCM" ? 12 : 16;
      const salt = raw.slice(0, 16);
      const iv = raw.slice(16, 16 + ivLen);
      const data = raw.slice(16 + ivLen);

      const key = await deriveKey(password, salt, keySize, mode);

      let params: AesGcmParams | AesCbcParams | AesCtrParams;
      if (mode === "AES-GCM") params = { name: mode, iv };
      else if (mode === "AES-CBC") params = { name: mode, iv };
      else params = { name: mode, counter: iv, length: 64 };

      const decrypted = await crypto.subtle.decrypt(params, key, data);
      setResult(new TextDecoder().decode(decrypted));
    } catch {
      setError("Decryption failed. Check your password, mode, and key size.");
      setResult("");
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleCopy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="AES Decryptor" description="Decrypt AES-encrypted data with PBKDF2 key derivation" icon={<Unlock className="h-6 w-6" />}>
      <ToolCard title="Encrypted Data (Base64)">
        <textarea value={ciphertext} onChange={(e) => { setCiphertext(e.target.value); setError(""); }} placeholder="Paste encrypted Base64 data..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Password">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter decryption password..."
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Options">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Mode:</span>
            <div className="flex gap-2">
              {(["AES-GCM", "AES-CBC", "AES-CTR"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${mode === m ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{m.replace("AES-", "")}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Key size:</span>
            <div className="flex gap-2">
              {([128, 192, 256] as const).map((s) => (
                <button key={s} onClick={() => setKeySize(s)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${keySize === s ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{s}-bit</button>
              ))}
            </div>
          </div>
        </div>
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={decrypt} disabled={!ciphertext || !password || isDecrypting}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {isDecrypting ? "Decrypting..." : "Decrypt"}
        </button>
      </div>

      {error && (
        <ToolCard>
          <p className="text-sm text-destructive">{error}</p>
        </ToolCard>
      )}

      <ToolCard title="Decrypted Text">
        <div className="flex items-start gap-2">
          <textarea readOnly value={result} placeholder="Decrypted text will appear here..."
            className="flex-1 bg-background border border-border rounded-lg p-3 text-sm min-h-[80px] resize-y focus:outline-none" />
          {result && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors shrink-0">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
