"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function base64url(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signJWT(header: object, payload: object, secret: string): Promise<string> {
  const headerB64 = base64url(JSON.stringify(header));
  const payloadB64 = base64url(JSON.stringify(payload));
  const data = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  return `${data}.${sigB64}`;
}

export default function JwtSignTool() {
  const [payload, setPayload] = useState('{\n  "sub": "1234567890",\n  "name": "John Doe",\n  "iat": 1516239022\n}');
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const sign = async () => {
    setError("");
    try {
      const payloadObj = JSON.parse(payload);
      const header = { alg: "HS256", typ: "JWT" };
      const token = await signJWT(header, payloadObj, secret);
      setOutput(token);
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="JWT Signer" description="Create and sign JSON Web Tokens with HS256" icon={<PenTool className="h-6 w-6" />}>
      <ToolCard title="Payload (JSON)">
        <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={payload} onChange={(e) => setPayload(e.target.value)} />
      </ToolCard>
      <ToolCard title="Secret">
        <Input className="font-mono" type="password" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="your-256-bit-secret" />
      </ToolCard>
      <Button onClick={sign}>Sign JWT</Button>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Signed JWT">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-xs break-all text-green-400">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
