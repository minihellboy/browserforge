"use client";

import { useState } from "react";
import { Lock, Copy, Check } from "lucide-react";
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
    ["encrypt"]
  );
}

export default function AESEncryptPage() {
  const [plaintext, setPlaintext] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AESMode>("AES-GCM");
  const [keySize, setKeySize] = useState<KeySize>(256);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);

  const encrypt = async () => {
    if (!plaintext || !password) return;
    setIsEncrypting(true);
    try {
      const enc = new TextEncoder();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(mode === "AES-GCM" ? 12 : 16));
      const key = await deriveKey(password, salt, keySize, mode);

      let params: AesGcmParams | AesCbcParams | AesCtrParams;
      if (mode === "AES-GCM") params = { name: mode, iv };
      else if (mode === "AES-CBC") params = { name: mode, iv };
      else params = { name: mode, counter: iv, length: 64 };

      const encrypted = await crypto.subtle.encrypt(params, key, enc.encode(plaintext));

      // Pack: salt(16) + iv(12|16) + ciphertext
      const packed = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      packed.set(salt, 0);
      packed.set(iv, salt.length);
      packed.set(new Uint8Array(encrypted), salt.length + iv.length);
      setResult(btoa(String.fromCharCode(...packed)));
    } catch (e) {
      setResult(`Error: ${e instanceof Error ? e.message : "Encryption failed"}`);
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleCopy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="AES Encryptor" description="Encrypt text using AES with PBKDF2 key derivation (GCM/CBC/CTR modes)" icon={<Lock className="h-6 w-6" />}>
      <ToolCard title="Plaintext">
        <textarea value={plaintext} onChange={(e) => setPlaintext(e.target.value)} placeholder="Enter text to encrypt..."
          className="w-full min-h-[120px] bg-background border border-border rounded-lg p-3 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <ToolCard title="Password">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter encryption password..."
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
        <button onClick={encrypt} disabled={!plaintext || !password || isEncrypting}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {isEncrypting ? "Encrypting..." : "Encrypt"}
        </button>
      </div>

      <ToolCard title="Encrypted Output (Base64)">
        <div className="flex items-start gap-2">
          <textarea readOnly value={result} placeholder="Encrypted data will appear here..."
            className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm min-h-[80px] resize-y focus:outline-none" />
          {result && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors shrink-0">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Output includes salt + IV + ciphertext, encoded as Base64. Use the AES Decryptor tool with the same password and settings to decrypt.</p>
      </ToolCard>
    </ToolShell>
  );
}
