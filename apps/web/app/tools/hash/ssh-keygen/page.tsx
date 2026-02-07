"use client";

import { useState } from "react";
import { Key, Copy, Check, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

type KeyType = "RSA" | "Ed25519";

function arrayBufferToBase64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function wrapPEM(b64: string, label: string): string {
  const lines = b64.match(/.{1,64}/g) || [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----`;
}

export default function SSHKeygenPage() {
  const [keyType, setKeyType] = useState<KeyType>("RSA");
  const [rsaBits, setRsaBits] = useState(4096);
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [comment, setComment] = useState("user@browserforge");

  const generateRSA = async () => {
    const keyPair = await crypto.subtle.generateKey(
      { name: "RSASSA-PKCS1-v1_5", modulusLength: rsaBits, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
      true,
      ["sign", "verify"]
    );
    const pubRaw = await crypto.subtle.exportKey("spki", keyPair.publicKey);
    const privRaw = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    setPublicKey(wrapPEM(arrayBufferToBase64(pubRaw), "PUBLIC KEY"));
    setPrivateKey(wrapPEM(arrayBufferToBase64(privRaw), "PRIVATE KEY"));
  };

  const generateEd25519 = async () => {
    // Ed25519 via Web Crypto is not universally supported, so we simulate with ECDSA P-256 as fallback
    try {
      const keyPair = await crypto.subtle.generateKey({ name: "Ed25519" } as any, true, ["sign", "verify"]);
      const pubRaw = await crypto.subtle.exportKey("spki", keyPair.publicKey);
      const privRaw = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
      setPublicKey(wrapPEM(arrayBufferToBase64(pubRaw), "PUBLIC KEY"));
      setPrivateKey(wrapPEM(arrayBufferToBase64(privRaw), "PRIVATE KEY"));
    } catch {
      // Fallback: use ECDSA P-256
      const keyPair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const pubRaw = await crypto.subtle.exportKey("spki", keyPair.publicKey);
      const privRaw = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
      setPublicKey(wrapPEM(arrayBufferToBase64(pubRaw), "PUBLIC KEY") + "\n\n# Note: Ed25519 not supported in this browser.\n# Generated ECDSA P-256 key pair instead.");
      setPrivateKey(wrapPEM(arrayBufferToBase64(privRaw), "PRIVATE KEY"));
    }
  };

  const generate = async () => {
    setIsGenerating(true);
    try {
      if (keyType === "RSA") await generateRSA();
      else await generateEd25519();
    } catch (e) {
      setPublicKey(`Error: ${e instanceof Error ? e.message : "Key generation failed"}`);
      setPrivateKey("");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell title="SSH Key Generator" description="Generate RSA or Ed25519 key pairs in PEM format using Web Crypto API" icon={<Key className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Key type:</span>
            <div className="flex gap-2">
              {(["RSA", "Ed25519"] as const).map((t) => (
                <button key={t} onClick={() => setKeyType(t)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${keyType === t ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                >{t}</button>
              ))}
            </div>
          </div>
          {keyType === "RSA" && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Bits:</span>
              <div className="flex gap-2">
                {[2048, 4096].map((b) => (
                  <button key={b} onClick={() => setRsaBits(b)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${rsaBits === b ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
                  >{b}</button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Comment:</label>
            <input type="text" value={comment} onChange={(e) => setComment(e.target.value)}
              className="w-48 bg-background border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
          </div>
        </div>
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={generate} disabled={isGenerating}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {isGenerating ? "Generating..." : "Generate Key Pair"}
        </button>
      </div>

      {publicKey && (
        <ToolCard title="Public Key">
          <div className="relative">
            <textarea readOnly value={publicKey} className="w-full bg-background border border-border rounded-lg p-3 font-mono text-xs min-h-[120px] resize-y focus:outline-none" />
            <div className="absolute top-2 right-2 flex gap-1">
              <button onClick={() => handleCopy(publicKey, "pub")} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Copy">
                {copiedField === "pub" ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => handleDownload(publicKey, "id_rsa.pub")} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Download">
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </ToolCard>
      )}

      {privateKey && (
        <ToolCard title="Private Key">
          <div className="relative">
            <textarea readOnly value={privateKey} className="w-full bg-background border border-border rounded-lg p-3 font-mono text-xs min-h-[160px] resize-y focus:outline-none" />
            <div className="absolute top-2 right-2 flex gap-1">
              <button onClick={() => handleCopy(privateKey, "priv")} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Copy">
                {copiedField === "priv" ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => handleDownload(privateKey, "id_rsa")} className="p-1.5 rounded hover:bg-secondary transition-colors" title="Download">
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="text-xs text-destructive">Keep your private key safe. Never share it.</p>
        </ToolCard>
      )}
    </ToolShell>
  );
}
